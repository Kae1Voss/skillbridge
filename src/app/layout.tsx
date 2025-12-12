import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { TransitionProvider } from "@/components/transition-provider";
import { AuthProvider } from "@/components/auth-provider";
import { DisclaimerBanner } from "@/components/disclaimer-banner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SkillBridge - AI Career Accelerator",
  description: "Map your skills, plan your career, and bridge the gap to your dream job.",
  metadataBase: new URL('https://skillbridge.ai'), // Replace with actual domain when deployed
  openGraph: {
    title: "SkillBridge - AI Career Accelerator",
    description: "Map your skills, plan your career, and bridge the gap to your dream job.",
    url: 'https://skillbridge.ai',
    siteName: 'SkillBridge',
    images: [
      {
        url: '/og-image.jpg', // You should create this image
        width: 1200,
        height: 630,
        alt: 'SkillBridge Platform Preview',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "SkillBridge - AI Career Accelerator",
    description: "Map your skills, plan your career, and bridge the gap to your dream job.",
    images: ['/og-image.jpg'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          <AuthProvider>
            <TransitionProvider>
              <DisclaimerBanner />
              {children}
            </TransitionProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
