/**
 * Tabel alias modul (lihat docs/redesign/CONTRACT.md): file upstream di src/ dialihkan ke pengganti di custom/
 * oleh rebrand.ts. Path relatif terhadap root repo. Build gagal kalau ada alias yang tidak pernah terpakai.
 */
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("..", import.meta.url));
const UI = ["Button", "Misc", "Form", "Section", "Dialog", "Menu", "Toast", "Confirm", "Avatar"];

const TABLE: Array<[string, string]> = [
  ["src/components/Logo.tsx", "custom/Logo.tsx"],
  ...UI.map((name): [string, string] => [`src/components/ui/${name}.tsx`, `custom/ui/${name}.tsx`]),
  ["src/pages/DashboardPage.tsx", "custom/pages/DashboardPage.tsx"],
  ["src/pages/CalendarPage.tsx", "custom/pages/CalendarPage.tsx"],
  ["src/components/accounts/AccountFilterSelect.tsx", "custom/accounts/AccountFilterSelect.tsx"],
  ["src/pages/AccountsPage.tsx", "custom/pages/AccountsPage.tsx"],
  ["src/components/accounts/ConnectDialog.tsx", "custom/accounts/ConnectDialog.tsx"],
];

export const ALIASES = TABLE.map(([from, to]) => ({ from: join(root, from), to: join(root, to) }));
