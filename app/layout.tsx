import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/contexts/AuthContext";
import { LocaleProvider } from "@/contexts/locale-context";
import { messages } from "@/messages";
import { defaultLocale } from "@/lib/i18n/types";

const siteMeta = messages[defaultLocale].common;

export const metadata: Metadata = {
  title: siteMeta.siteTitle,
  description: siteMeta.siteDescription,
  icons: {
    icon: '/favicon.png',
    apple: '/favicon.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body>
        <LocaleProvider>
          <AuthProvider>
            {children}
          </AuthProvider>
        </LocaleProvider>
        <Toaster position="top-right" />
      </body>
    </html>
  );
}

