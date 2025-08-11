import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import NavBar from "./components/NavBar";

export const metadata = {
  title: "AfroLynk - Discover & Book Events",
  description: "Your gateway to unforgettable African events, tickets, and seat reservations.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 font-sans antialiased">
        <ClerkProvider>
          <div className="min-h-screen flex flex-col">
            <NavBar />
            <main className="flex-1">{children}</main>
            <footer className="bg-gray-900 text-gray-300 py-6 text-center text-sm flex flex-col items-center gap-1">
              <div>© {new Date().getFullYear()} AfroLynk. All rights reserved.</div>
              <div>Powered by <span className="font-semibold">FroshX</span></div>
            </footer>
          </div>
        </ClerkProvider>
      </body>
    </html>
  );
}
