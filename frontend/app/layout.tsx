import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SpanishClass",
  description: "Learn Spanish from beginner to fluent",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full">{children}</body>
    </html>
  );
}
