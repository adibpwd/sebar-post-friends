import type { ComponentType } from "react";

/** Halaman dev-only (/__ui). Tiap agent menambah dev/sections/<nama>.tsx dengan `export default function`. */
const sections = Object.entries(import.meta.glob<{ default: ComponentType }>("./sections/*.tsx", { eager: true })).sort(
  ([a], [b]) => a.localeCompare(b),
);

export default function Styleguide() {
  return (
    <main className="mx-auto max-w-5xl space-y-10 p-6">
      <h1 className="text-xl font-semibold">Styleguide</h1>
      {sections.map(([path, { default: Demo }]) => (
        <section key={path}>
          <Demo />
        </section>
      ))}
    </main>
  );
}
