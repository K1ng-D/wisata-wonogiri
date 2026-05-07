"use client";

import { useEffect, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { uploadImageToCloudinary } from "@/lib/cloudinary";
import {
  Edit,
  ImagePlus,
  Loader2,
  MapPinned,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { motion } from "framer-motion";

type Category = {
  id: string;
  nama: string;
  status: "aktif" | "nonaktif";
};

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
  cloudinaryPublicId?: string;
  status: "aktif" | "nonaktif";
};

export default function AdminDestinasiPage() {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [search, setSearch] = useState("");
  const [editId, setEditId] = useState<string | null>(null);

  const [nama, setNama] = useState("");
  const [kategori, setKategori] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [fasilitas, setFasilitas] = useState("");
  const [lokasi, setLokasi] = useState("");
  const [kecamatan, setKecamatan] = useState("");
  const [hargaTiket, setHargaTiket] = useState("");
  const [jamOperasional, setJamOperasional] = useState("");
  const [gambar, setGambar] = useState("");
  const [cloudinaryPublicId, setCloudinaryPublicId] = useState("");
  const [status, setStatus] = useState<"aktif" | "nonaktif">("aktif");

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchCategories = async () => {
    try {
      const q = query(
        collection(db, "categories"),
        orderBy("createdAt", "desc"),
      );

      const snapshot = await getDocs(q);

      const data = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      })) as Category[];

      setCategories(data.filter((item) => item.status === "aktif"));
    } catch (error) {
      console.error("Gagal mengambil kategori:", error);
    }
  };

  const fetchDestinations = async () => {
    try {
      setLoading(true);

      const q = query(
        collection(db, "destinations"),
        orderBy("createdAt", "desc"),
      );

      const snapshot = await getDocs(q);

      const data = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      })) as Destination[];

      setDestinations(data);
    } catch (error) {
      console.error("Gagal mengambil destinasi:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchDestinations();
  }, []);

  const uploadToCloudinary = async () => {
    if (!imageFile) {
      return {
        url: gambar,
        publicId: cloudinaryPublicId,
      };
    }

    return await uploadImageToCloudinary(imageFile);
  };

  const resetForm = () => {
    setEditId(null);
    setNama("");
    setKategori("");
    setDeskripsi("");
    setFasilitas("");
    setLokasi("");
    setKecamatan("");
    setHargaTiket("");
    setJamOperasional("");
    setGambar("");
    setCloudinaryPublicId("");
    setStatus("aktif");
    setImageFile(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!nama.trim()) {
      alert("Nama destinasi wajib diisi.");
      return;
    }

    if (!kategori.trim()) {
      alert("Kategori wajib dipilih.");
      return;
    }

    if (!deskripsi.trim()) {
      alert("Deskripsi destinasi wajib diisi.");
      return;
    }

    if (!fasilitas.trim()) {
      alert("Fasilitas wajib diisi.");
      return;
    }

    if (!lokasi.trim()) {
      alert("Lokasi destinasi wajib diisi.");
      return;
    }

    if (!editId && !imageFile) {
      alert("Gambar destinasi wajib diupload.");
      return;
    }

    try {
      setSaving(true);

      const uploadedImage = await uploadToCloudinary();

      if (!uploadedImage) {
        alert("Gagal upload gambar ke Cloudinary.");
        return;
      }

      const payload = {
        nama: nama.trim(),
        kategori: kategori.trim(),
        deskripsi: deskripsi.trim(),
        fasilitas: fasilitas
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        lokasi: lokasi.trim(),
        kecamatan: kecamatan.trim(),
        hargaTiket: Number(hargaTiket || 0),
        jamOperasional: jamOperasional.trim(),
        gambar: uploadedImage.url,
        cloudinaryPublicId: uploadedImage.publicId,
        status,
        updatedAt: serverTimestamp(),
      };

      if (editId) {
        await updateDoc(doc(db, "destinations", editId), payload);
        alert("Destinasi berhasil diperbarui.");
      } else {
        await addDoc(collection(db, "destinations"), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        alert("Destinasi berhasil ditambahkan.");
      }

      resetForm();
      fetchDestinations();
    } catch (error) {
      console.error("Gagal menyimpan destinasi:", error);
      alert("Terjadi kesalahan saat menyimpan destinasi.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item: Destination) => {
    setEditId(item.id);
    setNama(item.nama || "");
    setKategori(item.kategori || "");
    setDeskripsi(item.deskripsi || "");
    setFasilitas(item.fasilitas?.join(", ") || "");
    setLokasi(item.lokasi || "");
    setKecamatan(item.kecamatan || "");
    setHargaTiket(String(item.hargaTiket || ""));
    setJamOperasional(item.jamOperasional || "");
    setGambar(item.gambar || "");
    setCloudinaryPublicId(item.cloudinaryPublicId || "");
    setStatus(item.status || "aktif");
    setImageFile(null);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (id: string) => {
    const confirmDelete = confirm("Yakin ingin menghapus destinasi ini?");

    if (!confirmDelete) return;

    try {
      await deleteDoc(doc(db, "destinations", id));
      alert("Destinasi berhasil dihapus.");
      fetchDestinations();
    } catch (error) {
      console.error("Gagal menghapus destinasi:", error);
      alert("Terjadi kesalahan saat menghapus destinasi.");
    }
  };

  const filteredDestinations = destinations.filter((item) => {
    const keyword = search.toLowerCase();

    return (
      item.nama?.toLowerCase().includes(keyword) ||
      item.kategori?.toLowerCase().includes(keyword) ||
      item.kecamatan?.toLowerCase().includes(keyword) ||
      item.deskripsi?.toLowerCase().includes(keyword)
    );
  });

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">
          Kelola Destinasi Wisata
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Data ini digunakan sebagai dataset sistem rekomendasi Content-Based
          Filtering berbasis kategori, deskripsi, dan fasilitas.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-white p-6 shadow-sm xl:col-span-1"
        >
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {editId ? "Edit Destinasi" : "Tambah Destinasi"}
              </h2>
              <p className="text-sm text-slate-500">
                Isi atribut utama untuk proses rekomendasi.
              </p>
            </div>

            <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700">
              <MapPinned size={22} />
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Nama destinasi"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
            />

            <select
              value={kategori}
              onChange={(e) => setKategori(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
            >
              <option value="">Pilih kategori</option>
              {categories.map((item) => (
                <option key={item.id} value={item.nama}>
                  {item.nama}
                </option>
              ))}
            </select>

            <textarea
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              placeholder="Deskripsi destinasi"
              rows={4}
              className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
            />

            <textarea
              value={fasilitas}
              onChange={(e) => setFasilitas(e.target.value)}
              placeholder="Fasilitas, pisahkan dengan koma. Contoh: toilet, parkir, mushola"
              rows={3}
              className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
            />

            <input
              value={lokasi}
              onChange={(e) => setLokasi(e.target.value)}
              placeholder="Alamat/lokasi"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
            />

            <input
              value={kecamatan}
              onChange={(e) => setKecamatan(e.target.value)}
              placeholder="Kecamatan"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
            />

            <input
              type="number"
              value={hargaTiket}
              onChange={(e) => setHargaTiket(e.target.value)}
              placeholder="Harga tiket, contoh: 10000"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
            />

            <input
              value={jamOperasional}
              onChange={(e) => setJamOperasional(e.target.value)}
              placeholder="Jam operasional, contoh: 08.00 - 17.00"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
            />

            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as "aktif" | "nonaktif")
              }
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
            >
              <option value="aktif">Aktif</option>
              <option value="nonaktif">Nonaktif</option>
            </select>

            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 py-4 text-sm text-slate-500 hover:bg-slate-50">
              <ImagePlus size={20} />
              {imageFile ? imageFile.name : "Upload gambar destinasi"}
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              />
            </label>

            {gambar && !imageFile && (
              <div className="h-40 overflow-hidden rounded-xl bg-slate-100">
                <img
                  src={gambar}
                  alt={nama || "Preview gambar"}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            {imageFile && (
              <div className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                Gambar baru dipilih: {imageFile.name}
              </div>
            )}

            <div className="flex gap-3">
              <button
                disabled={saving}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Plus size={18} />
                )}
                {saving
                  ? "Menyimpan..."
                  : editId
                    ? "Update Destinasi"
                    : "Tambah Destinasi"}
              </button>

              {editId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-xl border border-slate-200 px-4 py-3 text-slate-600 hover:bg-slate-50"
                >
                  <X size={18} />
                </button>
              )}
            </div>
          </form>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="rounded-2xl bg-white p-6 shadow-sm xl:col-span-2"
        >
          <div className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Daftar Destinasi
              </h2>
              <p className="text-sm text-slate-500">
                Total destinasi: {destinations.length}
              </p>
            </div>

            <div className="flex w-full items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 md:w-80">
              <Search size={18} className="text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari destinasi..."
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>
          </div>

          {loading ? (
            <div className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
              Memuat destinasi...
            </div>
          ) : filteredDestinations.length === 0 ? (
            <div className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
              Belum ada destinasi.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredDestinations.map((item) => (
                <div
                  key={item.id}
                  className="grid gap-4 rounded-2xl border border-slate-100 p-4 md:grid-cols-[140px_1fr_auto]"
                >
                  <div className="h-32 overflow-hidden rounded-xl bg-slate-100">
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
                      <h3 className="font-bold text-slate-900">{item.nama}</h3>

                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                        {item.kategori}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          item.status === "aktif"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>

                    <p className="line-clamp-2 text-sm text-slate-500">
                      {item.deskripsi}
                    </p>

                    <p className="mt-2 text-sm text-slate-500">
                      {item.kecamatan || "-"} • Rp{" "}
                      {Number(item.hargaTiket || 0).toLocaleString("id-ID")}
                    </p>

                    <p className="mt-1 line-clamp-1 text-sm text-slate-400">
                      Fasilitas: {item.fasilitas?.join(", ") || "-"}
                    </p>

                    <p className="mt-1 line-clamp-1 text-sm text-slate-400">
                      Lokasi: {item.lokasi || "-"}
                    </p>
                  </div>

                  <div className="flex items-start justify-end gap-2">
                    <button
                      onClick={() => handleEdit(item)}
                      className="rounded-lg bg-amber-100 p-2 text-amber-700 hover:bg-amber-200"
                    >
                      <Edit size={17} />
                    </button>

                    <button
                      onClick={() => handleDelete(item.id)}
                      className="rounded-lg bg-red-100 p-2 text-red-700 hover:bg-red-200"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
