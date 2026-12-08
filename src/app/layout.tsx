import type { Metadata } from "next";
import { DM_Sans, IBM_Plex_Mono, Syne } from "next/font/google";
import { IntroOverlay } from "@/components/IntroOverlay";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { site } from "@/data/site";
import "./globals.css";

const display = Syne({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const body = DM_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const mono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: {
    default: `${site.name} — Photography & Videography`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
};

const introBootScript = `(function(){try{var r=window.matchMedia("(prefers-reduced-motion: reduce)").matches;var s=window.sessionStorage.getItem("lockiee:intro-seen")==="1";document.documentElement.dataset.intro=r||s?"done":"active";}catch(e){document.documentElement.dataset.intro="active";}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${display.variable} ${body.variable} ${mono.variable} h-full antialiased`}
    >
      <head>
        <link
          rel="preload"
          as="video"
          href="/videos/lockiee-intro.mp4"
          type="video/mp4"
        />
        <script dangerouslySetInnerHTML={{ __html: introBootScript }} />
        <noscript>
          <style>{`#lockiee-intro{display:none!important}`}</style>
        </noscript>
      </head>
      <body className="flex min-h-full flex-col font-sans">
        <IntroOverlay />
        <div id="site-shell" className="flex min-h-full flex-1 flex-col">
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
