import Image from "next/image";
import { cn } from "@/lib/cn";
export function BrandLogo({ className }: { className?: string }) {
  return (
    <Image
      src="/brand/quickerrand-logo2.png"
      alt="QuickErrand"
      width={666}
      height={375}
      className={cn("h-10 w-auto shrink-0 object-contain", className)}
      priority
    />
  );
}
