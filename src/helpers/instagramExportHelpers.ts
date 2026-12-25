import JSZip from "jszip";

export interface InstagramPreviewRecord {
  heading?: string;
  lines: string[];
  media?: InstagramPreviewMedia[];
  rawJson?: string;
}

export interface InstagramPreviewMedia {
  path: string;
  type: "image" | "video";
  mimeType: string;
  available: boolean;
  caption?: string;
}

export interface InstagramPreviewBundle {
  pages: Record<string, InstagramPreviewPage>;
  loadMedia: (path: string) => Promise<Blob | null>;
  buildSanitizedArchive: (
    mediaMasks: Record<string, string>,
    applyMasking: (text: string) => string,
    editedImages: Record<string, Blob>,
  ) => Promise<Blob>;
}

export interface InstagramPreviewPage {
  title: string;
  records: InstagramPreviewRecord[];
}

const exportFolderNames = new Set([
  "logged_information",
  "media",
  "personal_information",
  "security_and_login_information",
  "your_instagram_activity",
]);

const insightsFolder = "logged_information/past_instagram_insights";
const allowedInsightFiles = new Set([
  "audience_insights.json",
  "posts.json",
  "reels.json",
  "stories.json",
]);
const personalInformationFile =
  "personal_information/personal_information/personal_information.json";
const commentsFolder = "your_instagram_activity/comments";
const activityMediaFolder = "your_instagram_activity/media";
const primaryActivityPosts = `${activityMediaFolder}/posts.json`;
const fallbackActivityPosts = `${activityMediaFolder}/posts_1.json`;

const normalizeArchivePath = (path: string) =>
  path.replace(/\\/g, "/").replace(/^\/+/, "");

const getExportRelativePath = (path: string) => {
  const segments = path.split("/");
  const exportFolderIndex = segments.findIndex((segment) =>
    exportFolderNames.has(segment.toLowerCase()),
  );
  return exportFolderIndex >= 0
    ? segments.slice(exportFolderIndex).join("/")
    : segments[segments.length - 1];
};

const isPathWithinFolder = (path: string, folder: string) =>
  path.toLowerCase().startsWith(`${folder.toLowerCase()}/`);

const isAllowedPagePath = (path: string) => {
  const normalizedPath = path.toLowerCase();
  if (!normalizedPath.endsWith(".json")) {
    return false;
  }

  const insightRelativePath = normalizedPath.slice(insightsFolder.length + 1);
  const isAllowedInsightFile =
    isPathWithinFolder(normalizedPath, insightsFolder) &&
    (allowedInsightFiles.has(insightRelativePath) ||
      (insightRelativePath.includes("/") &&
        allowedInsightFiles.has(`${insightRelativePath.split("/")[0]}.json`)));

  return (
    isAllowedInsightFile ||
    normalizedPath === personalInformationFile ||
    isPathWithinFolder(normalizedPath, commentsFolder) ||
    /^security_and_login_information\/(?:login_and_profile_creation\/)?profile_privacy_changes\.json$/i.test(
      normalizedPath,
    ) ||
    /^security_and_login_information\/profile_privacy_changes\/.+\.json$/i.test(
      normalizedPath,
    ) ||
    (isPathWithinFolder(normalizedPath, activityMediaFolder) &&
      [primaryActivityPosts, fallbackActivityPosts].some(
        (filePath) => normalizedPath === filePath,
      ))
  );
};

const isAllowedActivityPostsPath = (path: string) =>
  path.toLowerCase() === primaryActivityPosts ||
  path.toLowerCase() === fallbackActivityPosts;

const isReviewPage = (path: string) => {
  const normalized = path.toLowerCase();
  return (
    isAllowedActivityPostsPath(normalized) ||
    normalized === personalInformationFile ||
    /^logged_information\/past_instagram_insights\/(?:posts|stories|reels)(?:\.json|\/.+\.json)$/.test(
      normalized,
    )
  );
};

