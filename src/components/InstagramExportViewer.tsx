import { FileText, FolderOpen } from "lucide-react";
import { Card } from "@/components/ui/card";
import { InstagramMediaReview } from "@/components/InstagramMediaReview";
import type { InstagramPreviewBundle } from "@/helpers/instagramExportHelpers";
import {
  recordReviewKey,
  type InstagramRecordReview,
  type InstagramReviews,
} from "@/helpers/instagramReview";
import { useLanguage, type TranslationKey } from "@/i18n";

interface InstagramExportViewerProps {
  bundle: InstagramPreviewBundle;
  applyMasking: (text: string) => string;
  mediaMasks: Record<string, string>;
  editedImages: Record<string, Blob>;
  reviews: InstagramReviews;
  onReview: (key: string, review: InstagramRecordReview) => void;
  onEditImage: (path: string, blob: Blob) => void;
  onMaskMedia: (path: string, reason: string) => void;
  onUnmaskMedia: (path: string) => void;
  onAddMaskedWord: (word: string) => void;
}

const categoryLabelKeys: Record<string, TranslationKey> = {
  logged_information: "loggedInformation",
  personal_information: "personalInformation",
  security_and_login_information: "securityInformation",
  your_instagram_activity: "instagramActivity",
};

const excludedLabelKeys: TranslationKey[] = [
  "excludedAds",
  "excludedApps",
  "excludedConnections",
  "excludedPreferences",
  "excludedInsights",
  "excludedMedia",
  "excludedSecurity",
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
  editedImages,
  reviews,
  onReview,
  onEditImage,
  onMaskMedia,
  onUnmaskMedia,
  onAddMaskedWord,
}: InstagramExportViewerProps) => {
  const { t } = useLanguage();
  const pagesByCategory = Object.entries(bundle.pages).reduce<
    Record<string, Array<[string, (typeof bundle.pages)[string]]>>
  >((groups, entry) => {
    const category = entry[0].split("/")[0] || "other";
    (groups[category] ??= []).push(entry);
    return groups;
  }, {});

  return (
    <div className="space-y-6">
      <Card className="space-y-3 p-5">
        <h3 className="font-semibold text-foreground">
          {t("previewNotIncludedTitle")}
        </h3>
        <p className="text-sm text-muted-foreground">
          {t("previewNotIncludedDescription")}
        </p>
        <ul className="grid gap-1 text-sm text-muted-foreground sm:grid-cols-2">
          {excludedLabelKeys.map((key) => (
            <li key={key} className="flex gap-2">
              <span aria-hidden="true">•</span>
              <span>{t(key)}</span>
            </li>
          ))}
        </ul>
      </Card>
      {Object.entries(pagesByCategory).map(([category, pages]) => (
        <section key={category} className="space-y-3">
          <div className="flex items-center gap-2">
            <FolderOpen className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold text-foreground">
              {categoryLabelKeys[category]
                ? t(categoryLabelKeys[category])
                : category
                    .replace(/[_-]/g, " ")
                    .replace(/\b\w/g, (letter) => letter.toUpperCase())}
            </h3>
            <span className="text-sm text-muted-foreground">
              {t(pages.length === 1 ? "pageCountOne" : "pageCountMany", {
                count: pages.length,
              })}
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
                    {t(
                      page.records.length === 1
                        ? "sectionCountOne"
                        : "sectionCountMany",
                      { count: page.records.length },
                    )}
                  </span>
                </summary>
                <div className="max-h-[32rem] space-y-3 overflow-auto border-t border-border bg-muted/20 p-4">
                  {page.records.length ? (
                    page.records.map((record, index) => {
                      const key = recordReviewKey(path, index);
                      return (
                        <article
                          key={key}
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
                                key={lineIndex}
                                className="break-words text-sm leading-relaxed text-foreground"
                              >
                                {applyMasking(line)}
                              </p>
                            ))}
                          </div>
                          {Boolean(record.media?.length) && (
                            <div className="mt-4">
                              <InstagramMediaReview
                                bundle={bundle}
                                record={record}
                                review={reviews[key]}
                                masks={mediaMasks}
                                edits={editedImages}
                                onReview={(review) => onReview(key, review)}
                                onEdit={onEditImage}
                                onMask={onMaskMedia}
                                onUnmask={onUnmaskMedia}
                                applyMasking={applyMasking}
                                onAddMaskedWord={onAddMaskedWord}
                              />
                            </div>
                          )}
                        </article>
                      );
                    })
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      {t("noReadableText")}
                    </p>
                  )}
                </div>
              </details>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};
