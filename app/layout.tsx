import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { AuthProvider } from "@/lib/auth/auth-context";
import { IconProvider } from "@/components/icon-provider";
import "./globals.css";

// DESIGN-zapier.md pairs a proprietary display face with Inter. Its own
// "Font Substitutes" note says to use Inter at weight 500 for the display
// role, so Inter carries the whole ladder here.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ERP",
  description: "ERP admin dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <IconProvider>
          <AuthProvider>{children}</AuthProvider>
          {/* DESIGN-zapier.md `ex-toast`: canvas surface, 12px radius. Sonner's
              `richColors` is deliberately off - it paints success/error toasts
              green/red, which would break the spec's "don't introduce a second
              chromatic accent" rule. The icon carries success vs error instead. */}
          {/* Bottom-right, not top-right: every page puts its primary action
              (Add.../Confirm order/Receive) in the top-right of the header, and
              a stack of toasts there covers those buttons and swallows the
              clicks - caught by a browser test where a real "Receive" click
              could not land. */}
          <Toaster
            position="bottom-right"
            closeButton
            toastOptions={{
              classNames: {
                toast:
                  "!bg-canvas !border-mute !text-ink !rounded-md !font-sans !text-sm",
                description: "!text-body",
                actionButton: "!bg-primary !text-on-primary",
                cancelButton: "!bg-canvas-soft !text-ink",
                closeButton: "!bg-canvas !border-mute !text-body",
                success: "!text-ink",
                error: "!text-danger",
              },
            }}
          />
        </IconProvider>
      </body>
    </html>
  );
}