const getMediaType = (
  path: string,
): InstagramPreviewMedia["type"] | undefined => {
  const extension = path.split(".").pop()?.toLowerCase();
  if (["jpg", "jpeg", "png", "gif", "webp"].includes(extension ?? "")) {
    return "image";
  }
  if (["mp4", "webm", "mov"].includes(extension ?? "")) {
    return "video";
  }
  return undefined;
};

const getMimeType = (path: string) => {
  const extension = path.split(".").pop()?.toLowerCase();
  const mimeTypes: Record<string, string> = {
    gif: "image/gif",
    jpeg: "image/jpeg",
    jpg: "image/jpeg",
    mp4: "video/mp4",
    mov: "video/quicktime",
    png: "image/png",
    webm: "video/webm",
    webp: "image/webp",
  };
  return mimeTypes[extension ?? ""] ?? "application/octet-stream";
};

const normalizeMediaReference = (reference: string) => {
  try {
    const url = new URL(reference, "https://instagram-export.invalid/");
    if (url.origin !== "https://instagram-export.invalid") {
      return null;
    }

    const path = decodeURIComponent(url.pathname).replace(/^\/+/, "");
    if (
      path.split("/").some((segment) => segment === "..") ||
      !path.toLowerCase().startsWith("media/")
    ) {
      return null;
    }
    return path;
  } catch {
    return null;
  }
};

const extractJsonMedia = (
  value: unknown,
  archiveEntries: Map<string, JSZip.JSZipObject>,
): InstagramPreviewMedia[] => {
  const media: InstagramPreviewMedia[] = [];
  const seen = new Set<string>();

  const visit = (item: unknown) => {
    if (Array.isArray(item)) {
      item.forEach(visit);
      return;
    }
    if (typeof item !== "object" || item === null) {
      return;
    }

    Object.entries(item).forEach(([key, child]) => {
      if (key.toLowerCase() === "uri" && typeof child === "string") {
        const path = normalizeMediaReference(child);
        const type = path ? getMediaType(path) : undefined;
        if (path && type && !seen.has(path)) {
          seen.add(path);
          media.push({
            path,
            type,
            mimeType: getMimeType(path),
            available: archiveEntries.has(path),
            caption:
              isJsonObject(item) && typeof item.title === "string"
                ? item.title
                : undefined,
          });
        }
      }
      visit(child);
    });
  };

  visit(value);
  return media;
};

type JsonObject = Record<string, unknown>;

const isJsonObject = (value: unknown): value is JsonObject =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const getStringValue = (value: unknown) =>
  typeof value === "string" && value.trim() ? value.trim() : undefined;

const decodeMojibake = (text: string) => {
  const byteValues: number[] = [];
  for (const character of text) {
    const byte = character.codePointAt(0);
    if (byte === undefined || byte > 0xff) {
      return text;
    }
    byteValues.push(byte);
  }

  const hasUtf8BytesMisreadAsLatin1 = byteValues.some(
    (byte, index) =>
      byte >= 0xc2 &&
      byte <= 0xf4 &&
      byteValues[index + 1] !== undefined &&
      byteValues[index + 1] >= 0x80 &&
      byteValues[index + 1] <= 0xbf,
  );
  if (!hasUtf8BytesMisreadAsLatin1) {
    return text;
  }

  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(
      new Uint8Array(byteValues),
    );
  } catch {
    return text;
  }
};

const decodeJsonText = (value: unknown): unknown => {
  if (typeof value === "string") {
    return decodeMojibake(value);
  }
  if (Array.isArray(value)) {
    return value.map(decodeJsonText);
  }
  if (isJsonObject(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        decodeMojibake(key),
        decodeJsonText(item),
      ]),
    );
  }
  return value;
};

