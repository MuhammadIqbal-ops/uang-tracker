"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Camera, KeyRound, Trash2, User, X } from "lucide-react";

interface Props {
  initialName: string;
  initialAvatar: string | null;
  email: string;
  onSubmit: (payload: { name: string; avatar?: string | null; currentPassword?: string; newPassword?: string }) => Promise<boolean>;
  onClose: () => void;
}

/** Resize gambar ke kotak 160x160 JPEG agar ringan disimpan. */
function resizeToAvatar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 160;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas tidak tersedia"));
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => reject(new Error("Gambar tidak valid"));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("Gagal membaca file"));
    reader.readAsDataURL(file);
  });
}

/** Sheet untuk mengedit profil pengguna (foto, nama & password). */
export function ProfileSheet({ initialName, initialAvatar, email, onSubmit, onClose }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(initialName);
  const [avatar, setAvatar] = useState<string | null>(initialAvatar);
  const [avatarChanged, setAvatarChanged] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const initials =
    name
      .trim()
      .split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "UT";

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeToAvatar(file);
      setAvatar(dataUrl);
      setAvatarChanged(true);
      setError(null);
    } catch {
      setError("Gagal memproses foto profil.");
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim()) return setError("Nama wajib diisi.");
    if (newPassword && newPassword.length < 8) return setError("Password baru minimal 8 karakter.");
    if (newPassword && !currentPassword) return setError("Masukkan password saat ini.");
    setError(null);
    setBusy(true);
    const ok = await onSubmit({
      name: name.trim(),
      ...(avatarChanged ? { avatar } : {}),
      ...(newPassword ? { currentPassword, newPassword } : {}),
    });
    setBusy(false);
    if (ok) onClose();
  }

  const inputClass =
    "w-full rounded-2xl border border-black/[0.08] bg-[#f2f2f7] px-4 py-3 text-sm text-[#1c1c1e] placeholder:text-[#8e8e93] outline-none transition focus:border-[#007AFF] focus:bg-white focus:ring-4 focus:ring-[#007AFF]/10";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-sheet-up max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-[2rem] border border-black/[0.06] bg-white p-5 text-[#1c1c1e] shadow-2xl sm:rounded-[2rem] sm:p-6"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold tracking-tight">Edit Profil</h2>
          <button onClick={onClose} aria-label="Tutup" className="rounded-full bg-[#f2f2f7] p-2 text-[#8e8e93] hover:text-[#1c1c1e]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-5 flex items-center gap-3.5 rounded-2xl bg-[#f2f2f7]/80 p-3.5">
          <input ref={fileRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="group relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#007AFF] text-base font-bold text-white shadow-sm"
            aria-label="Ganti foto profil"
          >
            {avatar ? (
              <img src={avatar} alt="Foto profil" className="h-full w-full object-cover" />
            ) : (
              initials
            )}
            <span className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 transition group-hover:opacity-100">
              <Camera className="h-4 w-4 text-white" />
            </span>
          </button>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-[#1c1c1e]">{name || "Pengguna"}</p>
            <p className="truncate text-xs text-[#8e8e93]">{email || "Akun terdaftar"}</p>
            <div className="mt-1.5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="text-[11px] font-semibold text-[#007AFF] hover:underline"
              >
                Ganti foto
              </button>
              {avatar && (
                <button
                  type="button"
                  onClick={() => {
                    setAvatar(null);
                    setAvatarChanged(true);
                  }}
                  className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#FF3B30] hover:underline"
                >
                  <Trash2 className="h-3 w-3" />
                  Hapus
                </button>
              )}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#8e8e93]">
              <User className="h-3.5 w-3.5" />
              Nama Lengkap
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={100}
              placeholder="Nama lengkap"
              className={inputClass}
            />
          </div>

          <div className="space-y-3 rounded-2xl border border-black/[0.06] bg-[#f2f2f7]/50 p-3.5">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-[#1c1c1e]">
              <KeyRound className="h-3.5 w-3.5 text-[#007AFF]" />
              Ubah Password (Opsional)
            </p>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Password saat ini"
              autoComplete="current-password"
              className={inputClass}
            />
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Password baru (min. 8 karakter)"
              autoComplete="new-password"
              className={inputClass}
            />
          </div>

          {error && <p className="text-sm font-medium text-[#FF3B30]">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-2xl bg-[#007AFF] py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#007AFF]/25 transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
          >
            {busy ? "Menyimpan..." : "Simpan Profil"}
          </button>
        </form>
      </div>
    </div>
  );
}
