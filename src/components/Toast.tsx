"use client";

import { CheckCircle } from "lucide-react";

interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  return (
    <div
      className={`fixed bottom-5 right-5 z-50 transition-all duration-300 px-4 py-2.5 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-xs font-medium shadow-xl flex items-center gap-2 pointer-events-none ${
        message ? "translate-y-0 opacity-100" : "translate-y-20 opacity-0"
      }`}
    >
      <CheckCircle className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
      <span>{message || ""}</span>
    </div>
  );
}