const formatTimestamp = (value: unknown) => {
  const timestamp =
    typeof value === "number"
      ? value
      : typeof value === "string" && /^\d{10,13}$/.test(value)
        ? Number(value)
        : undefined;
  if (
    timestamp === undefined ||
    !Number.isFinite(timestamp) ||
    timestamp <= 0
  ) {
    return undefined;
  }

  const date = new Date(
    timestamp < 1_000_000_000_000 ? timestamp * 1000 : timestamp,
  );
  return Number.isNaN(date.getTime()) ? undefined : date.toLocaleString();
};

const formatScalar = (value: unknown, label: string) => {
  if (typeof value === "string") {
    return value.trim() || undefined;
  }
  if (typeof value === "number") {
    return /timestamp|^time$/i.test(label)
      ? (formatTimestamp(value) ?? String(value))
      : String(value);
  }
  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }
  return undefined;
};

const isTechnicalField = (label: string) =>
  /^(?:href|uri|fbid|media|media_map_data|media_list_data|media_metadata|cross_post_source)$/i.test(
    label,
  );

const isTechnicalLabel = (label: string) =>
  /upload.?identifikator|upload.?id|entwurfs.?id|metadaten|dateigr(?:ö|oe)ße|bytes|(?:originale?\s*)?(?:breite|h(?:ö|oe)he)|kamera|camera|browser|(?:name des )?ger(?:ä|ae)t/i.test(
    label,
  );

const appendStringMapData = (value: JsonObject, lines: string[]) => {
  Object.entries(value).forEach(([key, item]) => {
    if (isTechnicalLabel(key)) {
      return;
    }

    if (isJsonObject(item)) {
      const fieldValue = formatScalar(item.value, key);
      if (fieldValue) {
        lines.push(`${key}: ${fieldValue}`);
        return;
      }

      const timestamp = formatTimestamp(item.timestamp);
      if (timestamp) {
        lines.push(`${key}: ${timestamp}`);
      }
      return;
    }

    appendReadableValue(key, item, lines);
  });
};

const appendLabelValues = (
  value: unknown[],
  lines: string[],
  heading?: string,
) => {
  value.forEach((item) => {
    if (!isJsonObject(item)) {
      return;
    }

    const label = getStringValue(item.label);
    if (!label || isTechnicalLabel(label)) {
      return;
    }

    const fieldValue = formatScalar(item.value, label);
    if (fieldValue) {
      if (fieldValue !== heading) {
        lines.push(`${label}: ${fieldValue}`);
      }
      return;
    }

    if (isJsonObject(item.timestamp_value)) {
      const timestamp = formatTimestamp(item.timestamp_value.timestamp);
      if (timestamp) {
        lines.push(`${label}: ${timestamp}`);
      }
    } else {
      const timestamp = formatTimestamp(item.timestamp_value);
      if (timestamp) {
        lines.push(`${label}: ${timestamp}`);
      }
    }
  });
};

const appendReadableValue = (
  label: string,
  value: unknown,
  lines: string[],
  depth = 0,
) => {
  if (depth > 6 || isTechnicalField(label)) {
    return;
  }

  const displayLabel = /^(?:timestamp|creation timestamp)$/i.test(label)
    ? "Date"
    : label;
  const scalar = formatScalar(value, label);
  if (scalar) {
    lines.push(`${displayLabel}: ${scalar}`);
    return;
  }

  if (Array.isArray(value)) {
    value.forEach((item) => appendReadableValue(label, item, lines, depth + 1));
    return;
  }

  if (!isJsonObject(value)) {
    return;
  }

  if (label.toLowerCase() === "string_map_data") {
    appendStringMapData(value, lines);
    return;
  }
  if (Object.prototype.hasOwnProperty.call(value, "value")) {
    const fieldValue = formatScalar(value.value, label);
    if (fieldValue) {
      lines.push(`${displayLabel}: ${fieldValue}`);
      return;
    }
  }

  Object.entries(value).forEach(([key, item]) => {
    if (isTechnicalField(key) || key === "href") {
      return;
    }
    appendReadableValue(key.replace(/[_-]/g, " "), item, lines, depth + 1);
  });
};

