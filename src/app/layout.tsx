import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Northside Electrical Dublin",
  description: "Professional electrical services across Dublin — emergency callouts, rewiring, EV chargers and more.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50">
        {children}
      </body>
    </html>
  );
}
