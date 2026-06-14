import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: "SAHAYAK SWARM — Your AI Welfare Scheme Assistant",
  description:
    "Multi-agent AI system helping Indian citizens discover eligible government welfare schemes, identify missing documents, draft applications, and track follow-ups.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
