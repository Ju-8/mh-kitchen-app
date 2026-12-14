import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MH Kitchen",
  description: "نظام إدارة مطبخ",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl">
      <body className="bg-orange-50 text-gray-900 antialiased">
        {children}
      </body>
    </html>
  );
}