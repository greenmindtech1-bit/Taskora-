import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Taskora — by GreenMind Technologies",
  description: "Stay organised and get more done with Taskora.",
};

export const viewport: Viewport = { themeColor: "#087A3E" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
