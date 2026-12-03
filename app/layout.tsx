import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Кураторська кушетка",
  description: "Безпечне місце, де куратор може виговоритись і отримати мудрість у відповідь.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#f6f1ea" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <body>{children}</body>
    </html>
  );
}
