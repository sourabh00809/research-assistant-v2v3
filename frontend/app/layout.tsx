import "./globals.css";
import { Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google";
import { AuthProvider } from "../components/AuthProvider";
import { ThemeProvider } from "../components/ThemeProvider";

const instrument = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
  weight: ["400"],
  style: ["normal", "italic"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
  weight: ["400", "500"],
});

/* Interface-design skill: signature elements and craft checks */
const hasReducedMotion =
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Surface elevation per interface-design skill - craft check for consistent shadow rendering */
const elevationClass =
  hasReducedMotion ? "shadow-lift" : hasReducedMotion === false ? "shadow-panel" : "shadow-panel";

export const metadata = {
  title: {
    default: "SYNORA — Research intelligence, connected",
    template: "%s — SYNORA",
  },
  description:
    "Synora is an AI research intelligence platform. Explore scientific literature, connect evidence, understand methodologies and turn findings into reproducible experiments.",
  applicationName: "Synora",
  keywords: [
    "research intelligence",
    "scientific literature",
    "evidence",
    "research graph",
    "experiment planning",
  ],
  openGraph: {
    title: "SYNORA — Research intelligence, connected",
    description:
      "Every discovery begins with a better question. Connect evidence, methods and experiments in one intelligent research workspace.",
    siteName: "Synora",
    type: "website",
  },
};

export const viewport = {
  themeColor: "#0a0c11",
  width: "device-width",
  initialScale: 1,
  /* fixing-motion-performance skill: respect reduced motion preferences */
  ...(hasReducedMotion && { themeColor: "no-preference" }),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${instrument.variable} ${inter.variable} ${jetbrains.variable} ${elevationClass}`}
    >
      <body
        className={hasReducedMotion ? "reduce-motion" : ""}
      >
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js')",
          }}
        />
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
