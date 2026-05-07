"use client";

import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Clock,
  MapPinned,
  Tag,
  Ticket,
  ListChecks,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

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

export default function DetailDestinasiPage() {
  const params = useParams();
  const id = params.id as string;

  const [destination, setDestination] = useState<Destination | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchDestination = async () => {
    try {
      setLoading(true);

      const docRef = doc(db, "destinations", id);
      const snapshot = await getDoc(docRef);

      if (!snapshot.exists()) {
        setDestination(null);
        return;
      }

      setDestination({
        id: snapshot.id,
        ...snapshot.data(),
      } as Destination);
    } catch (error) {
      console.error("Gagal mengambil detail destinasi:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchDestination();
  }, [id]);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      {loading ? (
        <main className="mx-auto max-w-6xl px-5 py-16">
          <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
            Memuat detail destinasi...
          </div>
        </main>
      ) : !destination ? (
        <main className="mx-auto max-w-6xl px-5 py-16">
          <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
            <h1 className="text-xl font-bold text-slate-900">
              Destinasi tidak ditemukan
            </h1>
            <Link
              href="/destinasi"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white"
            >
              <ArrowLeft size={18} />
              Kembali ke Destinasi
            </Link>
          </div>
        </main>
      ) : (
        <>
          <section className="bg-emerald-950 px-5 py-10 text-white">
            <div className="mx-auto max-w-6xl">
              <Link
                href="/destinasi"
                className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-emerald-100 hover:text-white"
              >
                <ArrowLeft size={18} />
                Kembali ke daftar destinasi
              </Link>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <span className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-emerald-50">
                  {destination.kategori}
                </span>

                <h1 className="mt-5 max-w-4xl text-3xl font-bold md:text-5xl">
                  {destination.nama}
                </h1>

                <p className="mt-4 flex items-center gap-2 text-sm text-emerald-50">
                  <MapPinned size={18} />
                  {destination.kecamatan || "-"}
                </p>
              </motion.div>
            </div>
          </section>

          <main className="mx-auto max-w-6xl px-5 py-10">
            <div className="grid gap-8 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <div className="overflow-hidden rounded-3xl bg-white shadow-sm">
                  <div className="h-[420px] bg-slate-100">
                    {destination.gambar ? (
                      <img
                        src={destination.gambar}
                        alt={destination.nama}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-slate-400">
                        No Image
                      </div>
                    )}
                  </div>

                  <div className="p-6">
                    <h2 className="text-xl font-bold text-slate-900">
                      Deskripsi Destinasi
                    </h2>

                    <p className="mt-3 text-sm leading-7 text-slate-600">
                      {destination.deskripsi || "-"}
                    </p>
                  </div>
                </div>
              </div>

              <aside className="space-y-5">
                <div className="rounded-3xl bg-white p-6 shadow-sm">
                  <h2 className="mb-5 text-lg font-bold text-slate-900">
                    Informasi Wisata
                  </h2>

                  <div className="space-y-4 text-sm text-slate-600">
                    <div className="flex gap-3">
                      <Tag size={20} className="text-emerald-700" />
                      <div>
                        <p className="font-semibold text-slate-900">Kategori</p>
                        <p>{destination.kategori || "-"}</p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <MapPinned size={20} className="text-emerald-700" />
                      <div>
                        <p className="font-semibold text-slate-900">Lokasi</p>
                        <p>{destination.lokasi || "-"}</p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <Ticket size={20} className="text-emerald-700" />
                      <div>
                        <p className="font-semibold text-slate-900">
                          Harga Tiket
                        </p>
                        <p>
                          Rp{" "}
                          {Number(destination.hargaTiket || 0).toLocaleString(
                            "id-ID",
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <Clock size={20} className="text-emerald-700" />
                      <div>
                        <p className="font-semibold text-slate-900">
                          Jam Operasional
                        </p>
                        <p>{destination.jamOperasional || "-"}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-3xl bg-white p-6 shadow-sm">
                  <div className="mb-4 flex items-center gap-2">
                    <ListChecks size={20} className="text-emerald-700" />
                    <h2 className="text-lg font-bold text-slate-900">
                      Fasilitas
                    </h2>
                  </div>

                  {destination.fasilitas?.length ? (
                    <div className="flex flex-wrap gap-2">
                      {destination.fasilitas.map((item) => (
                        <span
                          key={item}
                          className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">
                      Belum ada data fasilitas.
                    </p>
                  )}
                </div>

                <Link
                  href="/rekomendasi"
                  className="block rounded-2xl bg-emerald-700 px-5 py-4 text-center text-sm font-semibold text-white hover:bg-emerald-800"
                >
                  Cari Rekomendasi Serupa
                </Link>
              </aside>
            </div>
          </main>
        </>
      )}

      <Footer />
    </div>
  );
}
