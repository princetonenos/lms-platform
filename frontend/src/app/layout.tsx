import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "LMS Platform - Modern Learning Management System",
  description:
    "A production-grade, multi-tenant learning management system for schools, colleges, and training centers.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            classNames: {
              toast:
                "bg-background border border-border text-foreground shadow-lg",
              success: "border-l-4 border-l-success",
              error: "border-l-4 border-l-destructive",
              warning: "border-l-4 border-l-warning",
              info: "border-l-4 border-l-info",
            },
          }}
        />
      </body>
    </html>
  );
}
