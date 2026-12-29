import type { Metadata } from "next";
import { Lato, Plus_Jakarta_Sans } from "next/font/google";
import { env } from "@/lib/env";
import { NavMotion } from "@/components/fridge/nav-motion";
import { Providers } from "./providers";
import "./globals.css";

const lato = Lato({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-lato",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: env.appName,
  description: "Yolky: use the food in your fridge before it goes off.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${lato.variable} ${jakarta.variable}`}>
      <body className={lato.className}>
        <Providers>
          <NavMotion />
          {children}
        </Providers>
      </body>
    </html>
  );
}
