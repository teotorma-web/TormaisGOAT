import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

/** Centrirani sadržaj s jednakim bočnim razmakom na svim stranicama. */
export function Container({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-7xl px-5 sm:px-8", className)} {...props} />;
}
