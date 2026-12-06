import type { Metadata } from "next";
import "./globals.css";

const SITE_URL = "https://harsh74-2.github.io";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Harsh Kumar - Machine Learning Portfolio",
  description:
    "Harsh Kumar, BSc CS. Physics-informed machine learning: MLP, LSTM and GNN surrogates for N-body dynamics validated on real Solar-System ephemerides, plus an agent-eval harness and a VR platform with an LLM guide.",
  alternates: { canonical: SITE_URL },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "harsh.kumar",
    title: "Harsh Kumar - ML that obeys gravity",
    description:
      "Physics-informed machine learning: MLP, LSTM and GNN surrogates validated on real Solar-System ephemerides, an agent-eval harness, and a browser VR platform.",
    images: [{ url: "/assets/agentdrift_report.png", width: 800, height: 600, alt: "agentdrift report" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Harsh Kumar - ML that obeys gravity",
    description:
      "MLP, LSTM and GNN surrogates validated on real Solar-System ephemerides, an agent-eval harness, and a browser VR platform.",
    images: ["/assets/agentdrift_report.png"],
  },
  robots: { index: true, follow: true },
};

export const viewport = {
  themeColor: "#04060f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
