"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { db } from "@/lib/firebase";
import {
  DestinationItem,
  RecommendationResult,
  getRecommendationsByUserInput,
} from "@/lib/recommendation";
import {
  addDoc,
  collection,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import { motion } from "framer-motion";
import { Loader2, MapPinned, Search, Sparkles, Star } from "lucide-react";
import { useEffect, useState } from "react";

export default function RekomendasiPage() {
  const [destinations, setDestinations] = useState<DestinationItem[]>([]);
  const [inputText, setInputText] = useState("");
  const [kategori, setKategori] = useState("");
  const [fasilitas, setFasilitas] = useState("");
  const [kecamatan, setKecamatan] = useState("");
  const [topN, setTopN] = useState(5);

  const [results, setResults] = useState<RecommendationResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  const fetchDestinations = async () => {
    try {
      const q = query(
        collection(db, "destinations"),
        orderBy("createdAt", "desc"),
      );

      const snapshot = await getDocs(q);

      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as DestinationItem[];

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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const userPreference = [inputText, kategori, fasilitas, kecamatan].join(
      " ",
    );

    if (!userPreference.trim()) {
      alert("Masukkan preferensi wisata terlebih dahulu.");
      return;
    }

    try {
      setProcessing(true);

      const recommendationResults = getRecommendationsByUserInput(
        userPreference,
        destinations,
        topN,
      );

      setResults(recommendationResults);

      await addDoc(collection(db, "recommendation_results"), {
        inputText,
        kategori,
        fasilitas,
        kecamatan,
        userPreference,
        totalRekomendasi: recommendationResults.length,
        results: recommendationResults.map((item) => ({
          destinationId: item.id,
          nama: item.nama,
          kategori: item.kategori,
          score: item.score,
          percentage: item.percentage,
          gambar: item.gambar,
          kecamatan: item.kecamatan,
        })),
        method: "Content-Based Filtering, TF-IDF, Cosine Similarity",
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Gagal memproses rekomendasi:", error);
      alert("Terjadi kesalahan saat menghitung rekomendasi.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <section className="bg-emerald-900 px-5 py-16 text-white">
        <div className="mx-auto max-w-6xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm">
            <Sparkles size={18} />
            TF-IDF + Cosine Similarity
          </div>

          <h1 className="max-w-3xl text-3xl font-bold md:text-5xl">
            Cari Rekomendasi Wisata Sesuai Preferensi
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-emerald-50">
            Masukkan preferensi wisata, lalu sistem akan membandingkan teks
            tersebut dengan data destinasi menggunakan Content-Based Filtering.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-5 py-10">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">
              Form Preferensi
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Contoh: ingin wisata alam, ada spot foto, cocok keluarga, dekat
              waduk.
            </p>

            {loading ? (
              <div className="mt-5 rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500">
                Memuat data destinasi...
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Tuliskan preferensi wisata..."
                  rows={5}
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
                />

                <select
                  value={kategori}
                  onChange={(e) => setKategori(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
                >
                  <option value="">Pilih kategori opsional</option>
                  <option value="Wisata Alam">Wisata Alam</option>
                  <option value="Wisata Budaya">Wisata Budaya</option>
                  <option value="Wisata Buatan">Wisata Buatan</option>
                  <option value="Pantai">Pantai</option>
                  <option value="Museum">Museum</option>
                  <option value="Waduk">Waduk</option>
                  <option value="Goa">Goa</option>
                  <option value="Bukit">Bukit</option>
                  <option value="Desa Wisata">Desa Wisata</option>
                </select>

                <input
                  value={fasilitas}
                  onChange={(e) => setFasilitas(e.target.value)}
                  placeholder="Fasilitas yang diinginkan, contoh: toilet, parkir, mushola"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
                />

                <input
                  value={kecamatan}
                  onChange={(e) => setKecamatan(e.target.value)}
                  placeholder="Kecamatan opsional, contoh: Pracimantoro"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
                />

                <select
                  value={topN}
                  onChange={(e) => setTopN(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
                >
                  <option value={3}>Top 3</option>
                  <option value={5}>Top 5</option>
                  <option value={10}>Top 10</option>
                </select>

                <button
                  disabled={processing}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                >
                  {processing ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Search size={18} />
                  )}
                  {processing ? "Menghitung TF-IDF..." : "Cari Rekomendasi"}
                </button>
              </form>
            )}
          </div>

          <div className="lg:col-span-2">
            {results.length === 0 ? (
              <div className="flex min-h-[420px] items-center justify-center rounded-2xl bg-white p-8 text-center shadow-sm">
                <div>
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                    <MapPinned size={30} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Belum Ada Hasil
                  </h3>
                  <p className="mt-2 max-w-md text-sm text-slate-500">
                    Masukkan preferensi untuk menghitung rekomendasi berdasarkan
                    TF-IDF dan cosine similarity.
                  </p>
                </div>
              </div>
            ) : (
              <div>
                <h2 className="mb-1 text-xl font-bold text-slate-900">
                  Hasil Rekomendasi
                </h2>
                <p className="mb-5 text-sm text-slate-500">
                  Skor menunjukkan tingkat kemiripan input pengguna dengan
                  konten destinasi.
                </p>

                <div className="space-y-5">
                  {results.map((item, index) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.06 }}
                      className="grid gap-4 rounded-2xl bg-white p-4 shadow-sm md:grid-cols-[180px_1fr]"
                    >
                      <div className="h-40 overflow-hidden rounded-xl bg-slate-100">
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

                      <div>
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-emerald-700 px-3 py-1 text-xs font-semibold text-white">
                            Rank #{index + 1}
                          </span>

                          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                            <Star size={13} className="mr-1 inline" />
                            {item.percentage}%
                          </span>

                          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                            Cosine: {item.score.toFixed(4)}
                          </span>
                        </div>

                        <h3 className="text-lg font-bold text-slate-900">
                          {item.nama}
                        </h3>

                        <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
                          {item.deskripsi}
                        </p>

                        <div className="mt-3 text-sm text-slate-500">
                          <p>Kategori: {item.kategori}</p>
                          <p>Kecamatan: {item.kecamatan || "-"}</p>
                          <p>
                            Harga Tiket: Rp{" "}
                            {Number(item.hargaTiket || 0).toLocaleString(
                              "id-ID",
                            )}
                          </p>
                          <p className="line-clamp-1">
                            Fasilitas: {item.fasilitas?.join(", ") || "-"}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
