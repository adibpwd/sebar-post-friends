import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button, IconButton } from "../../ui/Button";
import { Card, CardHeader, Badge, StatusBadge, Skeleton, Spinner, EmptyState, PageHeader, Tabs, Kbd, CopyButton, CodeBlock, STATUS_META } from "../../ui/Misc";
import { Field, Input, Textarea, Select, Switch, Checkbox, Label } from "../../ui/Form";
import { InitialsAvatar } from "../../ui/Avatar";

const VARIANTS = ["primary", "secondary", "outline", "ghost", "danger"] as const;
const SIZES = ["sm", "md", "lg"] as const;

export default function R2() {
  const [tab, setTab] = useState<"a" | "b" | "c">("a");
  const [on, setOn] = useState(true);
  const [checked, setChecked] = useState(true);

  return (
    <div className="space-y-10">
      <h2 className="text-lg font-semibold">R2: primitif A (Button, Misc, Form, Avatar)</h2>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold">Button — varian x ukuran</h3>
        <div className="flex flex-wrap items-center gap-3">
          {VARIANTS.map((v) =>
            SIZES.map((s) => (
              <Button key={`${v}-${s}`} variant={v} size={s} icon={v === "primary" ? <Plus className="size-4" /> : undefined}>
                {v} {s}
              </Button>
            )),
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" loading>
            Loading
          </Button>
          <Button variant="primary" disabled>
            Disabled
          </Button>
          <Button variant="danger" icon={<Trash2 className="size-4" />}>
            Hapus
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <IconButton label="Tambah" variant="secondary">
            <Plus className="size-4" />
          </IconButton>
          <IconButton label="Hapus" variant="danger">
            <Trash2 className="size-4" />
          </IconButton>
          <IconButton label="Nonaktif" variant="ghost" disabled>
            <Trash2 className="size-4" />
          </IconButton>
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold">Misc — Card, Badge, Skeleton, Tabs</h3>
        <Card>
          <CardHeader title="Judul kartu" description="Deskripsi singkat di bawah judul" action={<Badge tone="brand">Baru</Badge>} />
          <div className="flex flex-wrap gap-2">
            {(Object.keys(STATUS_META) as Array<keyof typeof STATUS_META>).map((s) => (
              <StatusBadge key={s} status={s} />
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge tone="zinc">zinc</Badge>
            <Badge tone="green" dot>
              green
            </Badge>
            <Badge tone="red">red</Badge>
            <Badge tone="amber">amber</Badge>
            <Badge tone="blue">blue</Badge>
            <Badge tone="violet">violet</Badge>
          </div>
        </Card>
        <div className="flex items-center gap-3">
          <Skeleton className="h-10 w-40" />
          <Spinner />
          <Kbd>⌘K</Kbd>
          <CopyButton text="contoh teks" />
        </div>
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { value: "a", label: "Tab A", count: 3 },
            { value: "b", label: "Tab B" },
            { value: "c", label: "Tab C" },
          ]}
        />
        <PageHeader title="Contoh PageHeader" description="Teks deskripsi" actions={<Button size="sm">Aksi</Button>} />
        <EmptyState
          icon={<Plus />}
          title="Belum ada data"
          description="Tambah item pertama untuk mulai"
          action={<Button variant="primary">Tambah</Button>}
        />
        <CodeBlock code={"const contoh = true;"} />
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold">Form — Input, Select, Switch, Checkbox, error</h3>
        <div className="grid max-w-md gap-4">
          <Field label="Nama" help="Teks bantuan">
            {(id) => <Input id={id} placeholder="Contoh nama" />}
          </Field>
          <Field label="Email" error="Format email tidak valid" required>
            {(id) => <Input id={id} invalid defaultValue="bukan-email" />}
          </Field>
          <Field label="Catatan">{(id) => <Textarea id={id} placeholder="Tulis catatan..." />}</Field>
          <Field label="Pilihan">
            {(id) => (
              <Select id={id} defaultValue="b">
                <option value="a">Opsi A</option>
                <option value="b">Opsi B</option>
              </Select>
            )}
          </Field>
          <Field label="Input nonaktif">{(id) => <Input id={id} disabled placeholder="Nonaktif" />}</Field>
          <div className="flex items-center gap-3">
            <Switch checked={on} onChange={setOn} label="Aktifkan" />
            <Label>Aktifkan</Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox checked={checked} onChange={(e) => setChecked(e.target.checked)} id="r2-cb" />
            <Label htmlFor="r2-cb">Centang contoh</Label>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold">Avatar — bulat dan persegi, semua ukuran</h3>
        <div className="flex flex-wrap items-center gap-3">
          {(["xs", "sm", "md", "lg"] as const).map((size) => (
            <InitialsAvatar key={size} name="Ayu Lestari" size={size} />
          ))}
          {(["xs", "sm", "md", "lg"] as const).map((size) => (
            <InitialsAvatar key={`sq-${size}`} name="Tim Produk" size={size} square />
          ))}
        </div>
      </section>
    </div>
  );
}
