import type { Metadata, Viewport } from "next";
import { Providers } from "@/components/providers";
import { PwaRegister } from "@/components/pwa-register";
import "./globals.css";

export const metadata: Metadata = {
  title: "Uang Tracker",
  description: "Catat pemasukan dan pengeluaran dengan mudah.",
  icons: {
    icon: "/icon-192.png",
    apple: "/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Uang Tracker",
  },
};

export const viewport: Viewport = {
  themeColor: "#f2f2f7",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="text-slate-900 antialiased">
        <Providers>
          <PwaRegister />
          <main className="mx-auto w-full max-w-md px-4 pb-28 pt-5 sm:max-w-xl sm:px-6 sm:pt-8 md:max-w-4xl md:pb-14 lg:max-w-5xl">
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}
