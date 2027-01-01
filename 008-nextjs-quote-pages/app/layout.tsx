import type { ReactNode } from "react";

export const metadata = { title: "Quote pages" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "sans-serif", maxWidth: 720, margin: "2rem auto" }}>{children}</body>
    </html>
  );
}
