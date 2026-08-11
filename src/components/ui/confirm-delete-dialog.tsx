"use client";

import { useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogFooter,
  DialogHeader,
} from "@/components/ui/dialog";

type DeleteResult = { error?: string; success?: string };

export function ConfirmDeleteDialog({
  open,
  onOpenChange,
  title,
  description,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  onConfirm: () => Promise<DeleteResult>;
}) {
  const [pending, startTransition] = useTransition();

  function handleConfirm() {
    startTransition(async () => {
      const result = await onConfirm();
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success(result.success ?? "Berhasil dihapus.");
      onOpenChange(false);
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange} className="sm:max-w-sm">
      <DialogHeader title={title} description={description} />
      <DialogBody>
        <p className="text-sm text-foreground-secondary">
          Tindakan ini tidak dapat dibatalkan.
        </p>
      </DialogBody>
      <DialogFooter>
        <Button
          type="button"
          variant="secondary"
          disabled={pending}
          onClick={() => onOpenChange(false)}
        >
          Batal
        </Button>
        <Button
          type="button"
          variant="dangerSolid"
          disabled={pending}
          onClick={handleConfirm}
        >
          {pending ? "Menghapus..." : "Hapus"}
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
