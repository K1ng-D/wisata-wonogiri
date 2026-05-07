"use client";

import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { db } from "@/lib/firebase";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { motion } from "framer-motion";
import { MapPinned, Search, Ticket, Timer } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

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

export default function DestinasiPage() {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("semua");
  const [loading, setLoading] = useState(true);

  const fetchDestinations = async () => {
    try {
      setLoading(true);

      const q = query(
        collection(db, "destinations"),
        orderBy("createdAt", "desc"),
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

  const categories = useMemo(() => {
    return ["semua", ...new Set(destinations.map((item) => item.kategori))];
  }, [destinations]);

  const filteredDestinations = destinations.filter((item) => {
    const keyword = search.toLowerCase();

    const matchSearch =
      item.nama?.toLowerCase().includes(keyword) ||
      item.kategori?.toLowerCase().includes(keyword) ||
      item.deskripsi?.toLowerCase().includes(keyword) ||
      item.kecamatan?.toLowerCase().includes(keyword) ||
      item.fasilitas?.join(" ").toLowerCase().includes(keyword);

    const matchCategory = category === "semua" || item.kategori === category;

    return matchSearch && matchCategory;
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <section className="bg-emerald-950 px-5 py-16 text-white">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-3xl font-bold md:text-5xl">
            Daftar Destinasi Wisata
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-emerald-50 md:text-base">
            Jelajahi berbagai destinasi wisata Kabupaten Wonogiri berdasarkan
            kategori, lokasi, fasilitas, dan informasi pendukung lainnya.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-5 py-10">
        <div className="mb-8 grid gap-4 md:grid-cols-[1fr_260px]">
          <div className="flex items-center gap-3 rounded-2xl bg-white px-5 py-4 shadow-sm">
            <Search size={20} className="text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, kategori, kecamatan, fasilitas..."
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-2xl bg-white px-5 py-4 text-sm text-slate-700 shadow-sm outline-none"
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item === "semua" ? "Semua Kategori" : item}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
            Memuat destinasi...
          </div>
        ) : filteredDestinations.length === 0 ? (
          <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
            Destinasi tidak ditemukan.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredDestinations.map((item, index) => (
              <Link href={`/destinasi/${item.id}`}>
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.04 }}
                  className="overflow-hidden rounded-2xl bg-white shadow-sm"
                >
                  <div className="h-56 bg-slate-100">
                    {item.gambar ? (
                      <img
                        src={item.gambar}
                        alt={item.nama}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-slate-400">
                        No Image
                      </div>
                    )}
                  </div>

                  <div className="p-5">
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                      {item.kategori}
                    </span>

                    <h2 className="mt-3 text-lg font-bold text-slate-900">
                      {item.nama}
                    </h2>

                    <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-500">
                      {item.deskripsi}
                    </p>

                    <div className="mt-4 space-y-2 text-sm text-slate-500">
                      <p className="flex items-center gap-2">
                        <MapPinned size={16} className="text-emerald-700" />
                        {item.kecamatan || "-"}
                      </p>

                      <p className="flex items-center gap-2">
                        <Ticket size={16} className="text-emerald-700" />
                        Rp{" "}
                        {Number(item.hargaTiket || 0).toLocaleString("id-ID")}
                      </p>

                      <p className="flex items-center gap-2">
                        <Timer size={16} className="text-emerald-700" />
                        {item.jamOperasional || "-"}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {item.fasilitas?.slice(0, 4).map((facility) => (
                        <span
                          key={facility}
                          className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600"
                        >
                          {facility}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
