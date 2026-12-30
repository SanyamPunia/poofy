"use client";

import { XIcon } from "@phosphor-icons/react";
import * as SheetPrimitive from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "motion/react";
import { type ComponentProps, createContext, useContext, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * The shadcn Sheet, on Radix Dialog. Same parts and props as shadcn's, but
 * Motion runs the enter and exit, like every other transition on the site.
 * `MotionConfig reducedMotion="user"` turns the slide into a plain fade.
 */

// The content needs the open state to keep itself mounted through its exit.
const OpenContext = createContext(false);

function Sheet({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  ...props
}: ComponentProps<typeof SheetPrimitive.Root>) {
  const [uncontrolled, setUncontrolled] = useState(defaultOpen);
  const open = openProp ?? uncontrolled;
  return (
    <OpenContext.Provider value={open}>
      <SheetPrimitive.Root
        open={open}
        onOpenChange={(next) => {
          setUncontrolled(next);
          onOpenChange?.(next);
        }}
        {...props}
      />
    </OpenContext.Provider>
  );
}

function SheetTrigger(props: ComponentProps<typeof SheetPrimitive.Trigger>) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />;
}

function SheetClose(props: ComponentProps<typeof SheetPrimitive.Close>) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />;
}

type Side = "top" | "right" | "bottom" | "left";

const POSITION: Record<Side, string> = {
  right: "inset-y-0 right-0 h-full w-3/4 border-l sm:max-w-sm",
  left: "inset-y-0 left-0 h-full w-3/4 border-r sm:max-w-sm",
  top: "inset-x-0 top-0 h-auto border-b",
  bottom: "inset-x-0 bottom-0 h-auto border-t",
};

// Transform strings, so the slide can run off the main thread.
const HIDDEN: Record<Side, string> = {
  right: "translateX(100%)",
  left: "translateX(-100%)",
  top: "translateY(-100%)",
  bottom: "translateY(100%)",
};
const SHOWN: Record<Side, string> = {
  right: "translateX(0%)",
  left: "translateX(0%)",
  top: "translateY(0%)",
  bottom: "translateY(0%)",
};

const ENTER = { duration: 0.28, ease: [0.22, 1, 0.36, 1] } as const;
const EXIT = { duration: 0.18, ease: [0.4, 0, 1, 1] } as const;

interface SheetContentProps extends ComponentProps<typeof SheetPrimitive.Content> {
  side?: Side;
  showCloseButton?: boolean;
  closeLabel?: string;
}

function SheetContent({
  className,
  children,
  side = "right",
  showCloseButton = true,
  closeLabel = "Close",
  ...props
}: SheetContentProps) {
  const open = useContext(OpenContext);
  return (
    <AnimatePresence>
      {open && (
        <SheetPrimitive.Portal forceMount>
          <SheetPrimitive.Overlay forceMount asChild>
            <motion.div
              data-slot="sheet-overlay"
              className="fixed inset-0 z-50 bg-black/30"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: ENTER }}
              exit={{ opacity: 0, transition: EXIT }}
            />
          </SheetPrimitive.Overlay>
          <SheetPrimitive.Content forceMount asChild {...props}>
            <motion.div
              data-slot="sheet-content"
              className={cn(
                "fixed z-50 flex flex-col gap-4 border-stroke bg-bg text-ink shadow-soft outline-none",
                POSITION[side],
                className,
              )}
              initial={{ transform: HIDDEN[side] }}
              animate={{ transform: SHOWN[side], transition: ENTER }}
              exit={{ transform: HIDDEN[side], transition: EXIT }}
            >
              {children}
              {showCloseButton && (
                <SheetPrimitive.Close
                  data-cuelume-tap="select"
                  className="focus-ring absolute top-4 right-4 grid size-8 cursor-pointer place-items-center rounded-full text-ink-secondary transition-colors duration-150 hover:bg-surface hover:text-ink"
                >
                  <XIcon weight="bold" className="size-4" aria-hidden="true" />
                  <span className="sr-only">{closeLabel}</span>
                </SheetPrimitive.Close>
              )}
            </motion.div>
          </SheetPrimitive.Content>
        </SheetPrimitive.Portal>
      )}
    </AnimatePresence>
  );
}

function SheetHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("flex flex-col gap-1.5 p-4", className)}
      {...props}
    />
  );
}

function SheetFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("mt-auto flex flex-col gap-2 p-4", className)}
      {...props}
    />
  );
}

function SheetTitle({
  className,
  ...props
}: ComponentProps<typeof SheetPrimitive.Title>) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn("font-display font-semibold text-ink", className)}
      {...props}
    />
  );
}

function SheetDescription({
  className,
  ...props
}: ComponentProps<typeof SheetPrimitive.Description>) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-small text-ink-secondary", className)}
      {...props}
    />
  );
}

export {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
};
