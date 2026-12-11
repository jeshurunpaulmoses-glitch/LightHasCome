import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Light Has Come | Anita Methodist School",
  description: "A Christmas greeting from Anita Methodist School. Heaven came near. Hope was born.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
