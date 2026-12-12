/**
 * Dipanggil check-parity.sh dengan argumen "asli=salinan". Setiap export file asli harus ada di salinan dengan
 * props / parameter / nilai yang kompatibel. Salinan boleh menambah export dan prop opsional.
 */
import { resolve } from "node:path";
import ts from "typescript";

const pairs = process.argv.slice(2).map((arg) => arg.split("=").map((p) => resolve(p)));
const config = ts.getParsedCommandLineOfConfigFile("custom/tsconfig.json", {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} });
const program = ts.createProgram([...config.fileNames, ...pairs.flat()], config.options);
const checker = program.getTypeChecker();
const errors = [];

const show = (type) => checker.typeToString(type, undefined, ts.TypeFormatFlags.NoTruncation);
const isOptional = (symbol) => (symbol.flags & ts.SymbolFlags.Optional) !== 0;
const isPlainObject = (type) =>
  (type.flags & (ts.TypeFlags.Object | ts.TypeFlags.Intersection)) !== 0 &&
  !type.getCallSignatures().length &&
  !checker.isArrayType(type) &&
  !checker.isTupleType(type);

/**
 * input = true: nilai diberikan pemanggil (props, argumen), jadi tipe asli harus muat di tipe salinan.
 * input = false: nilai dibaca pemanggil (konstanta, hasil hook), jadi tipe salinan harus muat di tipe asli.
 * generic: type parameter di dua file tidak pernah saling assignable, jadi teks yang sama dianggap cocok.
 */
function assignable(label, original, copy, input, generic) {
  const [from, to] = input ? [original, copy] : [checker.getBaseTypeOfLiteralType(copy), checker.getBaseTypeOfLiteralType(original)];
  if (checker.isTypeAssignableTo(from, to) || (generic && show(original) === show(copy))) return;
  errors.push(`${label}: tipe tidak cocok (asli ${show(original)}, salinan ${show(copy)})`);
}

function compare(label, original, copy, input, at, generic = false) {
  if (!isPlainObject(original)) return assignable(label, original, copy, input, generic);
  for (const prop of checker.getPropertiesOfType(original)) {
    const name = prop.getName();
    const other = checker.getPropertyOfType(copy, name);
    if (!other) errors.push(`${label}: "${name}" hilang di salinan`);
    else {
      if (input && isOptional(prop) && !isOptional(other)) errors.push(`${label}: "${name}" jadi wajib`);
      if (!input && !isOptional(prop) && isOptional(other)) errors.push(`${label}: "${name}" jadi opsional`);
      assignable(`${label}.${name}`, checker.getTypeOfSymbolAtLocation(prop, at), checker.getTypeOfSymbolAtLocation(other, at), input, generic);
    }
  }
  if (!input) return;
  for (const prop of checker.getPropertiesOfType(copy)) {
    if (!checker.getPropertyOfType(original, prop.getName()) && !isOptional(prop)) errors.push(`${label}: prop baru "${prop.getName()}" harus opsional`);
  }
}

function exportsOf(file) {
  const source = program.getSourceFile(file);
  if (!source) throw new Error(`check-parity: ${file} tidak ditemukan`);
  const module = checker.getSymbolAtLocation(source);
  const symbols = module ? checker.getExportsOfModule(module) : [];
  return { source, symbols: new Map(symbols.map((s) => [s.getName(), s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s])) };
}

for (const [originalFile, copyFile] of pairs) {
  const original = exportsOf(originalFile);
  const copy = exportsOf(copyFile);
  const file = copyFile.slice(process.cwd().length + 1);
  for (const [name, symbol] of original.symbols) {
    const other = copy.symbols.get(name);
    const label = `${file} ${name}`;
    if (!other) {
      errors.push(`${label}: export hilang`);
      continue;
    }
    if (!(symbol.flags & ts.SymbolFlags.Value)) {
      compare(label, checker.getDeclaredTypeOfSymbol(symbol), checker.getDeclaredTypeOfSymbol(other), true, original.source);
      continue;
    }
    const a = checker.getTypeOfSymbolAtLocation(symbol, original.source);
    const b = checker.getTypeOfSymbolAtLocation(other, copy.source);
    const [sigA] = a.getCallSignatures();
    if (!sigA) {
      compare(label, a, b, false, original.source);
      continue;
    }
    const [sigB] = b.getCallSignatures();
    if (!sigB) {
      errors.push(`${label}: bukan fungsi/komponen lagi`);
      continue;
    }
    const generic = !!sigA.typeParameters?.length;
    const [paramsA, paramsB] = [sigA.parameters, sigB.parameters];
    if (paramsB.length < paramsA.length) errors.push(`${label}: parameter berkurang`);
    paramsB.slice(paramsA.length).forEach((p) => {
      if (!checker.isOptionalParameter(p.valueDeclaration)) errors.push(`${label}: parameter baru "${p.getName()}" harus opsional`);
    });
    paramsA.slice(0, paramsB.length).forEach((p, i) => {
      compare(label, checker.getTypeOfSymbolAtLocation(p, original.source), checker.getTypeOfSymbolAtLocation(paramsB[i], copy.source), true, original.source, generic);
    });
    // Hasil komponen (huruf besar) tidak dibaca pemanggil; hasil hook dan helper dibaca.
    if (!/^[A-Z]/.test(name)) compare(`${label}()`, sigA.getReturnType(), sigB.getReturnType(), false, original.source, generic);
  }
}

if (errors.length) {
  console.error(`Paritas salinan GAGAL:\n  ${errors.join("\n  ")}`);
  process.exit(1);
}
console.log(`OK: export dan props ${pairs.length} salinan cocok dengan aslinya.`);
