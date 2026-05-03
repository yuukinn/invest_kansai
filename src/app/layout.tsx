import type { Metadata } from "next";
import "./globals.css";
import Navigation from "@/components/Navigation";

export const metadata: Metadata = {
  title: "関西株アシスト - 株初心者向け学習・管理アプリ",
  description: "株式投資の学習、シミュレーション、ポートフォリオ管理をこれ1つで。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" className="h-full">
      <body className="min-h-full">
        <Navigation />
        <main className="md:ml-56 pb-20 md:pb-8 px-4 md:px-8 pt-6 max-w-5xl">
          {children}
        </main>
      </body>
    </html>
  );
}
