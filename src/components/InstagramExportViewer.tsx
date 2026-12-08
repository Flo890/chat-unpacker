import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { FileText, FolderOpen, Image, Video } from "lucide-react";
import type {
  InstagramPreviewBundle,
  InstagramPreviewMedia,
} from "@/helpers/instagramExportHelpers";

interface InstagramExportViewerProps {
  bundle: InstagramPreviewBundle;
  applyMasking: (text: string) => string;
  mediaMasks: Record<string, string>;
  onMaskMedia: (path: string, reason: string) => void;
  onUnmaskMedia: (path: string) => void;
}

const maskReasonOptions = [
  "Contains a person's face",
  "Contains personal information",
  "Sensitive content",
];

const categoryLabels: Record<string, string> = {
  logged_information: "Logged information",
  personal_information: "Personal information",
  security_and_login_information: "Security and login information",
  your_instagram_activity: "Your Instagram activity",
};

const excludedLabels = [
  "Ads information",
  "Apps and websites off Instagram",
  "Connections",
  "Preferences",
  "Other past Instagram insights, such as reach and interactions",
  "Other files in your Instagram activity media folder, including reposts, reels, stories, and profile photos",
  "Other security and login information",
];

const formatFileName = (path: string) =>
  path
    .split("/")
    .pop()
    ?.replace(/\.(html|json)$/i, "")
    .replace(/[_-]/g, " ") ?? path;

