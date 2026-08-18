import type { Metadata } from "next";
import { headers } from "next/headers";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.includes("localhost") ? "http" : "https");
  const origin = `${protocol}://${host}`;
  const socialImage = `${origin}/og.png`;

  return {
    metadataBase: new URL(origin),
    title: "词屿 · BNC COCA 英汉词典",
    description: "基于 BNC/COCA 词频的英汉词典，查释义、音标、短语与双语例句。",
    icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
    openGraph: {
      title: "词屿 · BNC COCA 英汉词典",
      description: "查一个词，真正懂它。词频、音标、释义、短语与双语例句，一次看全。",
      type: "website",
      url: origin,
      images: [{ url: socialImage, width: 1672, height: 941, alt: "词屿 BNC COCA 英汉词典" }],
    },
    twitter: {
      card: "summary_large_image",
      title: "词屿 · BNC COCA 英汉词典",
      description: "查一个词，真正懂它。",
      images: [socialImage],
    },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN"><body className={`${geistSans.variable} ${geistMono.variable}`}>{children}</body></html>;
}