const getRecordHeading = (value: unknown, title: string, index: number) => {
  if (!isJsonObject(value)) {
    return `${title} ${index + 1}`;
  }

  const explicitTitle = getStringValue(value.title);
  if (explicitTitle) {
    return explicitTitle;
  }

  if (Array.isArray(value.label_values)) {
    const caption = value.label_values.find(
      (item) =>
        isJsonObject(item) &&
        typeof item.label === "string" &&
        /^(?:title|titel|caption|untertitel|description|beschreibung)$/i.test(
          item.label,
        ) &&
        getStringValue(item.value),
    );
    if (isJsonObject(caption)) {
      const captionValue = getStringValue(caption.value);
      if (captionValue) {
        return captionValue;
      }
    }
  }

  const stringMapData = value.string_map_data;
  if (isJsonObject(stringMapData)) {
    const owner = stringMapData["Media Owner"];
    const ownerName = isJsonObject(owner)
      ? getStringValue(owner.value)
      : undefined;
    const time = stringMapData.Time;
    const timestamp = isJsonObject(time)
      ? formatTimestamp(time.timestamp)
      : undefined;
    if (ownerName || timestamp) {
      return [ownerName, timestamp].filter(Boolean).join(" · ");
    }

    const period = Object.entries(stringMapData).find(([key]) =>
      /period|zeitraum|date range/i.test(key),
    );
    if (period && isJsonObject(period[1])) {
      const periodValue = getStringValue(period[1].value);
      if (periodValue) {
        return `${title} · ${periodValue}`;
      }
    }

    const dateEntry = Object.entries(stringMapData).find(([key]) =>
      /timestamp|zeitstempel|zeitpunkt|creation|created/i.test(key),
    );
    if (dateEntry && isJsonObject(dateEntry[1])) {
      const dateValue =
        formatTimestamp(dateEntry[1].timestamp) ??
        getStringValue(dateEntry[1].value);
      if (dateValue) {
        return `${title} · ${dateValue}`;
      }
    }
  }

  const timestamp =
    formatTimestamp(value.creation_timestamp) ??
    formatTimestamp(value.timestamp);
  return timestamp ? `${title} · ${timestamp}` : `${title} ${index + 1}`;
};

const getRecordLines = (value: unknown, heading?: string) => {
  const lines: string[] = [];
  if (!isJsonObject(value)) {
    appendReadableValue("Content", value, lines);
    return lines;
  }

  Object.entries(value).forEach(([key, item]) => {
    if (isTechnicalField(key) || key === "fbid" || key === "href") {
      return;
    }
    if (key === "title" && getStringValue(item) === heading) {
      return;
    }
    if (key === "label_values" && Array.isArray(item)) {
      appendLabelValues(item, lines, heading);
      return;
    }
    if (key === "string_map_data" && isJsonObject(item)) {
      appendStringMapData(item, lines);
      return;
    }
    appendReadableValue(key.replace(/[_-]/g, " "), item, lines);
  });
  return lines;
};

const parseJsonRecords = (
  value: unknown,
  title: string,
  archiveEntries: Map<string, JSZip.JSZipObject>,
  includeRaw: boolean,
): InstagramPreviewRecord[] => {
  if (Array.isArray(value)) {
    return value.map((item, index) => {
      const heading = getRecordHeading(item, title, index);
      return {
        heading,
        lines: getRecordLines(item, heading),
        media: extractJsonMedia(item, archiveEntries),
        rawJson: includeRaw ? JSON.stringify(item, null, 2) : undefined,
      };
    });
  }

  if (isJsonObject(value)) {
    const entries = Object.entries(value);
    if (entries.length === 1 && Array.isArray(entries[0][1])) {
      return parseJsonRecords(entries[0][1], title, archiveEntries, includeRaw);
    }
    return entries.map(([key, item]) => {
      if (Array.isArray(item)) {
        return {
          heading: key.replace(/[_-]/g, " "),
          lines: item.flatMap((entry, entryIndex) =>
            getRecordLines(entry, getRecordHeading(entry, key, entryIndex)),
          ),
          media: extractJsonMedia(item, archiveEntries),
          rawJson: includeRaw ? JSON.stringify(item, null, 2) : undefined,
        };
      }
      return {
        heading: key.replace(/[_-]/g, " "),
        lines: getRecordLines(item),
        media: extractJsonMedia(item, archiveEntries),
        rawJson: includeRaw ? JSON.stringify(item, null, 2) : undefined,
      };
    });
  }

  return [
    {
      heading: title,
      lines: getRecordLines(value),
      media: extractJsonMedia(value, archiveEntries),
      rawJson: includeRaw ? JSON.stringify(value, null, 2) : undefined,
    },
  ];
};

