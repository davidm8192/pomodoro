import type { Metadata } from "next";
import { Atkinson_Hyperlegible_Next, Pixelify_Sans, Press_Start_2P } from "next/font/google";
import "./globals.css";

// Each font is only a variable here. content/type.ts decides which role uses which.

const pressStart = Press_Start_2P({ variable: "--font-press-start-2p", weight: "400", subsets: ["latin"] });
const pixelify = Pixelify_Sans({ variable: "--font-pixelify-sans", subsets: ["latin"] });
// For the plain, easy-to-read setting, so it's only fetched when that's on.
const atkinson = Atkinson_Hyperlegible_Next({
  variable: "--font-atkinson",
  subsets: ["latin"],
  preload: false,
  adjustFontFallback: false,
});

const FONTS = [pressStart, pixelify, atkinson];

export const metadata: Metadata = {
  title: "Pomodoro Time!",
  description: "A cozy pixel-art study room with a pomodoro timer.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={FONTS.map((font) => font.variable).join(" ")}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
