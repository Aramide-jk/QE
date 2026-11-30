import Image from "next/image";
import { cn } from "@/lib/cn";
export function BrandLogo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative block h-10 shrink-0 overflow-hidden aspect-[3.2/1]",
        className,
      )}
    >
      <Image
        src="/brand/quickerrand-logo2.png"
        alt="QuickErrand"
        width={666}
        height={375}
        className="absolute left-1/2 top-0 h-[200%] w-auto max-w-none -translate-x-1/2 -translate-y-1/3 object-contain"
        priority
      />
    </span>
  );
}
