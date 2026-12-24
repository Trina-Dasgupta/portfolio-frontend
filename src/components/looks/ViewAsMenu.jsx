"use client";

import { useState } from "react";
import { Check, ChevronDown, LayoutTemplate } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "../lib/Popover";
import { useLook } from "./LookProvider";
import { LOOKS } from "./looks";

export default function ViewAsMenu({ compact = false }) {
  const { look, setLook } = useLook();
  const [open, setOpen] = useState(false);
  const current = LOOKS.find((l) => l.id === look);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`View as: ${current.name}`}
          className={
            compact
              ? "flex h-full items-center gap-1.5 px-2 cursor-pointer hover:bg-white/15"
              : "flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-zinc-300 dark:border-zinc-600 p-1.5 text-sm cursor-pointer hover:bg-zinc-200 dark:hover:bg-zinc-800"
          }
        >
          <LayoutTemplate className={compact ? "size-3.5" : "size-5"} />
          <span className={compact ? "" : "max-[900px]:hidden"}>
            {current.name}
          </span>
          {!compact && <ChevronDown className="size-3.5 max-[900px]:hidden" />}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="p-1.5 text-zinc-800 dark:text-zinc-100">
        <div role="radiogroup" aria-label="View as">
          <p className="px-2 py-1.5 text-xs text-zinc-500 dark:text-zinc-400">
            View this portfolio as
          </p>
          {LOOKS.map(({ id, name, hint }) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={id === look}
              onClick={() => {
                setLook(id);
                setOpen(false);
                window.scrollTo(0, 0);
              }}
              className="flex w-full items-center justify-between rounded-md px-2 py-2 text-left cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <span>
                <span className="block text-sm font-medium">{name}</span>
                <span className="block text-xs text-zinc-500 dark:text-zinc-400">
                  {hint}
                </span>
              </span>
              {id === look && <Check className="size-4 text-blue-500" />}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
