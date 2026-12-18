import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BRAC Microfinance | Daily Report",
  description: "Daily microfinance reporting and collection management.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
