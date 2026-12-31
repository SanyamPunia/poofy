import type { Metadata, Viewport } from "next";
import { Figtree, JetBrains_Mono, Shantell_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { PageFx } from "@/components/site/page-fx";
import { Providers } from "@/components/site/providers";
import { NAME, SITE_URL, TAGLINE } from "@/lib/constants";
import { cn } from "@/lib/utils";
import "./globals.css";

// INFM is the informal axis, set per weight in globals.css.
const shantell = Shantell_Sans({
  subsets: ["latin"],
  variable: "--font-shantell",
  axes: ["INFM"],
});
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${NAME}: ${TAGLINE}`, template: `%s - ${NAME}` },
  description:
    "Ten tiny canvas effects for clicks, drags, holds and scrolls. Pick the effect, pick the trigger. Plain JavaScript or React.",
};

// Browser chrome and the phone status bar match the page. The viewport export
// cannot read CSS variables, so these copy the --bg hexes in globals.css.
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfaf7" },
    { media: "(prefers-color-scheme: dark)", color: "#161514" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={cn(shantell.variable, figtree.variable, jetbrains.variable)}
    >
      <body data-cuelume-emphasis="subtle" className="flex min-h-svh flex-col">
        <Providers>
          <PageFx />
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
