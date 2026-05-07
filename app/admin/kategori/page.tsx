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
import { motion } from "framer-motion";
import { Edit, Plus, Search, Tags, Trash2, X } from "lucide-react";

type Category = {
  id: string;
  nama: string;
  slug: string;
  deskripsi: string;
  status: "aktif" | "nonaktif";
};

function createSlug(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");
}

export default function AdminKategoriPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");

  const [nama, setNama] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [status, setStatus] = useState<"aktif" | "nonaktif">("aktif");

  const [editId, setEditId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchCategories = async () => {
    try {
      setLoading(true);

      const q = query(
        collection(db, "categories"),
        orderBy("createdAt", "desc"),
      );
      const snapshot = await getDocs(q);

      const data = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      })) as Category[];

      setCategories(data);
    } catch (error) {
      console.error("Gagal mengambil kategori:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const resetForm = () => {
    setNama("");
    setDeskripsi("");
    setStatus("aktif");
    setEditId(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!nama.trim()) {
      alert("Nama kategori wajib diisi.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        nama: nama.trim(),
        slug: createSlug(nama),
        deskripsi: deskripsi.trim(),
        status,
        updatedAt: serverTimestamp(),
      };

      if (editId) {
        await updateDoc(doc(db, "categories", editId), payload);
        alert("Kategori berhasil diperbarui.");
      } else {
        await addDoc(collection(db, "categories"), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        alert("Kategori berhasil ditambahkan.");
      }

      resetForm();
      fetchCategories();
    } catch (error) {
      console.error("Gagal menyimpan kategori:", error);
      alert("Terjadi kesalahan saat menyimpan kategori.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (category: Category) => {
    setEditId(category.id);
    setNama(category.nama);
    setDeskripsi(category.deskripsi || "");
    setStatus(category.status || "aktif");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (id: string) => {
    const confirmDelete = confirm("Yakin ingin menghapus kategori ini?");

    if (!confirmDelete) return;

    try {
      await deleteDoc(doc(db, "categories", id));
      alert("Kategori berhasil dihapus.");
      fetchCategories();
    } catch (error) {
      console.error("Gagal menghapus kategori:", error);
      alert("Terjadi kesalahan saat menghapus kategori.");
    }
  };

  const filteredCategories = categories.filter((category) => {
    const keyword = search.toLowerCase();

    return (
      category.nama?.toLowerCase().includes(keyword) ||
      category.deskripsi?.toLowerCase().includes(keyword) ||
      category.status?.toLowerCase().includes(keyword)
    );
  });

  return (
    <div>
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Kelola Kategori Wisata
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Tambahkan kategori seperti wisata alam, wisata budaya, wisata
            buatan, pantai, waduk, atau museum.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-1"
        >
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {editId ? "Edit Kategori" : "Tambah Kategori"}
              </h2>
              <p className="text-sm text-slate-500">
                Data ini akan digunakan pada form destinasi.
              </p>
            </div>

            <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700">
              <Tags size={22} />
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Nama Kategori
              </label>
              <input
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Contoh: Wisata Alam"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Deskripsi
              </label>
              <textarea
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                placeholder="Contoh: Kategori untuk destinasi alam seperti pantai, waduk, bukit, dan air terjun."
                rows={5}
                className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Status
              </label>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as "aktif" | "nonaktif")
                }
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-600"
              >
                <option value="aktif">Aktif</option>
                <option value="nonaktif">Nonaktif</option>
              </select>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
              >
                <Plus size={18} />
                {saving
                  ? "Menyimpan..."
                  : editId
                    ? "Update Kategori"
                    : "Tambah Kategori"}
              </button>

              {editId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-xl border border-slate-200 px-4 py-3 text-slate-600 transition hover:bg-slate-50"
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
          className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-2"
        >
          <div className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Daftar Kategori
              </h2>
              <p className="text-sm text-slate-500">
                Total kategori: {categories.length}
              </p>
            </div>

            <div className="flex w-full items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 md:w-72">
              <Search size={18} className="text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari kategori..."
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>
          </div>

          {loading ? (
            <div className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
              Memuat kategori...
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
              Belum ada kategori.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-500">
                    <th className="px-4 py-3 font-semibold">Nama</th>
                    <th className="px-4 py-3 font-semibold">Slug</th>
                    <th className="px-4 py-3 font-semibold">Deskripsi</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCategories.map((category) => (
                    <tr
                      key={category.id}
                      className="border-b border-slate-100 text-slate-700"
                    >
                      <td className="px-4 py-4 font-semibold">
                        {category.nama}
                      </td>

                      <td className="px-4 py-4 text-slate-500">
                        {category.slug}
                      </td>

                      <td className="max-w-[260px] px-4 py-4 text-slate-500">
                        <p className="line-clamp-2">
                          {category.deskripsi || "-"}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            category.status === "aktif"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {category.status}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleEdit(category)}
                            className="rounded-lg bg-amber-100 p-2 text-amber-700 transition hover:bg-amber-200"
                          >
                            <Edit size={17} />
                          </button>

                          <button
                            onClick={() => handleDelete(category.id)}
                            className="rounded-lg bg-red-100 p-2 text-red-700 transition hover:bg-red-200"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
