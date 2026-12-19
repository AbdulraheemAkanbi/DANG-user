import * as React from "react";
import Link from "next/link";

import { cn } from "@/lib/utils";

type Crumb = { label: string; href?: string };

export function HelpBreadcrumbs({
  items,
  className,
}: {
  items: Crumb[];
  className?: string;
}) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={cn("text-xs text-neutral-secondary", className)}
    >
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, i) => (
          <li key={item.label} className="flex items-center gap-1.5">
            {i > 0 ? <span aria-hidden>›</span> : null}
            {item.href ? (
              <Link
                href={item.href}
                className="hover:text-neutral-dark hover:underline"
              >
                {item.label}
              </Link>
            ) : (
              <span className="text-neutral-dark">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}