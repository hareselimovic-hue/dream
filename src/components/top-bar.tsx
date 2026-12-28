import type { ReactNode } from "react";
import { LanguageSwitch } from "./language-switch";
import { Wordmark } from "./wordmark";

/** Name on the left, language on the right, room for one more thing between. */
export function TopBar({ children, className = "" }: { children?: ReactNode; className?: string }) {
  return (
    <div className={`flex items-center justify-between gap-3 py-2 ${className}`}>
      <Wordmark />
      <div className="-mr-2 flex items-center">
        {children}
        <LanguageSwitch />
      </div>
    </div>
  );
}
