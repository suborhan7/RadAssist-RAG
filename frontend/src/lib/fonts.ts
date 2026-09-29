import { Space_Grotesk, IBM_Plex_Mono, Noto_Sans_Bengali, DM_Serif_Display, Inter } from "next/font/google";

/**
 * "Reading Room" typography. Three families:
 *
 * - Space Grotesk (400/500/600/700) -- all UI and prose. New in this theme;
 *   replaces IBM Plex Sans as --font-sans.
 * - IBM Plex Mono (400/500) -- identifiers, eyebrows, timings, metrics,
 *   percentages. Metrically companionable so a table can mix a patient name
 *   and a patient code without the baseline breaking.
 * - Noto Sans Bengali (400/500) -- Bangla report body only; sets looser
 *   (16/34) because conjuncts need more leading than Latin.
 *
 * Two more, used by the public landing page only (src/styles/landing.css):
 *
 * - DM Serif Display -- the "RadAssist" wordmark. The landing hero is the one
 *   brand moment in the product, so it gets a display face the working
 *   screens never use.
 * - Inter (400/500/600) -- landing nav, tagline and buttons, as the landing
 *   mockup sets them. Not preloaded, so no other route pays for it.
 */
export const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const notoBengali = Noto_Sans_Bengali({
  subsets: ["bengali"],
  weight: ["400", "500"],
  variable: "--font-bn",
  display: "swap",
});

export const dmSerifDisplay = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
  display: "swap",
  preload: false,
});

export const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-landing",
  display: "swap",
  preload: false,
});

export const fontVars = `${spaceGrotesk.variable} ${plexMono.variable} ${notoBengali.variable} ${dmSerifDisplay.variable} ${inter.variable}`;
