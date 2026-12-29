"use client";

import { useEffect } from "react";

/** Mendaftarkan Service Worker agar aplikasi dapat diinstal sebagai PWA di Android, iOS, & Desktop. */
export function PwaRegister() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);

  return null;
}
