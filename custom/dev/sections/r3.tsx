import { useState } from "react";
import { Copy, Download, Pencil, Settings, Trash2, Users } from "lucide-react";
import { Button } from "../../ui/Button";
import { useConfirm } from "../../ui/Confirm";
import { Dialog, Drawer } from "../../ui/Dialog";
import { Menu, MenuItem, MenuLabel, MenuSeparator } from "../../ui/Menu";
import { Notice, Section } from "../../ui/Section";
import { useToast } from "../../ui/Toast";

type Size = "sm" | "md" | "lg" | "xl" | "full";
const SIZES: Size[] = ["sm", "md", "lg", "xl", "full"];
const LONG = Array.from({ length: 24 }, (_, i) => `Baris isi ${i + 1}: konten panjang untuk menguji gulir di dalam dialog.`);

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">{title}</h3>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}

export default function R3Demo() {
  const [dialog, setDialog] = useState<Size | null>(null);
  const [drawer, setDrawer] = useState<"md" | "wide" | null>(null);
  const [nested, setNested] = useState(false);
  const [sort, setSort] = useState("newest");
  const toast = useToast();
  const confirm = useConfirm();
  const ask = (o: Parameters<typeof confirm>[0]) => void confirm(o).then((ok) => toast.info(ok ? "Dikonfirmasi" : "Dibatalkan"));

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">R3: Section, Dialog, Drawer, Menu, Toast, Confirm</h2>

      <Section icon={<Settings />} title="Section satu kolom" description="Ikon bulat tinted, judul, deskripsi; isi di bawahnya.">
        <div className="space-y-3">
          <p className="text-sm text-zinc-700 dark:text-zinc-300">Isi bagian pengaturan ada di sini.</p>
          <Notice>Notice netral tanpa ring.</Notice>
          <Notice tone="amber">Notice amber tanpa ring.</Notice>
          <Notice tone="red">Notice merah tanpa ring.</Notice>
        </div>
      </Section>

      <Block title="Dialog (sm sampai full)">
        {SIZES.map((s) => (
          <Button key={s} onClick={() => setDialog(s)}>
            Dialog {s}
          </Button>
        ))}
        <Button onClick={() => setNested(true)}>Dialog + menu di dalam</Button>
      </Block>

      <Block title="Drawer">
        <Button onClick={() => setDrawer("md")}>Drawer</Button>
        <Button onClick={() => setDrawer("wide")}>Drawer lebar</Button>
      </Block>

      <Block title="Menu">
        <Menu className="ml-auto" trigger={(p) => <Button {...p}>Menu kanan</Button>}>
          {(close) => (
            <>
              <MenuLabel>Aksi</MenuLabel>
              <MenuItem icon={<Pencil />} onClick={close}>
                Ubah
              </MenuItem>
              <MenuItem icon={<Copy />} onClick={close}>
                Duplikat
              </MenuItem>
              <MenuItem icon={<Download />} disabled onClick={close}>
                Unduh (nonaktif)
              </MenuItem>
              <MenuSeparator />
              <MenuLabel>Urutkan</MenuLabel>
              {["newest", "oldest"].map((v) => (
                <MenuItem
                  key={v}
                  checked={sort === v}
                  onClick={() => {
                    setSort(v);
                    close();
                  }}
                >
                  {v === "newest" ? "Terbaru" : "Terlama"}
                </MenuItem>
              ))}
              <MenuSeparator />
              <MenuItem icon={<Trash2 />} danger onClick={close}>
                Hapus
              </MenuItem>
            </>
          )}
        </Menu>
        <Menu align="left" width="w-64" trigger={(p) => <Button {...p}>Menu kiri</Button>}>
          {(close) => (
            <MenuItem icon={<Users />} onClick={close}>
              Item dengan teks yang cukup panjang sampai terpotong
            </MenuItem>
          )}
        </Menu>
      </Block>

      <Block title="Toast">
        <Button onClick={() => toast.success("Post dijadwalkan", "Tayang besok pukul 09.00.")}>Success</Button>
        <Button onClick={() => toast.error("Gagal terhubung ke akun", "Token kedaluwarsa, hubungkan ulang akun.")}>Error</Button>
        <Button onClick={() => toast.info("Draf disimpan")}>Info</Button>
        <Button
          onClick={() =>
            toast.info(
              "Judul toast yang panjang sekali supaya terlihat bagaimana teks dibungkus di dalam kartu",
              "Deskripsi panjang juga dibungkus dan tidak melebar keluar kartu di layar sempit seperti 360 px.",
            )
          }
        >
          Panjang
        </Button>
        <Button
          onClick={() => {
            toast.success("Satu");
            toast.error("Dua");
            toast.info("Tiga");
          }}
        >
          Tumpuk tiga
        </Button>
      </Block>

      <Block title="Confirm">
        <Button variant="danger" onClick={() => ask({ title: "Hapus post ini?", message: "Tindakan ini tidak bisa dibatalkan.", confirmLabel: "Hapus", danger: true })}>
          Confirm danger
        </Button>
        <Button onClick={() => ask({ title: "Lanjutkan?", message: "Perubahan akan diterapkan ke semua akun." })}>Confirm biasa</Button>
      </Block>

      <Dialog
        open={dialog !== null}
        onClose={() => setDialog(null)}
        size={dialog ?? "md"}
        title={`Dialog ${dialog}`}
        description="Deskripsi singkat di bawah judul."
        footer={
          <>
            <Button onClick={() => setDialog(null)}>Batal</Button>
            <Button variant="primary" onClick={() => setDialog(null)}>
              Simpan
            </Button>
          </>
        }
      >
        <div className="space-y-2 px-5 pb-4 text-sm text-zinc-700 sm:px-6 dark:text-zinc-300">
          {(dialog === "full" || dialog === "xl" ? LONG : LONG.slice(0, 3)).map((l) => (
            <p key={l}>{l}</p>
          ))}
        </div>
      </Dialog>

      <Dialog open={nested} onClose={() => setNested(false)} size="sm" title="Menu di dalam dialog">
        <div className="px-5 pb-6 sm:px-6">
          <Menu align="left" trigger={(p) => <Button {...p}>Buka menu</Button>}>
            {(close) => (
              <>
                <MenuItem icon={<Pencil />} onClick={close}>
                  Ubah
                </MenuItem>
                <MenuItem icon={<Trash2 />} danger onClick={close}>
                  Hapus
                </MenuItem>
              </>
            )}
          </Menu>
        </div>
      </Dialog>

      <Drawer
        open={drawer !== null}
        onClose={() => setDrawer(null)}
        width={drawer === "wide" ? "max-w-2xl" : undefined}
        title="Drawer"
        footer={
          <>
            <Button variant="primary" onClick={() => setDrawer(null)}>
              Simpan
            </Button>
            <Button onClick={() => setDrawer(null)}>Tutup</Button>
          </>
        }
      >
        <div className="space-y-2 px-5 pb-4 text-sm text-zinc-700 sm:px-6 dark:text-zinc-300">
          {LONG.map((l) => (
            <p key={l}>{l}</p>
          ))}
        </div>
      </Drawer>
    </div>
  );
}
