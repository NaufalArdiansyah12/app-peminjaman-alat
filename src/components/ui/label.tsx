"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn(
        "block text-xs font-semibold tracking-wide text-slate-700 select-none",
        className,
      )}
      {...props}
    />
  );
}

export { Label };
