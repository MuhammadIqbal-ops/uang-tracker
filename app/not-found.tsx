import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[70dvh] flex-col items-center justify-center px-4 text-center">
      <div className="surface max-w-sm rounded-[24px] p-6">
        <p className="text-xs font-bold uppercase tracking-wider text-[#007AFF]">404</p>
        <h1 className="mt-1 text-xl font-bold text-[#1c1c1e]">Halaman Tidak Ditemukan</h1>
        <p className="mt-2 text-xs text-[#8e8e93]">Halaman yang Anda cari tidak tersedia atau telah dipindahkan.</p>
        <Link
          href="/"
          className="mt-5 inline-flex items-center justify-center rounded-full bg-[#007AFF] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-110"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}
