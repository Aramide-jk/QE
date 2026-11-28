import { LoadingState } from "@/components/ui/async-states";
export default function Loading() {
  return (
    <main className="grid min-h-dvh place-items-center bg-surface-welcome">
      <LoadingState label="Preparing QuickErrand" />
    </main>
  );
}
