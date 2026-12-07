import type { Metadata } from "next";
import "@fontsource/manrope/400.css";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/600.css";
import "@fontsource/manrope/700.css";
import "@fontsource/manrope/800.css";
import "@fontsource/fraunces/500.css";
import "@fontsource/fraunces/600.css";
import "@fontsource/fraunces/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/600.css";
import "./globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://vikraft.in";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "VIKRAFT — Custom Software, Websites & Clinic Management Suite",
    template: "%s | VIKRAFT",
  },
  description:
    "VIKRAFT builds custom business software, modern websites, Windows desktop apps (.exe), and 24/7 Hinglish WhatsApp AI automation — including VIKRAFT Clinic Suite for doctors, dentists, vets & polyclinics.",
  keywords: [
    "VIKRAFT",
    "clinic management software India",
    "doctor appointment software",
    "WhatsApp AI receptionist for clinics",
    "OPD queue token software",
    "dental clinic software India",
    "veterinary clinic software",
    "1-page A4 bill and prescription software",
    "custom SaaS development India",
    "Windows clinic software exe",
  ],
  authors: [{ name: "VIKRAFT" }],
  creator: "VIKRAFT",
  publisher: "VIKRAFT",
  icons: {
    icon: "/vikraft-logo.png",
    apple: "/vikraft-logo.png",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: "VIKRAFT",
    title: "VIKRAFT — Software Studio, Websites & Clinic Management Suite",
    description:
      "Custom software, websites, Windows (.exe) apps, and 24/7 Hinglish WhatsApp AI automation. Explore VIKRAFT Clinic Suite with a 7-day free trial.",
    images: [
      {
        url: "/screenshots/overview.png",
        width: 1200,
        height: 750,
        alt: "VIKRAFT Clinic Suite Dashboard & WhatsApp AI",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "VIKRAFT — Software Studio & Clinic Management Suite",
    description:
      "Custom SaaS, Websites, Windows (.exe) & 24/7 Hinglish WhatsApp AI for Indian Clinics & Businesses.",
    images: ["/screenshots/overview.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "VIKRAFT",
        url: SITE_URL,
        logo: `${SITE_URL.replace(/\/$/, "")}/vikraft-logo.png`,
        contactPoint: {
          "@type": "ContactPoint",
          telephone: "+91-88189-80001",
          contactType: "sales",
          areaServed: "IN",
          availableLanguage: ["English", "Hindi"],
        },
      },
      {
        "@type": "SoftwareApplication",
        name: "VIKRAFT Clinic Suite",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web, Windows",
        offers: {
          "@type": "Offer",
          price: "1499",
          priceCurrency: "INR",
        },
        description:
          "Practice management software for Indian doctors, dentists, vets & polyclinics with 30-second walk-in queue, 1-page A4 Bill + Rx print, and 24/7 Hinglish WhatsApp AI receptionist.",
      },
    ],
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('vikraft_theme');if(t==='light'||t==='dark'){document.documentElement.dataset.vikraftTheme=t;}if(sessionStorage.getItem('vikraft_intro_seen')==='1'){document.documentElement.dataset.vikraftIntroSeen='1';}}catch(e){}`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-screen bg-[#f5f8fc] font-sans text-slate-900 antialiased selection:bg-sky-200 selection:text-sky-950">
        {children}
      </body>
    </html>
  );
}
