import type { Metadata } from "next";
import { Hanken_Grotesk, JetBrains_Mono } from "next/font/google";

import { NavigationSync } from "@/components/navigation/NavigationSync";
import { site } from "@/content/site";
import "./globals.css";

const sans = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: site.name + " — " + site.role, template: "%s — " + site.name },
  description: site.tagline,
};

// Pick the city before first paint: this tab's last choice, else the system light/dark preference.
const cityScript = `try{var c=sessionStorage.getItem("city");if(c!=="day"&&c!=="night")c=matchMedia("(prefers-color-scheme: dark)").matches?"night":"day";document.documentElement.dataset.city=c}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: cityScript }} />
      </head>
      <body>
        <NavigationSync />
        {children}
      </body>
    </html>
  );
}
