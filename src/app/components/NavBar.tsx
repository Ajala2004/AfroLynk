"use client";

import Link from "next/link";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";

export default function NavBar() {
  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo / Brand */}
        <Link
          href="/"
          className="text-2xl font-extrabold text-orange-500 tracking-tight hover:opacity-90 transition"
        >
          AfroLynk
        </Link>

        {/* Menu */}
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="hidden md:inline text-sm font-medium text-gray-700 hover:text-orange-500 transition-colors"
          >
            Events
          </Link>
          <Link
            href="/about"
            className="hidden md:inline text-sm font-medium text-gray-700 hover:text-orange-500 transition-colors"
          >
            About
          </Link>
          <Link
            href="/contact"
            className="hidden md:inline text-sm font-medium text-gray-700 hover:text-orange-500 transition-colors"
          >
            Contact
          </Link>

          {/* Auth Buttons */}
          <SignedOut>
            <SignInButton>
              <button className="px-4 py-2 rounded-full bg-orange-500 text-white text-sm font-semibold shadow hover:bg-orange-600 transition">
                Sign In
              </button>
            </SignInButton>
          </SignedOut>

          <SignedIn>
            <UserButton afterSignOutUrl="/" />
          </SignedIn>
        </div>
      </div>
    </nav>
  );
}
