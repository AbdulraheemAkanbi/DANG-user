import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type AuthShellProps = {
  slider?: ReactNode;
  children: ReactNode;
  className?: string;
  hideSlider?: boolean;
};

export function AuthShell({
  slider,
  children,
  className,
  hideSlider,
}: AuthShellProps) {
  return (
    <div
      className={cn(
        "flex min-h-screen w-full bg-neutral-background",
        className
      )}
    >
      {!hideSlider && slider ? (
        <aside className="relative hidden min-h-screen w-[42%] shrink-0 overflow-hidden md:block">
          {slider}
        </aside>
      ) : null}
      <section className="relative flex min-h-screen flex-1 flex-col">
        {children}
      </section>
    </div>
  );
}
