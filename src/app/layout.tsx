import type { Metadata, Viewport } from "next";
import "./globals.css";
import Providers from "@/components/Providers";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { currentUser } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata: Metadata = {
  title: { default: "GLOBAL FLORA — สารานุกรมพืช", template: "%s · GLOBAL FLORA" },
  description: "สารานุกรมพืชภาษาไทยที่บอกคุณตรง ๆ ว่าข้อมูลแต่ละส่วนผ่านการตรวจแล้วหรือยัง — Discover Every Plant. Understand Every Life.",
};
export const viewport: Viewport = { themeColor: "#2D4A2B", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  const savedIds = user
    ? (db().prepare("SELECT plant_id FROM collections WHERE user_id = ?").all(user.id) as { plant_id: string }[]).map((r) => r.plant_id)
    : [];
  return (
    <html lang="th">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Noto+Serif+Thai:wght@500;600;700&family=Prompt:wght@400;500;600&family=Sarabun:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap"
        />
      </head>
      <body>
        <Providers user={user} savedIds={savedIds}>
          <div className="shell">
            <Header />
            <main>{children}</main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
