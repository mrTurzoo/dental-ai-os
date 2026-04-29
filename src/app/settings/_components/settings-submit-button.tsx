"use client";

import { useFormStatus } from "react-dom";

export function SettingsSubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-md bg-[oklch(0.505_0.112_170)] px-4 text-sm font-semibold text-[oklch(0.985_0.006_180)] shadow-xs transition-colors duration-150 hover:bg-[oklch(0.455_0.112_170)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[oklch(0.695_0.116_175/0.42)] disabled:cursor-not-allowed disabled:opacity-70"
      disabled={pending}
      type="submit"
    >
      {pending ? "Saving settings..." : "Save clinic settings"}
    </button>
  );
}
