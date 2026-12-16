"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { toggleTheme, watchTheme } from "@/lib/theme";

export function ThemeToggle({ label }: { label: string }) {
  useEffect(watchTheme, []);

  return (
    <Button variant="ghost" size="icon" aria-label={label} title={label} onClick={toggleTheme}>
      {/* CSS picks the icon, so the server does not need to know the theme. */}
      <MoonIcon className="dark:hidden" />
      <SunIcon className="hidden dark:block" />
    </Button>
  );
}
