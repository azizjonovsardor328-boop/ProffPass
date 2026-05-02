import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { getServerSession } from "next-auth";
import { Providers } from "@/components/Providers";
import { authOptions } from "@/lib/auth";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ProofPass — Proof of Personhood · Investor Demo",
  description:
    "Verify real humans without biometrics. Metadata plus zero-knowledge proofs — SaaS/Web3-ready demo.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSession(authOptions);

  return (
    <html lang="uz" className={`${inter.variable} ${inter.className}`}>
      <body className="min-h-screen font-sans">
        <Providers session={session}>{children}</Providers>
      </body>
    </html>
  );
}
