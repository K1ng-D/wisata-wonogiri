"use client";

import { useEffect, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { motion } from "framer-motion";
import {
  BarChart3,
  Calendar,
  Search,
  Trash2,
  MapPinned,
  Star,
} from "lucide-react";

type RecommendationItem = {
  destinationId: string;
  nama: string;
  kategori: string;
  score: number;
  percentage: number;
  gambar: string;
  kecamatan: string;
};

type RecommendationHistory = {
  id: string;
  selectedDestinationId: string;
  selectedDestinationName: string;
  selectedCategory: string;
  totalRekomendasi: number;
  results: RecommendationItem[];
  createdAt?: {
    seconds: number;
  };
};

export default function AdminRekomendasiPage() {
  const [histories, setHistories] = useState<RecommendationHistory[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchHistories = async () => {
    try {
      setLoading(true);

      const q = query(
        collection(db, "recommendation_results"),
        orderBy("createdAt", "desc"),
      );

      const snapshot = await getDocs(q);

      const data = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      })) as RecommendationHistory[];

      setHistories(data);
    } catch (error) {
      console.error("Gagal mengambil riwayat rekomendasi:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistories();
  }, []);

  const formatDate = (seconds?: number) => {
    if (!seconds) return "-";

    return new Date(seconds * 1000).toLocaleString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleDelete = async (id: string) => {
    const confirmDelete = confirm("Yakin ingin menghapus riwayat ini?");
    if (!confirmDelete) return;

    try {
      await deleteDoc(doc(db, "recommendation_results", id));
      alert("Riwayat rekomendasi berhasil dihapus.");
      fetchHistories();
    } catch (error) {
      console.error("Gagal menghapus riwayat:", error);
      alert("Terjadi kesalahan saat menghapus data.");
    }
  };

  const filteredHistories = histories.filter((item) => {
    const keyword = search.toLowerCase();

    return (
      item.selectedDestinationName?.toLowerCase().includes(keyword) ||
      item.selectedCategory?.toLowerCase().includes(keyword) ||
      item.results?.some(
        (result) =>
          result.nama?.toLowerCase().includes(keyword) ||
          result.kategori?.toLowerCase().includes(keyword) ||
          result.kecamatan?.toLowerCase().includes(keyword),
      )
    );
  });

  return (
    <div>
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Riwayat Rekomendasi
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Menampilkan semua hasil rekomendasi yang dijalankan oleh pengguna
            public.
          </p>
        </div>

        <div className="rounded-2xl bg-emerald-100 p-4 text-emerald-700">
          <BarChart3 size={28} />
        </div>
      </div>

      <div className="mb-6 grid gap-5 md:grid-cols-3">
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total Riwayat</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            {histories.length}
          </h2>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total Rekomendasi Tersimpan</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            {histories.reduce(
              (total, item) => total + (item.totalRekomendasi || 0),
              0,
            )}
          </h2>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Metode</p>
          <h2 className="mt-2 text-xl font-bold text-slate-900">
            CBF + Cosine
          </h2>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Data Hasil Rekomendasi
            </h2>
            <p className="text-sm text-slate-500">
              Berdasarkan destinasi acuan yang dipilih pengguna.
            </p>
          </div>

          <div className="flex w-full items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 md:w-80">
            <Search size={18} className="text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari riwayat..."
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
        </div>

        {loading ? (
          <div className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
            Memuat riwayat rekomendasi...
          </div>
        ) : filteredHistories.length === 0 ? (
          <div className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
            Belum ada riwayat rekomendasi.
          </div>
        ) : (
          <div className="space-y-6">
            {filteredHistories.map((history, index) => (
              <motion.div
                key={history.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="rounded-2xl border border-slate-100 p-5"
              >
                <div className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-start">
                  <div>
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                        Destinasi Acuan
                      </span>

                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                        {history.selectedCategory || "-"}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-900">
                      {history.selectedDestinationName || "-"}
                    </h3>

                    <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                      <Calendar size={16} />
                      {formatDate(history.createdAt?.seconds)}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <div className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
                      Total:{" "}
                      <span className="font-bold">
                        {history.totalRekomendasi || 0}
                      </span>
                    </div>

                    <button
                      onClick={() => handleDelete(history.id)}
                      className="rounded-xl bg-red-100 px-4 py-3 text-red-700 hover:bg-red-200"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                  {history.results?.map((item, resultIndex) => (
                    <div
                      key={`${history.id}-${item.destinationId}`}
                      className="grid gap-3 rounded-xl bg-slate-50 p-3 md:grid-cols-[110px_1fr]"
                    >
                      <div className="h-28 overflow-hidden rounded-xl bg-slate-200">
                        {item.gambar ? (
                          <img
                            src={item.gambar}
                            alt={item.nama}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-xs text-slate-400">
                            No Image
                          </div>
                        )}
                      </div>

                      <div>
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-emerald-700 px-2.5 py-1 text-xs font-semibold text-white">
                            #{resultIndex + 1}
                          </span>

                          <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-700">
                            <Star size={12} className="mr-1 inline" />
                            {item.percentage}%
                          </span>
                        </div>

                        <h4 className="font-bold text-slate-900">
                          {item.nama}
                        </h4>

                        <p className="mt-1 text-sm text-slate-500">
                          {item.kategori}
                        </p>

                        <p className="mt-1 flex items-center gap-1 text-sm text-slate-400">
                          <MapPinned size={14} />
                          {item.kecamatan || "-"}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          Score: {Number(item.score || 0).toFixed(4)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
