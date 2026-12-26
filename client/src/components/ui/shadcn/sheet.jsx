// Adapted from shadcn/ui's MIT-licensed Sheet, with custom glass styling.
import * as SheetPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export const Sheet = SheetPrimitive.Root;
export const SheetTrigger = SheetPrimitive.Trigger;
export const SheetClose = SheetPrimitive.Close;
export function SheetContent({ className, children, ...props }) {
  return (
    <SheetPrimitive.Portal>
      <SheetPrimitive.Overlay className="sheet-overlay" />
      <SheetPrimitive.Content
        data-slot="sheet-content"
        className={cn("sheet-content", className)}
        {...props}
      >
        {children}
        <SheetPrimitive.Close
          className="sheet-close"
          aria-label="Close navigation"
        >
          <X size={21} />
        </SheetPrimitive.Close>
      </SheetPrimitive.Content>
    </SheetPrimitive.Portal>
  );
}
export function SheetHeader({ className, ...props }) {
  return <div className={cn("sheet-header", className)} {...props} />;
}
export function SheetTitle({ className, ...props }) {
  return (
    <SheetPrimitive.Title className={cn("sheet-title", className)} {...props} />
  );
}
export function SheetDescription({ className, ...props }) {
  return (
    <SheetPrimitive.Description
      className={cn("sheet-description", className)}
      {...props}
    />
  );
}
