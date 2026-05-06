import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MiMo Lab — Try Xiaomi MiMo in your browser",
  description:
    "An open, BYOK playground for the Xiaomi MiMo model family. Chat with Flash & Pro, ask Omni about images, and synthesize speech with TTS — no install required.",
  applicationName: "MiMo Lab",
  authors: [{ name: "amilaa-0" }],
  keywords: [
    "Xiaomi MiMo",
    "MiMo API",
    "MiMo playground",
    "MiMo chat",
    "MiMo TTS",
    "MiMo vision",
    "LLM playground",
    "AI playground",
  ],
  openGraph: {
    title: "MiMo Lab",
    description:
      "Open browser playground for the Xiaomi MiMo API — chat, vision, speech.",
    type: "website",
  },
  icons: {
    icon: "/favicon.svg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0a0b",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-bg text-fg">
        {children}
      </body>
    </html>
  );
}
