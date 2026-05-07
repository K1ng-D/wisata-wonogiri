"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, query, orderBy, limit } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { motion } from "framer-motion";
import {
  MapPinned,
  Tags,
  BarChart3,
  Users,
  TrendingUp,
  Clock,
} from "lucide-react";

type RecentRecommendation = {
  id: string;
  namaDestinasi?: string;
  totalRekomendasi?: number;
  createdAt?: {
    seconds: number;
  };
};

export default function AdminDashboardPage() {
  const [totalDestinasi, setTotalDestinasi] = useState(0);
  const [totalKategori, setTotalKategori] = useState(0);
  const [totalRekomendasi, setTotalRekomendasi] = useState(0);
  const [recent, setRecent] = useState<RecentRecommendation[]>([]);
  const [loading, setLoading] = useState(true);

  const getDashboardData = async () => {
    try {
      const destinasiSnap = await getDocs(collection(db, "destinations"));
      const kategoriSnap = await getDocs(collection(db, "categories"));
      const rekomendasiSnap = await getDocs(
        collection(db, "recommendation_results"),
      );

      const recentQuery = query(
        collection(db, "recommendation_results"),
        orderBy("createdAt", "desc"),
        limit(5),
      );

      const recentSnap = await getDocs(recentQuery);

      setTotalDestinasi(destinasiSnap.size);
      setTotalKategori(kategoriSnap.size);
      setTotalRekomendasi(rekomendasiSnap.size);

      setRecent(
        recentSnap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })),
      );
    } catch (error) {
      console.error("Gagal mengambil data dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getDashboardData();
  }, []);

  const cards = [
    {
      title: "Total Destinasi",
      value: totalDestinasi,
      icon: MapPinned,
      desc: "Data wisata Wonogiri",
    },
    {
      title: "Total Kategori",
      value: totalKategori,
      icon: Tags,
      desc: "Kategori wisata",
    },
    {
      title: "Riwayat Rekomendasi",
      value: totalRekomendasi,
      icon: BarChart3,
      desc: "Hasil pencarian pengguna",
    },
    {
      title: "Pengguna Public",
      value: "Public",
      icon: Users,
      desc: "Tanpa login user",
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard Admin</h1>
        <p className="mt-1 text-sm text-slate-500">
          Kelola sistem rekomendasi destinasi wisata Kabupaten Wonogiri.
        </p>
      </div>

      {loading ? (
        <div className="rounded-2xl bg-white p-8 text-center text-slate-500 shadow-sm">
          Memuat data dashboard...
        </div>
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {cards.map((card, index) => {
              const Icon = card.icon;

              return (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: index * 0.08 }}
                  className="rounded-2xl bg-white p-6 shadow-sm"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700">
                      <Icon size={24} />
                    </div>
                    <TrendingUp size={20} className="text-slate-300" />
                  </div>

                  <h2 className="text-sm font-medium text-slate-500">
                    {card.title}
                  </h2>
                  <p className="mt-2 text-3xl font-bold text-slate-900">
                    {card.value}
                  </p>
                  <p className="mt-1 text-sm text-slate-400">{card.desc}</p>
                </motion.div>
              );
            })}
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-2">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Riwayat Rekomendasi Terbaru
                  </h2>
                  <p className="text-sm text-slate-500">
                    Data hasil rekomendasi yang dijalankan pengguna public.
                  </p>
                </div>
                <Clock size={22} className="text-slate-400" />
              </div>

              {recent.length === 0 ? (
                <div className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">
                  Belum ada riwayat rekomendasi.
                </div>
              ) : (
                <div className="space-y-3">
                  {recent.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-xl border border-slate-100 p-4"
                    >
                      <div>
                        <p className="font-semibold text-slate-800">
                          {item.namaDestinasi || "Preferensi Pengguna"}
                        </p>
                        <p className="text-sm text-slate-500">
                          Total rekomendasi: {item.totalRekomendasi || 0}
                        </p>
                      </div>

                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                        Selesai
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-emerald-900 p-6 text-white shadow-sm">
              <h2 className="text-lg font-bold">Metode Sistem</h2>
              <p className="mt-3 text-sm leading-6 text-emerald-50">
                Sistem menggunakan Content-Based Filtering dengan atribut
                kategori, deskripsi, dan fasilitas. Data teks diproses melalui
                preprocessing, TF-IDF, lalu dihitung kemiripannya menggunakan
                cosine similarity untuk menghasilkan Top-N rekomendasi.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
