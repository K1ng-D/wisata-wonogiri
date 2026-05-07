"use client";

import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { db } from "@/lib/firebase";
import { collection, getDocs, limit, orderBy, query } from "firebase/firestore";
import { motion } from "framer-motion";
import {
  ArrowRight,
  MapPinned,
  Search,
  Sparkles,
  Star,
  Tags,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

type Destination = {
  id: string;
  nama: string;
  kategori: string;
  deskripsi: string;
  fasilitas: string[];
  lokasi: string;
  kecamatan: string;
  hargaTiket: number;
  jamOperasional: string;
  gambar: string;
  status: "aktif" | "nonaktif";
};

export default function HomePage() {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDestinations = async () => {
    try {
      const q = query(
        collection(db, "destinations"),
        orderBy("createdAt", "desc"),
        limit(6),
      );

      const snapshot = await getDocs(q);

      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Destination[];

      setDestinations(data.filter((item) => item.status === "aktif"));
    } catch (error) {
      console.error("Gagal mengambil destinasi:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDestinations();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <section className="relative overflow-hidden bg-emerald-950 px-5 py-20 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.35),transparent_35%)]" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm text-emerald-50">
              <Sparkles size={18} />
              Rekomendasi wisata berbasis kemiripan konten
            </div>

            <h1 className="text-4xl font-bold leading-tight md:text-6xl">
              Temukan Destinasi Wisata Wonogiri yang Sesuai Preferensimu
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-emerald-50 md:text-base">
              Sistem membantu pengguna menemukan destinasi wisata berdasarkan
              kesamaan kategori, deskripsi, dan fasilitas menggunakan metode
              Content-Based Filtering dan Cosine Similarity.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/rekomendasi"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-emerald-900 hover:bg-emerald-50"
              >
                Mulai Rekomendasi
                <ArrowRight size={18} />
              </Link>

              <Link
                href="/destinasi"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
              >
                Lihat Destinasi
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-3xl bg-white/10 p-4 backdrop-blur"
          >
            <div className="overflow-hidden rounded-2xl bg-white text-slate-900 shadow-2xl">
              <div className="h-72 bg-slate-200">
                {destinations[0]?.gambar ? (
                  <img
                    src={destinations[0].gambar}
                    alt={destinations[0].nama}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-emerald-100 text-emerald-800">
                    <MapPinned size={54} />
                  </div>
                )}
              </div>

              <div className="p-6">
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                  Destinasi Pilihan
                </span>

                <h2 className="mt-3 text-2xl font-bold">
                  {destinations[0]?.nama || "Wisata Kabupaten Wonogiri"}
                </h2>

                <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
                  {destinations[0]?.deskripsi ||
                    "Kelola data destinasi melalui admin untuk menampilkan wisata unggulan di halaman utama."}
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="px-5 py-14">
        <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-3">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <Search className="text-emerald-700" size={30} />
            <h3 className="mt-4 text-lg font-bold text-slate-900">
              Pilih Destinasi Acuan
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Pengguna memilih destinasi yang disukai sebagai dasar pencarian
              rekomendasi.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <Tags className="text-emerald-700" size={30} />
            <h3 className="mt-4 text-lg font-bold text-slate-900">
              Analisis Konten
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Sistem mengolah kategori, deskripsi, dan fasilitas menggunakan
              TF-IDF.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <Star className="text-emerald-700" size={30} />
            <h3 className="mt-4 text-lg font-bold text-slate-900">
              Hasil Top-N
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Destinasi dengan nilai cosine similarity tertinggi akan
              ditampilkan sebagai rekomendasi.
            </p>
          </div>
        </div>
      </section>

      <section className="px-5 pb-16">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                Destinasi Terbaru
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Beberapa data wisata yang telah dikelola admin.
              </p>
            </div>

            <Link
              href="/destinasi"
              className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700"
            >
              Lihat Semua
              <ArrowRight size={17} />
            </Link>
          </div>

          {loading ? (
            <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">
              Memuat destinasi...
            </div>
          ) : destinations.length === 0 ? (
            <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">
              Belum ada destinasi aktif.
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {destinations.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.06 }}
                  className="overflow-hidden rounded-2xl bg-white shadow-sm"
                >
                  <div className="h-52 bg-slate-100">
                    {item.gambar ? (
                      <img
                        src={item.gambar}
                        alt={item.nama}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-slate-400">
                        No Image
                      </div>
                    )}
                  </div>

                  <div className="p-5">
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                      {item.kategori}
                    </span>

                    <h3 className="mt-3 text-lg font-bold text-slate-900">
                      {item.nama}
                    </h3>

                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
                      {item.deskripsi}
                    </p>

                    <p className="mt-3 text-sm text-slate-500">
                      {item.kecamatan || "-"} • Rp{" "}
                      {Number(item.hargaTiket || 0).toLocaleString("id-ID")}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
