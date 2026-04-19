import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FHE Blood Type Demo — Fully Homomorphic Encryption",
  description:
    "An educational demo of Fully Homomorphic Encryption using TFHE-rs to compute blood type compatibility without decrypting the inputs.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
