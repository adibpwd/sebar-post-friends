/**
 * Hook build landing (docs/redesign/CONTRACT.md), dipanggil custom/rebrand.ts di writeBundle.
 * Menulis semua file landing ke <outDir>/landing/. Pemilik: R5.
 *
 * Sementara: membungkus brandLanding lama (custom/landing.ts). Hapus file lama itu setelah R5 selesai.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { brandLanding } from "../landing";

export function buildLanding(root: string, outDir: string): void {
  const upstream = readFileSync(join(root, "public/landing/index.html"), "utf8");
  mkdirSync(join(outDir, "landing"), { recursive: true });
  writeFileSync(join(outDir, "landing/index.html"), brandLanding(upstream, root));
}
