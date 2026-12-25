import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { InstagramPreviewMedia } from "@/helpers/instagramExportHelpers";
import { useLanguage } from "@/i18n";

type Rectangle = { x: number; y: number; width: number; height: number };
type EditRectangle = Rectangle & { mode: "black" | "pixel" };
type Point = { x: number; y: number };

interface Props {
  media: InstagramPreviewMedia;
  source: Blob;
  onSave: (blob: Blob) => void;
  onCancel: () => void;
}

export const InstagramImageEditor = ({
  media,
  source,
  onSave,
  onCancel,
}: Props) => {
  const { t } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const startRef = useRef<Point | null>(null);
  const [rectangles, setRectangles] = useState<EditRectangle[]>([]);
  const [draft, setDraft] = useState<Rectangle | null>(null);
  const [mode, setMode] = useState<"black" | "pixel">("black");
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const url = URL.createObjectURL(source);
    const image = new window.Image();
    image.onload = () => {
      if (!active) return;
      if (
        !image.naturalWidth ||
        !image.naturalHeight ||
        image.naturalWidth * image.naturalHeight > 40_000_000 ||
        image.naturalWidth > 8192 ||
        image.naturalHeight > 8192
      ) {
        setError(t("editorImageTooLarge"));
        return;
      }
      imageRef.current = image;
      setReady(true);
    };
    image.onerror = () => {
      if (active) setError(t("editorLoadError"));
    };
    image.src = url;
    return () => {
      active = false;
      URL.revokeObjectURL(url);
    };
  }, [source, t]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const image = imageRef.current;
    if (!canvas || !image || !ready) return;
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext("2d");
    if (!context) {
      setError(t("editorCanvasError"));
      return;
    }
    context.drawImage(image, 0, 0);
    for (const rect of rectangles) {
      if (rect.mode === "black") {
        context.fillStyle = "#000";
        context.fillRect(rect.x, rect.y, rect.width, rect.height);
      } else {
        const small = document.createElement("canvas");
        small.width = Math.max(1, Math.floor(rect.width / 24));
        small.height = Math.max(1, Math.floor(rect.height / 24));
        const smallContext = small.getContext("2d");
        if (!smallContext) {
          setError(t("editorCanvasError"));
          return;
        }
        smallContext.drawImage(
          canvas,
          rect.x,
          rect.y,
          rect.width,
          rect.height,
          0,
          0,
          small.width,
          small.height,
        );
        context.imageSmoothingEnabled = false;
        context.drawImage(
          small,
          0,
          0,
          small.width,
          small.height,
          rect.x,
          rect.y,
          rect.width,
          rect.height,
        );
      }
    }
    if (draft) {
      context.strokeStyle = "#f00";
      context.lineWidth = Math.max(2, canvas.width / 300);
      context.strokeRect(draft.x, draft.y, draft.width, draft.height);
    }
  }, [ready, rectangles, draft, t]);

  const point = (event: React.PointerEvent<HTMLCanvasElement>): Point => {
    const canvas = event.currentTarget;
    const bounds = canvas.getBoundingClientRect();
    return {
      x: Math.max(
        0,
        Math.min(
          canvas.width,
          ((event.clientX - bounds.left) * canvas.width) / bounds.width,
        ),
      ),
      y: Math.max(
        0,
        Math.min(
          canvas.height,
          ((event.clientY - bounds.top) * canvas.height) / bounds.height,
        ),
      ),
    };
  };
  const rectangle = (start: Point, end: Point): Rectangle => ({
    x: Math.floor(Math.min(start.x, end.x)),
    y: Math.floor(Math.min(start.y, end.y)),
    width: Math.ceil(Math.abs(start.x - end.x)),
    height: Math.ceil(Math.abs(start.y - end.y)),
  });

  const save = () => {
    const canvas = canvasRef.current;
    if (!canvas || !rectangles.length || draft || error) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(media.mimeType)) {
      setError(t("editorUnsupportedFormat"));
      return;
    }
    canvas.toBlob(
      (blob) => {
        if (!blob || blob.type !== media.mimeType || !blob.size) {
          setError(t("editorSaveError"));
          return;
        }
        onSave(blob);
      },
      media.mimeType,
      0.95,
    );
  };

  return (
    <div className="space-y-3">
      <p className="text-sm">{t("editorInstructions")}</p>
      <p className="text-sm text-muted-foreground">
        {t("editorPrivacyWarning")}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant={mode === "black" ? "default" : "outline"}
          onClick={() => setMode("black")}
        >
          {t("editorBlack")}
        </Button>
        <Button
          type="button"
          variant={mode === "pixel" ? "default" : "outline"}
          onClick={() => setMode("pixel")}
        >
          {t("editorPixel")}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={!rectangles.length}
          onClick={() => setRectangles((previous) => previous.slice(0, -1))}
        >
          {t("editorUndo")}
        </Button>
      </div>
      {!ready && !error && <p>{t("loadingMedia")}</p>}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <canvas
        ref={canvasRef}
        aria-label={t("editorCanvasLabel")}
        className="mx-auto max-h-[45vh] max-w-full touch-none object-contain"
        onPointerDown={(event) => {
          if (!ready || error) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          startRef.current = point(event);
        }}
        onPointerMove={(event) => {
          if (startRef.current)
            setDraft(rectangle(startRef.current, point(event)));
        }}
        onPointerUp={(event) => {
          if (!startRef.current) return;
          const next = rectangle(startRef.current, point(event));
          startRef.current = null;
          setDraft(null);
          if (next.width >= 4 && next.height >= 4)
            setRectangles((previous) => [...previous, { ...next, mode }]);
        }}
        onPointerCancel={() => {
          startRef.current = null;
          setDraft(null);
        }}
      />
      <div className="flex gap-2">
        <Button
          type="button"
          onClick={save}
          disabled={
            !ready || !rectangles.length || Boolean(error) || Boolean(draft)
          }
        >
          {t("editorSave")}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          {t("cancel")}
        </Button>
      </div>
    </div>
  );
};
