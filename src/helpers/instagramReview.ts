import type {
  InstagramPreviewBundle,
  InstagramPreviewRecord,
} from "./instagramExportHelpers";

export type ReviewAnswer = "yes" | "no";

export interface InstagramRecordReview {
  answer?: ReviewAnswer;
  textConfirmed: boolean;
  images: Record<string, ReviewAnswer>;
}

export type InstagramReviews = Record<string, InstagramRecordReview>;

export const recordReviewKey = (path: string, index: number) =>
  `${path}:${index}`;

export const isRecordReviewComplete = (
  record: InstagramPreviewRecord,
  review: InstagramRecordReview | undefined,
  masks: Record<string, string>,
  edits: Record<string, Blob>,
) => {
  const images = (record.media ?? []).filter((media) => media.type === "image");
  if (images.length === 0) return true;
  if (!review?.answer || (review.answer === "yes" && !review.textConfirmed)) {
    return false;
  }
  return images.every((image) => {
    if (masks[image.path]?.trim()) return true;
    if (!image.available) return false;
    const answer = review.images[image.path];
    if (!answer || (answer === "yes" && review.answer === "no")) return false;
    return answer === "no" || Boolean(edits[image.path]);
  });
};

export const countIncompleteReviews = (
  bundle: InstagramPreviewBundle,
  reviews: InstagramReviews,
  masks: Record<string, string>,
  edits: Record<string, Blob>,
) =>
  Object.entries(bundle.pages).reduce(
    (count, [path, page]) =>
      count +
      page.records.filter(
        (record, index) =>
          !isRecordReviewComplete(
            record,
            reviews[recordReviewKey(path, index)],
            masks,
            edits,
          ),
      ).length,
    0,
  );
