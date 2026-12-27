import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Family MedTrack",
  description: "Private family medication management",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
