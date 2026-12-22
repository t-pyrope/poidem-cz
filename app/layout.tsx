import type { Metadata } from "next";
import { siteUrl } from "@/lib/seo";
import {
  Geist,
  Geist_Mono,
  IBM_Plex_Mono,
  IBM_Plex_Serif,
  Inter,
} from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { WebAnalytics } from "./components/WebAnalytics";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const plexSerif = IBM_Plex_Serif({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-serif",
});

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
});

export const metadata: Metadata = {
  metadataBase: siteUrl,
  other: {
    "google-adsense-account": "ca-pub-9833618723827775",
  },
  title: "Афиша Праги — события, концерты, выставки и спектакли",
  description:
    "Куда сходить в Праге сегодня и на этой неделе? Концерты, выставки, спектакли, фестивали и другие мероприятия. Актуальная афиша Праги с датами и местами",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ru"
      className={`${geistSans.variable} ${geistMono.variable} ${plexSerif.variable} ${inter.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <Providers>{children}</Providers>
        <WebAnalytics />
      </body>
    </html>
  );
}