export const InstagramExportViewer = ({
  bundle,
  applyMasking,
  mediaMasks,
  onMaskMedia,
  onUnmaskMedia,
}: InstagramExportViewerProps) => {
  const [activeMedia, setActiveMedia] = useState<{
    key: string;
    url: string;
    type: InstagramPreviewMedia["type"];
  } | null>(null);
  const [loadingMediaKey, setLoadingMediaKey] = useState<string | null>(null);
  const [mediaError, setMediaError] = useState<{
    recordKey: string;
    message: string;
  } | null>(null);
  const [maskDialogMedia, setMaskDialogMedia] = useState<{
    key: string;
    media: InstagramPreviewMedia;
  } | null>(null);
  const [selectedMaskReason, setSelectedMaskReason] = useState(
    maskReasonOptions[0],
  );
  const [customMaskReason, setCustomMaskReason] = useState("");
  const mediaRequestId = useRef(0);
  const payload = bundle.pages;

  useEffect(
    () => () => {
      mediaRequestId.current += 1;
    },
    [],
  );

  useEffect(() => {
    const url = activeMedia?.url;
    return () => {
      if (url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [activeMedia]);

  const toggleMedia = async (
    key: string,
    recordKey: string,
    media: InstagramPreviewMedia,
  ) => {
    if (activeMedia?.key === key || loadingMediaKey === key) {
      mediaRequestId.current += 1;
      setActiveMedia(null);
      setLoadingMediaKey(null);
      setMediaError(null);
      return;
    }

    const requestId = mediaRequestId.current + 1;
    mediaRequestId.current = requestId;
    setActiveMedia(null);
    setLoadingMediaKey(key);
    setMediaError(null);

    try {
      const blob = await bundle.loadMedia(media.path);
      if (mediaRequestId.current !== requestId) {
        return;
      }
      if (!blob) {
        throw new Error("The media file could not be found in the ZIP.");
      }

      const typedBlob = new Blob([blob], { type: media.mimeType });
      setActiveMedia({
        key,
        url: URL.createObjectURL(typedBlob),
        type: media.type,
      });
    } catch (error) {
      if (mediaRequestId.current === requestId) {
        setMediaError({
          recordKey,
          message:
            error instanceof Error
              ? error.message
              : "The media file could not be loaded.",
        });
      }
    } finally {
      if (mediaRequestId.current === requestId) {
        setLoadingMediaKey(null);
      }
    }
  };

  const openMaskDialog = (key: string, media: InstagramPreviewMedia) => {
    const existingReason = mediaMasks[media.path];
    if (existingReason && maskReasonOptions.includes(existingReason)) {
      setSelectedMaskReason(existingReason);
      setCustomMaskReason("");
    } else if (existingReason) {
      setSelectedMaskReason("custom");
      setCustomMaskReason(existingReason);
    } else {
      setSelectedMaskReason(maskReasonOptions[0]);
      setCustomMaskReason("");
    }
    setMaskDialogMedia({ key, media });
  };

  const saveMediaMask = () => {
    if (!maskDialogMedia) {
      return;
    }

    const reason =
      selectedMaskReason === "custom"
        ? customMaskReason.trim()
        : selectedMaskReason;
    if (!reason) {
      return;
    }

    if (
      activeMedia?.key === maskDialogMedia.key ||
      loadingMediaKey === maskDialogMedia.key
    ) {
      mediaRequestId.current += 1;
      setActiveMedia(null);
      setLoadingMediaKey(null);
    }

    onMaskMedia(maskDialogMedia.media.path, reason);
    setMaskDialogMedia(null);
  };

  const dialogReason =
    selectedMaskReason === "custom"
      ? customMaskReason.trim()
      : selectedMaskReason;

  const pagesByCategory = Object.entries(payload).reduce<
    Record<string, Array<[string, (typeof payload)[string]]>>
  >((groups, entry) => {
    const [path] = entry;
    const category = path.split("/")[0] || "other";
    (groups[category] ??= []).push(entry);
    return groups;
  }, {});

  return (
    <div className="space-y-6">
      <Card className="space-y-3 p-5">
        <h3 className="font-semibold text-foreground">
          Not included in this preview
        </h3>
        <p className="text-sm text-muted-foreground">
          Only the selected JSON files and the media folder are retained. The
          other listed export data is excluded from the preview and sanitized
          ZIP.
        </p>
        <ul className="grid gap-1 text-sm text-muted-foreground sm:grid-cols-2">
          {excludedLabels.map((label) => (
            <li key={label} className="flex gap-2">
              <span aria-hidden="true">•</span>
              <span>{label}</span>
            </li>
          ))}
        </ul>
      </Card>

      {Object.entries(pagesByCategory).map(([category, pages]) => (
        <section key={category} className="space-y-3">
          <div className="flex items-center gap-2">
            <FolderOpen className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold text-foreground">
              {categoryLabels[category] ??
                category
                  .replace(/[_-]/g, " ")
                  .replace(/\b\w/g, (letter) => letter.toUpperCase())}
            </h3>
            <span className="text-sm text-muted-foreground">
              {pages.length} {pages.length === 1 ? "page" : "pages"}
            </span>
          </div>

          <div className="space-y-3">
            {pages.map(([path, page]) => (
              <details
                key={path}
                className="group rounded-lg border border-border bg-card"
              >
                <summary className="flex cursor-pointer list-none items-center gap-3 p-4">
                  <FileText className="h-4 w-4 shrink-0 text-primary" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-foreground">
                      {applyMasking(page.title)}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {applyMasking(formatFileName(path))}
                    </span>
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {page.records.length}{" "}
                    {page.records.length === 1 ? "section" : "sections"}
                  </span>
                </summary>

                <div className="max-h-[32rem] space-y-3 overflow-auto border-t border-border bg-muted/20 p-4">
                  {page.records.length > 0 ? (
                    page.records.map((record, index) => {
                      const recordKey = `${path}-${index}`;
                      const activeRecordMedia = record.media?.find(
                        (media) =>
                          activeMedia?.key === `${recordKey}-${media.path}`,
                      );
                      return (
                        <article
                          key={recordKey}
                          className="rounded-md border border-border bg-background p-4"
                        >
                          {record.heading && (
                            <h4 className="mb-2 font-semibold text-foreground">
                              {applyMasking(record.heading)}
                            </h4>
                          )}
                          <div className="space-y-2">
                            {record.lines.map((line, lineIndex) => (
                              <p
                                key={`${recordKey}-${lineIndex}`}
                                className="break-words text-sm leading-relaxed text-foreground"
                              >
                                {applyMasking(line)}
                              </p>
                            ))}
                          </div>
                          {record.media && record.media.length > 0 && (
                            <div className="mt-4 space-y-3">
                              <p className="text-xs text-muted-foreground">
                                {record.media.length} media{" "}
                                {record.media.length === 1 ? "item" : "items"}.
                                Only one can be displayed at a time.
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {record.media.map((media, mediaIndex) => {
                                  const mediaKey = `${recordKey}-${media.path}`;
                                  const maskReason = mediaMasks[media.path];
                                  const isActive =
                                    activeMedia?.key === mediaKey;
                                  const isLoading =
                                    loadingMediaKey === mediaKey;
                                  const MediaIcon =
                                    media.type === "image" ? Image : Video;

                                  return (
                                    <div
                                      key={`${media.path}-${mediaIndex}`}
                                      className="flex flex-wrap gap-2"
                                    >
                                      {!maskReason && (
                                        <Button
                                          type="button"
                                          variant="outline"
                                          size="sm"
                                          className={
                                            isActive
                                              ? "border-primary/50 bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary"
                                              : undefined
                                          }
                                          aria-expanded={isActive}
                                          aria-pressed={isActive}
                                          onClick={() =>
                                            void toggleMedia(
                                              mediaKey,
                                              recordKey,
                                              media,
                                            )
                                          }
                                          disabled={
                                            loadingMediaKey !== null &&
                                            loadingMediaKey !== mediaKey
                                          }
                                        >
                                          <MediaIcon className="mr-2 h-4 w-4" />
                                          {isLoading
                                            ? "Loading media..."
                                            : isActive
                                              ? "Hide media"
                                              : `Show ${media.type} ${mediaIndex + 1}`}
                                        </Button>
                                      )}
                                      <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="border-destructive/40 bg-destructive/10 text-destructive hover:bg-destructive/20 hover:text-destructive"
                                        onClick={() =>
                                          openMaskDialog(mediaKey, media)
                                        }
                                      >
                                        {maskReason ? "Edit reason" : "Mask"}
                                      </Button>
                                      {maskReason && (
                                        <Button
                                          type="button"
                                          variant="outline"
                                          size="sm"
                                          className="border-green-600/30 bg-green-500/10 text-green-700 hover:bg-green-500/20 hover:text-green-800 dark:text-green-400 dark:hover:text-green-300"
                                          onClick={() =>
                                            onUnmaskMedia(media.path)
                                          }
                                        >
                                          Unmask
                                        </Button>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                              {mediaError?.recordKey === recordKey &&
                                loadingMediaKey === null && (
                                  <p
                                    role="alert"
                                    className="text-sm text-destructive"
                                  >
                                    {mediaError.message}
                                  </p>
                                )}
                              {record.media.map((media) => {
                                const reason = mediaMasks[media.path];
                                if (!reason) {
                                  return null;
                                }
                                return (
                                  <div
                                    key={`masked-${media.path}`}
                                    className="rounded-md border border-dashed border-border bg-muted/40 p-4 text-sm"
                                  >
                                    <p className="font-medium text-foreground">
                                      {media.type === "image"
                                        ? "Image masked"
                                        : "Video masked"}
                                    </p>
                                    <p className="mt-1 text-muted-foreground">
                                      Reason: {reason}
                                    </p>
                                  </div>
                                );
                              })}
                              {activeRecordMedia &&
                                !mediaMasks[activeRecordMedia.path] && (
                                  <div className="rounded-md bg-black/5 p-2">
                                    {activeMedia.type === "image" ? (
                                      <img
                                        src={activeMedia.url}
                                        alt="Instagram export media"
                                        loading="lazy"
                                        className="mx-auto max-h-96 max-w-full rounded object-contain"
                                      />
                                    ) : (
                                      <video
                                        src={activeMedia.url}
                                        controls
                                        preload="none"
                                        className="mx-auto max-h-96 max-w-full"
                                      >
                                        Your browser cannot play this video.
                                      </video>
                                    )}
                                  </div>
                                )}
                            </div>
                          )}
                        </article>
                      );
                    })
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      No readable text was found in this section.
                    </p>
                  )}
                </div>
              </details>
            ))}
          </div>
        </section>
      ))}
      <Dialog
        open={maskDialogMedia !== null}
        onOpenChange={(open) => {
          if (!open) {
            setMaskDialogMedia(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Mask this {maskDialogMedia?.media.type ?? "media"}
            </DialogTitle>
            <DialogDescription>
              The original media will be omitted from the submission and
              replaced with a placeholder and this reason.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Label htmlFor="mask-reason">Reason</Label>
            <Select
              value={selectedMaskReason}
              onValueChange={setSelectedMaskReason}
            >
              <SelectTrigger id="mask-reason">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {maskReasonOptions.map((reason) => (
                  <SelectItem key={reason} value={reason}>
                    {reason}
                  </SelectItem>
                ))}
                <SelectItem value="custom">Custom reason</SelectItem>
              </SelectContent>
            </Select>
            {selectedMaskReason === "custom" && (
              <>
                <Label htmlFor="custom-mask-reason">Custom reason</Label>
                <Textarea
                  id="custom-mask-reason"
                  autoFocus
                  value={customMaskReason}
                  onChange={(event) => setCustomMaskReason(event.target.value)}
                  placeholder="Enter a reason..."
                  maxLength={500}
                />
              </>
            )}
          </div>
          <DialogFooter>
            <Button
              type="button"
              onClick={saveMediaMask}
              disabled={!dialogReason}
            >
              Apply mask
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
