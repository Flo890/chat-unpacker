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
import { useLanguage } from "@/i18n";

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
  const { t } = useLanguage();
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
      toast.success(t("sanitizedZipDownloaded"));
    } catch (error) {
      console.error("Error building sanitized Instagram ZIP:", error);
      toast.error(
        error instanceof Error
          ? t("sanitizedZipBuildError", { error: error.message })
          : t("sanitizedZipBuildErrorGeneric"),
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

      toast.success(t("sanitizedZipSubmitted"));
    } catch (error) {
      console.error("Error submitting Instagram data:", error);
      toast.error(
        error instanceof Error
          ? t("sanitizedZipSubmitError", { error: error.message })
          : t("sanitizedZipSubmitErrorGeneric"),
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
            {t(
              maskedMediaCount === 1
                ? "maskedMediaCountOne"
                : "maskedMediaCountMany",
              { count: maskedMediaCount },
            )}
          </Badge>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClearMediaMasks}
            disabled={maskedMediaCount === 0}
          >
            {t("unmaskAll")}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          {t("maskedMediaDescription")}
        </p>
      </Card>
      <Card className="space-y-4 p-6">
        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-foreground">
            {t("instagramZipExport")}
          </h3>
          <p className="text-sm text-muted-foreground">
            {t("instagramZipDescription")}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={handleDownload}
        >
          <Download className="mr-2 h-4 w-4" />
          {t("downloadSanitizedZip")}
        </Button>
        <Button
          type="button"
          className="w-full"
          onClick={() => setIsConfirmationOpen(true)}
          disabled={isSubmitting}
        >
          <Send className="mr-2 h-4 w-4" />
          {isSubmitting ? t("submitting") : t("submitSanitizedZip")}
        </Button>
      </Card>
      <AlertDialog
        open={isConfirmationOpen}
        onOpenChange={setIsConfirmationOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("confirmInstagramSubmission")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("confirmSanitizedZip")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSubmitting}>
              {t("cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={isSubmitting}
              onClick={() => void handleSubmit()}
            >
              {t("confirmSubmission")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
