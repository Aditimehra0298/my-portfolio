import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aditi Mehra — AI Engineer & Machine Learning",
  description:
    "Aditi Mehra is an AI engineer working across machine learning, generative AI, LLM applications, backend development, and intelligent automation.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
