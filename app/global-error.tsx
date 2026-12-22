"use client";

import { useEffect } from "react";
import { reportError } from "@/lib/errors";
import "./globals.css";

// The last resort, when the shell itself fails: no translations or providers here.
export default function GlobalError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => reportError(error), [error]);
  return (
    <html lang="en">
      <body className="flex flex-col items-center justify-center gap-4 p-8 text-center">
        <title>Something went wrong · Siliconics</title>
        <h1 className="text-2xl font-bold">Something went wrong</h1>
        <p>Your cart and orders are safe. Please try again.</p>
        <button
          type="button"
          onClick={() => retry()}
          className="min-h-11 rounded-full border border-line px-5 font-semibold"
        >
          Try again
        </button>
      </body>
    </html>
  );
}
