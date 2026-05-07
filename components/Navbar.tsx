"use client";

import Link from "next/link";
import { Menu, Mountain, X } from "lucide-react";
import { useState } from "react";
import { usePathname } from "next/navigation";

const menus = [
  { name: "Beranda", href: "/" },
  { name: "Destinasi", href: "/destinasi" },
  { name: "Rekomendasi", href: "/rekomendasi" },
  { name: "Tentang", href: "/tentang" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-5">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-700 text-white">
            <Mountain size={24} />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">
              Wisata Wonogiri
            </h1>
            <p className="text-xs text-slate-500">Rekomendasi Destinasi</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {menus.map((menu) => {
            const active = pathname === menu.href;

            return (
              <Link
                key={menu.href}
                href={menu.href}
                className={`text-sm font-medium transition ${
                  active
                    ? "text-emerald-700"
                    : "text-slate-600 hover:text-emerald-700"
                }`}
              >
                {menu.name}
              </Link>
            );
          })}
        </nav>

        <Link
          href="/rekomendasi"
          className="hidden rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800 md:block"
        >
          Cari Rekomendasi
        </Link>

        <button
          onClick={() => setOpen(true)}
          className="rounded-xl bg-slate-100 p-3 text-slate-700 md:hidden"
        >
          <Menu size={22} />
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/40 md:hidden">
          <div className="ml-auto h-full w-72 bg-white p-5 shadow-xl">
            <div className="mb-8 flex items-center justify-between">
              <h2 className="font-bold text-slate-900">Menu</h2>
              <button onClick={() => setOpen(false)}>
                <X size={22} />
              </button>
            </div>

            <div className="space-y-3">
              {menus.map((menu) => (
                <Link
                  key={menu.href}
                  href={menu.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-4 py-3 text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
                >
                  {menu.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
