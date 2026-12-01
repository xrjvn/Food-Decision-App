import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./style.css";

export const metadata: Metadata = {
  title: "Dibs | Call dibs on dinner",
  applicationName: "Dibs",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icons/dibs-192.png", apple: "/icons/dibs-192.png" },
  appleWebApp: { capable: true, title: "Dibs", statusBarStyle: "default" },
  description: "Find a nearby meal that fits your budget around UW and Laurier.",
};

export const viewport: Viewport = { themeColor: "#FF6B2C" };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en-CA"><body>{children}</body></html>;
}
