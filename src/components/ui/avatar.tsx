import * as React from "react";
import Image from "next/image";

import { cn } from "@/lib/utils";

type AvatarProps = {
  initials: string;
  color?: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  src?: string;
};

const sizeMap = {
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-12 text-base",
  xl: "size-14 text-lg",
} as const;

export const Avatar = React.memo(function Avatar({
  initials,
  color = "#817CE6",
  size = "md",
  className,
  src,
}: AvatarProps) {
  const [imageFailed, setImageFailed] = React.useState(false);

  React.useEffect(() => {
    setImageFailed(false);
  }, [src]);

  const showImage = Boolean(src) && !imageFailed;

  if (showImage && src) {
    return (
      <span
        className={cn(
          "relative inline-flex shrink-0 overflow-hidden rounded-full",
          sizeMap[size],
          className
        )}
      >
        <Image
          src={src}
          alt=""
          fill
          className="object-cover"
          sizes="96px"
          onError={() => setImageFailed(true)}
        />
      </span>
    );
  }

  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full font-semibold text-white",
        sizeMap[size],
        className
      )}
      style={{ backgroundColor: color }}
      aria-hidden
    >
      {initials.slice(0, 2).toUpperCase()}
    </span>
  );
});
