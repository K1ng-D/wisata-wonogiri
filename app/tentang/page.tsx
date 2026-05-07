"use client";

import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { motion } from "framer-motion";
import {
  Brain,
  Database,
  FileText,
  MapPinned,
  SearchCheck,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

export default function TentangPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <section className="bg-emerald-950 px-5 py-16 text-white">
        <div className="mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm">
              <Sparkles size={18} />
              Tentang Sistem
            </div>

            <h1 className="max-w-3xl text-3xl font-bold md:text-5xl">
              Sistem Rekomendasi Destinasi Wisata Kabupaten Wonogiri
            </h1>

            <p className="mt-5 max-w-3xl text-sm leading-7 text-emerald-50 md:text-base">
              Sistem ini dibuat untuk membantu pengguna menemukan destinasi
              wisata yang sesuai berdasarkan kemiripan konten, seperti kategori,
              deskripsi, fasilitas, dan lokasi destinasi.
            </p>
          </motion.div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-5 py-12">
        <section className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <Database size={32} className="text-emerald-700" />
            <h2 className="mt-4 text-lg font-bold text-slate-900">
              Data Destinasi
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Data wisata dikelola oleh admin, meliputi nama destinasi,
              kategori, deskripsi, fasilitas, lokasi, harga tiket, dan gambar.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <FileText size={32} className="text-emerald-700" />
            <h2 className="mt-4 text-lg font-bold text-slate-900">
              Pengolahan Teks
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Sistem mengolah teks dari atribut destinasi agar dapat dihitung
              dalam bentuk vektor menggunakan pembobotan TF-IDF.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <Brain size={32} className="text-emerald-700" />
            <h2 className="mt-4 text-lg font-bold text-slate-900">
              Rekomendasi
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Hasil rekomendasi diperoleh dari perhitungan cosine similarity
              untuk mencari destinasi dengan kemiripan tertinggi.
            </p>
          </div>
        </section>

        <section className="mt-10 rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-bold text-slate-900">
            Alur Sistem Rekomendasi
          </h2>

          <div className="mt-8 grid gap-5 md:grid-cols-4">
            <div className="rounded-2xl bg-slate-50 p-5">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <MapPinned size={24} />
              </div>
              <h3 className="font-bold text-slate-900">1. Pilih Destinasi</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Pengguna memilih salah satu destinasi sebagai acuan.
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-5">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <FileText size={24} />
              </div>
              <h3 className="font-bold text-slate-900">2. Preprocessing</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Teks kategori, deskripsi, dan fasilitas dibersihkan menjadi term
                penting.
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-5">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <Brain size={24} />
              </div>
              <h3 className="font-bold text-slate-900">3. TF-IDF & Cosine</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Sistem menghitung bobot kata dan nilai kemiripan antar
                destinasi.
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-5">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <SearchCheck size={24} />
              </div>
              <h3 className="font-bold text-slate-900">4. Hasil Top-N</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Destinasi dengan skor tertinggi ditampilkan sebagai hasil
                rekomendasi.
              </p>
            </div>
          </div>
        </section>

        <section className="mt-10 rounded-3xl bg-emerald-900 p-8 text-white">
          <h2 className="text-2xl font-bold">Mulai Cari Rekomendasi Wisata</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-emerald-50">
            Pilih destinasi wisata yang kamu sukai, lalu sistem akan menampilkan
            destinasi lain yang memiliki karakteristik paling mirip.
          </p>

          <Link
            href="/rekomendasi"
            className="mt-6 inline-flex rounded-xl bg-white px-6 py-3 text-sm font-semibold text-emerald-900 hover:bg-emerald-50"
          >
            Cari Rekomendasi
          </Link>
        </section>
      </main>

      <Footer />
    </div>
  );
}
