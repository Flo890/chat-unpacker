import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { InstagramPreviewBundle } from "@/helpers/instagramExportHelpers";
import { Download, Send } from "lucide-react";
import { toast } from "sonner";

interface InstagramExportControlsProps {
  bundle: InstagramPreviewBundle;
  mediaMasks: Record<string, string>;
  applyMasking: (text: string) => string;
  onClearMediaMasks: () => void;
}

export const InstagramExportControls = ({
  bundle,
  mediaMasks,
  applyMasking,
  onClearMediaMasks,
}: InstagramExportControlsProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);
  const maskedMediaCount = Object.values(mediaMasks).filter((reason) =>
    reason.trim(),
  ).length;

  const handleDownload = async () => {
    try {
      const blob = await bundle.buildSanitizedArchive(mediaMasks, applyMasking);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `instagram-export-masked-${new Date().toISOString().slice(0, 10)}.zip`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
      toast.success("Sanitized Instagram ZIP downloaded");
    } catch (error) {
      console.error("Error building sanitized Instagram ZIP:", error);
      toast.error(
        error instanceof Error
          ? `Could not build sanitized ZIP: ${error.message}`
          : "Could not build sanitized ZIP.",
      );
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const archive = await bundle.buildSanitizedArchive(
        mediaMasks,
        applyMasking,
      );
      const formData = new FormData();
      formData.append("source", "instagram");
      const idOne = new URL(window.location.href).searchParams.get("id_one");
      if (idOne) {
        formData.append("id_one", idOne);
      }
      formData.append("timestamp", new Date().toISOString());
      formData.append(
        "file",
        archive,
        `instagram-export-masked-${new Date().toISOString().slice(0, 10)}.zip`,
      );

      const response = await fetch("/submit", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Server responded with ${response.status}`);
      }

      toast.success("Sanitized Instagram ZIP submitted successfully");
    } catch (error) {
      console.error("Error submitting Instagram data:", error);
      toast.error(
        error instanceof Error
          ? `Failed to submit Instagram ZIP: ${error.message}`
          : "Failed to submit Instagram ZIP.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card className="space-y-2 p-3">
        <div className="flex items-center justify-between gap-3">
          <Badge
            variant={maskedMediaCount > 0 ? "destructive" : "secondary"}
            aria-live="polite"
          >
            {maskedMediaCount}{" "}
            {maskedMediaCount === 1
              ? "media item masked"
              : "media items masked"}
          </Badge>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClearMediaMasks}
            disabled={maskedMediaCount === 0}
          >
            Unmask all
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Masked media will not be included in the submitted ZIP.
        </p>
      </Card>
      <Card className="space-y-4 p-6">
        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-foreground">
            Instagram ZIP export
          </h3>
          <p className="text-sm text-muted-foreground">
            Preserves the included ZIP structure. Unmasked files remain intact;
            masked media files are removed and their references are replaced
            with reason placeholders.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={handleDownload}
        >
          <Download className="mr-2 h-4 w-4" />
          Download sanitized ZIP
        </Button>
        <Button
          type="button"
          className="w-full"
          onClick={() => setIsConfirmationOpen(true)}
          disabled={isSubmitting}
        >
          <Send className="mr-2 h-4 w-4" />
          {isSubmitting ? "Submitting..." : "Submit sanitized ZIP"}
        </Button>
      </Card>
      <AlertDialog
        open={isConfirmationOpen}
        onOpenChange={setIsConfirmationOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Confirm Instagram data submission
            </AlertDialogTitle>
            <AlertDialogDescription>
              Submit the sanitized Instagram ZIP? Masked media files will not be
              shared; their references will be replaced with placeholders.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSubmitting}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={isSubmitting}
              onClick={() => void handleSubmit()}
            >
              Confirm submission
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
