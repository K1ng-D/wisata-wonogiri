import { MapPinned } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-emerald-950 px-5 py-10 text-white">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-6 md:flex-row">
          <div>
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-emerald-800">
                <MapPinned size={22} />
              </div>
              <h2 className="text-lg font-bold">Wisata Wonogiri</h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-emerald-100">
              Sistem rekomendasi destinasi wisata berbasis Content-Based
              Filtering, TF-IDF, dan Cosine Similarity.
            </p>
          </div>

          <div className="text-sm text-emerald-100">
            <p>© 2026 Wisata Wonogiri</p>
            <p className="mt-1">Sistem Rekomendasi Destinasi Wisata</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
