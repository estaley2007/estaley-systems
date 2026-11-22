import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Movie night picker",
  description: "Pick your services, say what you're in the mood for, and get 10 ideas.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
