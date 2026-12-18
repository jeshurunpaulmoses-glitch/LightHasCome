import { Cormorant_Garamond, Inter, Noto_Sans_Tamil } from "next/font/google";
import "./globals.css";
import "./winter.css";

const headings = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-headings" });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });
const tamil = Noto_Sans_Tamil({ subsets: ["tamil"], variable: "--font-tamil", preload: false });

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${headings.variable} ${body.variable} ${tamil.variable}`}>
      <head>
        <link rel="preload" href="/intro-nebula.webp" as="image" />
        <link rel="preload" href="/intro-star.webp" as="image" />
      </head>
      <body>{children}</body>
    </html>
  );
}
