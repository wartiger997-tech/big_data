import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://big-data-interactive.vercel.app"
  ),
  title: {
    default: "big·data — an interactive 3D course",
    template: "%s · big·data",
  },
  description:
    "A 3D, step-by-step course on big data: HDFS, MapReduce, YARN, Spark, Kafka, Flink, Cassandra, lakehouses and the IIT Madras BS Data Science syllabus. Every idea is an animated diagram.",
  keywords: [
    "big data",
    "hadoop",
    "spark",
    "kafka",
    "flink",
    "data engineering",
    "IIT Madras",
    "MAD",
    "interactive course",
    "3d",
  ],
  openGraph: {
    title: "big·data — an interactive 3D course",
    description:
      "Step through HDFS, MapReduce, Spark, Kafka, Flink and lakehouses as animated 3D diagrams. Plus the IIT Madras BS Data Science subject map.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={jetbrains.variable} suppressHydrationWarning>
      <body className="flex min-h-full flex-col antialiased">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}