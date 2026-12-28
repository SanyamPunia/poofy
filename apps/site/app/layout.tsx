import type { Metadata } from "next";
import { Figtree, JetBrains_Mono, Shantell_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { PageFx } from "@/components/site/page-fx";
import { Providers } from "@/components/site/providers";
import { NAME, SITE_URL } from "@/lib/constants";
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
  title: { default: `${NAME}: little sparks for every click`, template: `%s - ${NAME}` },
  description:
    "Six tiny canvas effects for clicks, drags, holds and scrolls. Pick the effect, pick the trigger. Plain JavaScript or React.",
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
