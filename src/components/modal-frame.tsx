"use client";

import { Dialog } from "@base-ui/react/dialog";
import type { ReactNode } from "react";

type ModalFrameProps = {
  children: ReactNode;
  className: string;
  label: string;
  onClose: () => void;
  closeDisabled?: boolean;
  closeOnBackdrop?: boolean;
};

// The popup owns focus and keyboard dismissal while the existing surface
// supplies the visual styling for each dialog.
export function ModalFrame({
  children,
  className,
  label,
  onClose,
  closeDisabled = false,
  closeOnBackdrop = true,
}: ModalFrameProps) {
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open && !closeDisabled) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Popup
          aria-label={label}
          className={className}
          onMouseDown={(event) => {
            if (closeOnBackdrop && !closeDisabled && event.target === event.currentTarget) {
              onClose();
            }
          }}
        >
          {children}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