const parseJsonPage = (
  data: unknown,
  title: string,
  archiveEntries: Map<string, JSZip.JSZipObject>,
  includeRaw: boolean,
): InstagramPreviewPage => ({
  title,
  records: parseJsonRecords(data, title, archiveEntries, includeRaw),
});

const maskJsonValues = (
  value: unknown,
  applyMasking: (text: string) => string,
  mediaMasks: Record<string, string>,
  retainedMedia: Set<string>,
): unknown => {
  if (typeof value === "string") {
    const mediaPath = normalizeMediaReference(value);
    const maskReason = mediaPath ? mediaMasks[mediaPath]?.trim() : undefined;
    if (mediaPath && maskReason) {
      const type = getMediaType(mediaPath);
      return `[${type === "video" ? "Video" : "Image"} masked: ${maskReason}]`;
    }
    if (mediaPath && !retainedMedia.has(mediaPath)) {
      return "[Media excluded: not included in the review]";
    }
    return applyMasking(value);
  }
  if (Array.isArray(value)) {
    return value.map((item) =>
      maskJsonValues(item, applyMasking, mediaMasks, retainedMedia),
    );
  }
  if (typeof value === "object" && value !== null) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        applyMasking(key),
        maskJsonValues(item, applyMasking, mediaMasks, retainedMedia),
      ]),
    );
  }
  return value;
};

