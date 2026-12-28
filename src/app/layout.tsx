import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/toast";
import { ThemeProvider } from "@/components/ui/theme-provider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Muhammad Shoaib Arain — Software Engineer | AI/ML, Backend & Cybersecurity",
  description:
    "Personal portfolio of Muhammad Shoaib Arain — Software Engineer specializing in AI/ML, Backend Systems (FastAPI, Python, Node.js), Computer Vision (YOLOv8, OpenCV), Edge IoT, and Cybersecurity.",
  keywords: [
    "Muhammad Shoaib Arain",
    "Software Engineer",
    "AI ML Engineer",
    "Backend Developer",
    "FastAPI",
    "YOLOv8",
    "Computer Vision",
    "Cybersecurity",
    "ResQPath",
    "Medora ERP",
    "University of Sindh",
  ],
  openGraph: {
    title: "Muhammad Shoaib Arain — Software Engineer",
    description:
      "Building Intelligent Digital Solutions Through AI, Engineering & Innovation.",
    type: "website",
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem('ms-theme');var d=s?s==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d){document.documentElement.classList.add('dark');document.documentElement.setAttribute('data-theme','dark');document.documentElement.style.colorScheme='dark';}else{document.documentElement.classList.remove('dark');document.documentElement.setAttribute('data-theme','light');document.documentElement.style.colorScheme='light';}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${plusJakartaSans.variable} selection-purple`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="font-sans antialiased bg-[#FFFFFF] text-[#171126] dark:bg-[#171126] dark:text-[#FFFFFF] min-h-screen">
        <ThemeProvider>
          <ToastProvider>{children}</ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
