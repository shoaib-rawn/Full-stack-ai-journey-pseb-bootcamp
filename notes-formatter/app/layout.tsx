import type { Metadata } from "next";
import type { ReactNode } from "react";
import "../styles.css";
import "./utilities.css";

export const metadata: Metadata = {
  title: "NotionPK — Make room for clarity",
  description: "A simple workspace for turning messy notes into clear, readable documents.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en" suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{ __html: `try {
      const saved = localStorage.getItem("notionpk-theme");
      document.documentElement.dataset.theme = saved === "day" || saved === "night" ? saved :
        (matchMedia("(prefers-color-scheme: dark)").matches ? "night" : "day");
    } catch {}` }} /></head>
    <body>{children}</body>
  </html>;
}
