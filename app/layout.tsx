import type { Metadata } from "next";
import { Cormorant_Garamond, Inter, Noto_Sans_Tamil } from "next/font/google";
import "./globals.css";
import "./winter.css";

const headings = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-headings" });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });
const tamil = Noto_Sans_Tamil({ subsets: ["tamil"], variable: "--font-tamil", preload: false });

export const metadata: Metadata = {
  title: "The Light Has Come | Anita Methodist School",
  description: "A Christmas greeting from Anita Methodist School. Heaven came near. Hope was born.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${headings.variable} ${body.variable} ${tamil.variable}`}>
      <body>{children}</body>
    </html>
  );
}
