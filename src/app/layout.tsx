import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { MotionProvider } from "@/components/layout/MotionProvider";
import { SmoothScrollProvider } from "@/components/layout/SmoothScrollProvider";

const jakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Abhishek Gaikwad | Python Full Stack Developer",
  description:
    "Portfolio of Abhishek Gaikwad, Python Full Stack Developer at JSW Infrastructure (2026-present). Building scalable web applications with Python, Flask, Django, and React.",
  keywords: [
    "Abhishek Gaikwad",
    "Python Full Stack Developer",
    "JSW Infrastructure",
    "Flask",
    "Django",
    "React",
    "Next.js",
    "Portfolio",
  ],
  openGraph: {
    title: "Abhishek Gaikwad | Python Full Stack Developer",
    description:
      "Python Full Stack Developer at JSW Infrastructure specializing in Python, Flask, Django, and React.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${jakartaSans.variable} ${jetbrainsMono.variable} dark`}
    >
      <head>
        <meta name="theme-color" content="#09090b" />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark'){document.documentElement.dataset.theme=t;document.documentElement.classList.toggle('dark',t==='dark');}}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-screen bg-[var(--bg)] text-[var(--fg)] antialiased selection:bg-[#3b82f6]/30 selection:text-white">
        <MotionProvider>
          <SmoothScrollProvider>{children}</SmoothScrollProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
