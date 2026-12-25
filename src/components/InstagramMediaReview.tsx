import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type {
  InstagramPreviewBundle,
  InstagramPreviewRecord,
} from "@/helpers/instagramExportHelpers";
import {
  isRecordReviewComplete,
  type InstagramRecordReview,
  type ReviewAnswer,
} from "@/helpers/instagramReview";
import { InstagramImageEditor } from "@/components/InstagramImageEditor";
import { useLanguage } from "@/i18n";

interface Props {
  bundle: InstagramPreviewBundle;
  record: InstagramPreviewRecord;
  review?: InstagramRecordReview;
  masks: Record<string, string>;
  edits: Record<string, Blob>;
  onReview: (review: InstagramRecordReview) => void;
  onEdit: (path: string, blob: Blob) => void;
  onMask: (path: string, reason: string) => void;
  onUnmask: (path: string) => void;
  applyMasking: (text: string) => string;
  onAddMaskedWord: (word: string) => void;
}

const emptyReview: InstagramRecordReview = { textConfirmed: false, images: {} };

export const InstagramMediaReview = ({
  bundle,
  record,
  review = emptyReview,
  masks,
  edits,
  onReview,
  onEdit,
  onMask,
  onUnmask,
  applyMasking,
  onAddMaskedWord,
}: Props) => {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [source, setSource] = useState<Blob | null>(null);
  const [url, setUrl] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [reason, setReason] = useState("");
  const [word, setWord] = useState("");
  const media = record.media ?? [];
  const current = media[index];
  const masked = current ? Boolean(masks[current.path]?.trim()) : false;
  const edited = current ? edits[current.path] : undefined;
  const hasImages = media.some((item) => item.type === "image");
  const complete = isRecordReviewComplete(record, review, masks, edits);

  useEffect(() => {
    let active = true;
    let objectUrl = "";
    setSource(null);
    setUrl("");
    setLoaded(false);
    setError("");
    setEditing(false);
    setReason("");
    if (!open || !current || masked) {
      setLoading(false);
      return () => {
        active = false;
      };
    }
    setLoading(true);
    const load = async () => {
      try {
        const blob = edited ?? (await bundle.loadMedia(current.path));
        if (!blob) throw new Error(t("mediaLoadErrorMissing"));
        if (!active) return;
        const typedBlob = new Blob([blob], { type: current.mimeType });
        objectUrl = URL.createObjectURL(typedBlob);
        setSource(typedBlob);
        setUrl(objectUrl);
      } catch (caught) {
        if (active)
          setError(
            caught instanceof Error ? caught.message : t("mediaLoadError"),
          );
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [open, current, masked, edited, bundle, t]);

  const setAnswer = (answer: ReviewAnswer) => {
    onReview({ ...review, answer, textConfirmed: false });
  };
  const setImageAnswer = (answer: ReviewAnswer) => {
    if (current)
      onReview({
        ...review,
        images: { ...review.images, [current.path]: answer },
      });
  };
  const answerOptions = (
    name: string,
    value: ReviewAnswer | undefined,
    onChange: (value: ReviewAnswer) => void,
    disabled = false,
  ) => (
    <div className="flex gap-5">
      {(["yes", "no"] as const).map((option) => (
        <label key={option} className="flex items-center gap-2">
          <input
            type="radio"
            name={name}
            value={option}
            checked={value === option}
            disabled={disabled}
            onChange={() => onChange(option)}
          />
          {t(option === "yes" ? "reviewYes" : "reviewNo")}
        </label>
      ))}
    </div>
  );

  return (
    <>
      <Button type="button" variant="outline" onClick={() => setOpen(true)}>
        {t("reviewOpenMedia", { count: media.length })}
      </Button>
      {hasImages && (
        <span className="ml-2 text-sm" role="status">
          {t(complete ? "reviewComplete" : "reviewIncomplete")}
        </span>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {applyMasking(record.heading || t("reviewTitle"))}
            </DialogTitle>
            <DialogDescription>{t("reviewDescription")}</DialogDescription>
          </DialogHeader>
          {record.lines.length > 0 && (
            <div className="max-h-32 overflow-auto rounded border p-3 text-sm">
              {record.lines.map((line, lineIndex) => (
                <p key={lineIndex}>{applyMasking(line)}</p>
              ))}
            </div>
          )}
          {record.rawJson && (
            <details className="rounded border p-3 text-sm">
              <summary className="cursor-pointer font-medium">
                {t("reviewRawData")}
              </summary>
              <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap break-all">
                {applyMasking(record.rawJson)}
              </pre>
            </details>
          )}
          {hasImages && (
            <fieldset className="space-y-2 rounded border p-3">
              <legend className="font-semibold">
                {t("reviewPostQuestion")}
              </legend>
              {answerOptions("post-answer", review.answer, setAnswer)}
              {review.answer === "yes" && (
                <>
                  <p className="text-sm">{t("reviewTextInstructions")}</p>
                  <div className="flex gap-2">
                    <label className="sr-only" htmlFor="review-masked-word">
                      {t("enterWordToMask")}
                    </label>
                    <input
                      id="review-masked-word"
                      className="min-w-0 flex-1 rounded border bg-background px-3 py-2 text-sm"
                      value={word}
                      onChange={(event) => setWord(event.target.value)}
                      placeholder={t("enterWordToMask")}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      disabled={!word.trim()}
                      onClick={() => {
                        onAddMaskedWord(word.trim());
                        setWord("");
                      }}
                    >
                      {t("reviewAddWord")}
                    </Button>
                  </div>
                  <label className="flex gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={review.textConfirmed}
                      onChange={(event) =>
                        onReview({
                          ...review,
                          textConfirmed: event.target.checked,
                        })
                      }
                    />
                    {t("reviewTextConfirmed")}
                  </label>
                </>
              )}
            </fieldset>
          )}
          {current && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={index === 0 || editing}
                  onClick={() => setIndex(index - 1)}
                >
                  {t("reviewPrevious")}
                </Button>
                <span>
                  {t("reviewPosition", {
                    current: index + 1,
                    total: media.length,
                  })}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  disabled={index === media.length - 1 || editing}
                  onClick={() => setIndex(index + 1)}
                >
                  {t("reviewNext")}
                </Button>
              </div>
              {current.caption && (
                <p className="break-words text-sm">
                  {applyMasking(current.caption)}
                </p>
              )}
              {masked ? (
                <p className="rounded border p-4">
                  {t("reviewExcluded", { reason: masks[current.path] })}
                </p>
              ) : editing && source ? (
                <InstagramImageEditor
                  key={current.path}
                  media={current}
                  source={source}
                  onSave={(blob) => {
                    onEdit(current.path, blob);
                    setEditing(false);
                  }}
                  onCancel={() => setEditing(false)}
                />
              ) : (
                <div className="rounded bg-black/5 p-2">
                  {loading && <p>{t("loadingMedia")}</p>}
                  {error && (
                    <p role="alert" className="text-destructive">
                      {error}
                    </p>
                  )}
                  {url && current.type === "image" && (
                    <img
                      src={url}
                      alt={t("mediaAlt")}
                      className="mx-auto max-h-[45vh] max-w-full object-contain"
                      onLoad={() => setLoaded(true)}
                      onError={() => setError(t("mediaLoadError"))}
                    />
                  )}
                  {url && current.type === "video" && (
                    <video
                      src={url}
                      controls
                      preload="metadata"
                      className="mx-auto max-h-[45vh] max-w-full"
                      onError={() => setError(t("mediaLoadError"))}
                    >
                      {t("browserCannotPlayVideo")}
                    </video>
                  )}
                </div>
              )}
              {!editing && current.type === "image" && !masked && (
                <fieldset className="space-y-2 rounded border p-3">
                  <legend className="font-semibold">
                    {t("reviewImageQuestion")}
                  </legend>
                  {answerOptions(
                    "image-answer",
                    review.images[current.path],
                    setImageAnswer,
                    !loaded || Boolean(error),
                  )}
                  {review.images[current.path] === "yes" && !edited && (
                    <p className="text-sm text-destructive">
                      {t("reviewImageNeedsEdit")}
                    </p>
                  )}
                  {edited && (
                    <p className="text-sm">{t("reviewImageEdited")}</p>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    disabled={!loaded || Boolean(error)}
                    onClick={() => setEditing(true)}
                  >
                    {t("reviewEditImage")}
                  </Button>
                </fieldset>
              )}
              {!editing &&
                (masked ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => onUnmask(current.path)}
                  >
                    {t("unmaskMedia")}
                  </Button>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    <label className="sr-only" htmlFor="review-mask-reason">
                      {t("maskReasonTitle")}
                    </label>
                    <input
                      id="review-mask-reason"
                      className="min-w-0 flex-1 rounded border bg-background px-3 py-2 text-sm"
                      value={reason}
                      onChange={(event) => setReason(event.target.value)}
                      placeholder={t("enterMaskReason")}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      disabled={!reason.trim()}
                      onClick={() => onMask(current.path, reason.trim())}
                    >
                      {t("reviewExcludeMedia")}
                    </Button>
                  </div>
                ))}
              {current.type === "video" && (
                <p className="text-sm text-muted-foreground">
                  {t("reviewVideoNote")}
                </p>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};