export async function prepareInstagramExportPayload(
  file: File,
): Promise<InstagramPreviewBundle> {
  const zip = await JSZip.loadAsync(file);
  const payload: Record<string, InstagramPreviewPage> = {};
  const archiveEntries = new Map<string, JSZip.JSZipObject>();
  const archivePathByRelativePath = new Map<string, string>();
  const allowedPageEntries = new Map<
    string,
    { entry: JSZip.JSZipObject; archivePath: string }
  >();

  for (const [archivePath, entry] of Object.entries(zip.files)) {
    if (entry.dir) {
      continue;
    }

    const normalizedPath = normalizeArchivePath(archivePath);
    const relativePath = getExportRelativePath(normalizedPath);
    if (isPathWithinFolder(relativePath, "media")) {
      archivePathByRelativePath.set(relativePath, archivePath);
      archiveEntries.set(relativePath, entry);
    }
    if (isAllowedPagePath(relativePath)) {
      allowedPageEntries.set(relativePath, { entry, archivePath });
    }
  }

  const preferredActivityPosts =
    Array.from(allowedPageEntries.keys()).find(
      (path) => path.toLowerCase() === primaryActivityPosts,
    ) ??
    Array.from(allowedPageEntries.keys()).find(
      (path) => path.toLowerCase() === fallbackActivityPosts,
    );
  for (const [relativePath, { entry, archivePath }] of allowedPageEntries) {
    if (
      isAllowedActivityPostsPath(relativePath) &&
      relativePath.toLowerCase() !== preferredActivityPosts?.toLowerCase()
    ) {
      continue;
    }
    archivePathByRelativePath.set(relativePath, archivePath);
    archiveEntries.set(relativePath, entry);
  }

  for (const [relativePath, entry] of archiveEntries) {
    if (!isAllowedPagePath(relativePath)) {
      continue;
    }

    const content = await entry.async("string");
    const fallbackTitle = relativePath
      .split("/")
      .pop()
      ?.replace(/\.json$/i, "")
      .replace(/[_-]/g, " ");

    try {
      payload[relativePath] = parseJsonPage(
        decodeJsonText(JSON.parse(content)),
        fallbackTitle || "Instagram export",
        archiveEntries,
        isReviewPage(relativePath),
      );
      if (!isReviewPage(relativePath)) {
        payload[relativePath].records.forEach((record) => {
          record.media = [];
        });
      }
    } catch (error) {
      const reason = error instanceof Error ? `: ${error.message}` : "";
      throw new Error(
        `Could not parse Instagram export file "${relativePath}"${reason}`,
      );
    }
  }

  return {
    pages: payload,
    loadMedia: async (path) => {
      const entry = archiveEntries.get(path);
      return entry ? entry.async("blob") : null;
    },
    buildSanitizedArchive: async (mediaMasks, applyMasking, editedImages) => {
      const sanitizedZip = await JSZip.loadAsync(file);
      const retainedMedia = new Set(
        Object.values(payload).flatMap((page) =>
          page.records.flatMap((record) =>
            (record.media ?? [])
              .filter((media) => media.available)
              .map((media) => media.path),
          ),
        ),
      );
      const retainedArchivePaths = new Set(
        Array.from(archivePathByRelativePath)
          .filter(
            ([path]) =>
              !isPathWithinFolder(path, "media") || retainedMedia.has(path),
          )
          .map(([, archivePath]) => archivePath),
      );

      for (const [archivePath, entry] of Object.entries(sanitizedZip.files)) {
        const keepDirectory =
          entry.dir &&
          Array.from(retainedArchivePaths).some((path) =>
            path.startsWith(archivePath),
          );
        if (!entry.dir && !retainedArchivePaths.has(archivePath)) {
          sanitizedZip.remove(archivePath);
        } else if (entry.dir && !keepDirectory) {
          sanitizedZip.remove(archivePath);
        }
      }

      for (const [relativePath, archivePath] of archivePathByRelativePath) {
        const entry = zip.files[archivePath];
        if (!entry || entry.dir || !retainedArchivePaths.has(archivePath)) {
          continue;
        }
        const extension = relativePath.split(".").pop()?.toLowerCase();
        if (extension !== "json") {
          continue;
        }

        const content = await entry.async("string");
        let sanitizedContent: string;
        try {
          sanitizedContent = JSON.stringify(
            maskJsonValues(
              decodeJsonText(JSON.parse(content)),
              applyMasking,
              mediaMasks,
              retainedMedia,
            ),
            null,
            2,
          );
        } catch (error) {
          const reason = error instanceof Error ? `: ${error.message}` : "";
          throw new Error(
            `Could not mask included archive file "${relativePath}"${reason}`,
          );
        }

        sanitizedZip.file(archivePath, sanitizedContent, { date: entry.date });
      }

      for (const [relativePath, image] of Object.entries(editedImages)) {
        const archivePath = archivePathByRelativePath.get(relativePath);
        const entry = archivePath ? zip.files[archivePath] : undefined;
        if (!archivePath || !entry || !retainedMedia.has(relativePath)) {
          throw new Error(`Could not replace edited image "${relativePath}"`);
        }
        if (image.type !== getMimeType(relativePath) || image.size === 0) {
          throw new Error(`Invalid edited image "${relativePath}"`);
        }
        sanitizedZip.file(archivePath, await image.arrayBuffer(), {
          date: entry.date,
        });
      }

      for (const [relativePath, reason] of Object.entries(mediaMasks)) {
        if (!reason.trim()) {
          continue;
        }
        const archivePath = archivePathByRelativePath.get(relativePath);
        if (archivePath && isPathWithinFolder(relativePath, "media")) {
          sanitizedZip.remove(archivePath);
        }
      }

      return sanitizedZip.generateAsync({
        type: "blob",
        mimeType: "application/zip",
      });
    },
  };
}
