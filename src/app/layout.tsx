import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import SiteNavigation, { SiteFooter } from "@/components/SiteNavigation";
import "./globals.css";

export const metadata: Metadata = {
  title: "BRAC Microfinance | Daily Report",
  description: "Daily microfinance reporting and collection management.",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await auth();
  const authenticated = Boolean(session?.user?.id);
  const role = session?.user?.role;
  const userName = session?.user?.name;

  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <SiteNavigation authenticated={authenticated} role={role} userName={userName} />
        <div className="flex-1">{children}</div>
        <SiteFooter authenticated={authenticated} role={role} />
      </body>
    </html>
  );
}
