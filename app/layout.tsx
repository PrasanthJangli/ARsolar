import type { Metadata } from "next"
import StoreProvider from "@/lib/StoreProvider"
import "./globals.css"

export const metadata: Metadata = {
  title: "Redux Counter",
  description: "Redux Toolkit Practice",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body>
        <StoreProvider>
          {children}
        </StoreProvider>
      </body>
    </html>
  )
}