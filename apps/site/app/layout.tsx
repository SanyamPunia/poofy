import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { PageFx } from "@/components/site/page-fx";
import { Providers } from "@/components/site/providers";
import { NAME, SITE_URL, TAGLINE } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { figtree, jetbrains, shantell } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${NAME}: ${TAGLINE}`, template: `%s - ${NAME}` },
  description:
    "Tiny canvas effects for clicks, drags, holds and scrolls. Pick the effect, pick the trigger. Plain JavaScript or React.",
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
