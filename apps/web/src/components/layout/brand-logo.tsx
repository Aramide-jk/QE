import Image from "next/image";
import { cn } from "@/lib/cn";
export function BrandLogo({ className }: { className?: string }) {
  return (
    <Image
      src="/brand/quickerrand-logo.png"
      alt="QuickErrand"
      width={420}
      height={140}
      className={cn("h-10 w-auto shrink-0 object-contain", className)}
      priority
    />
  );
}
