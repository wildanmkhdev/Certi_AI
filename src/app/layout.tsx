import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans-google",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono-google",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "CertiAI | Sistem Rekomendasi Bobot Sertifikat UIN Sumatera Utara",
  description:
    "Unggah sertifikat kegiatan, sistem membaca dan merekomendasikan bobotnya. Dosen meninjau dan menyetujui, keputusan akhir tetap di tangan dosen.",
};

const themeInitScript = `
(function () {
  var KEY = 'certiai-theme';
  var mql = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');
  function resolveTheme() {
    try {
      var saved = localStorage.getItem(KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (e) {}
    return mql && mql.matches ? 'dark' : 'light';
  }
  function applyTheme(v) {
    var next = v === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try { window.dispatchEvent(new CustomEvent('certiai:theme', { detail: next })); } catch (e) {}
    return next;
  }
  window.setCertiaiTheme = function (v) {
    var next = applyTheme(v);
    try { localStorage.setItem(KEY, next); } catch (e) {}
    return next;
  };
  window.toggleCertiaiTheme = function () {
    var cur = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    return window.setCertiaiTheme(cur === 'dark' ? 'light' : 'dark');
  };
  applyTheme(resolveTheme());
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-[var(--bg)] text-[var(--ink)] font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
