import JSZip from "jszip";

export interface InstagramPreviewRecord {
  heading?: string;
  lines: string[];
  media?: InstagramPreviewMedia[];
}

export interface InstagramPreviewMedia {
  path: string;
  type: "image" | "video";
  mimeType: string;
}

export interface InstagramPreviewBundle {
  pages: Record<string, InstagramPreviewPage>;
  loadMedia: (path: string) => Promise<Blob | null>;
}

export interface InstagramPreviewPage {
  title: string;
  records: InstagramPreviewRecord[];
}

const exportFolderNames = new Set([
  // "logged_information",
  "media",
  "personal_information",
  "security_and_login_information",
  "your_instagram_activity",
]);

const allowedPageFolders = [
  // "logged_information/past_instagram_insights/posts",
  // "logged_information/past_instagram_insights/reels",
  // "logged_information/past_instagram_insights/stories",
  "personal_information/personal_information/personal_information",
  "your_instagram_activity/comments",
  "your_instagram_activity/media",
];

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
  path.toLowerCase().startsWith(`${folder}/`);

const isAllowedPagePath = (path: string) =>
  /\.(html|json)$/i.test(path) &&
  (allowedPageFolders.some((folder) => isPathWithinFolder(path, folder)) ||
    /^security_and_login_information\/profile_privacy_changes(?:\/.*)?\.(html|json)$/i.test(
      path,
    ));

const normalizeText = (value: string) => value.replace(/\s+/g, " ").trim();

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

const extractRecordMedia = (
  element: Element,
  archiveEntries: Map<string, JSZip.JSZipObject>,
) => {
  const media: InstagramPreviewMedia[] = [];
  const seen = new Set<string>();

  element
    .querySelectorAll("img[src], video[src], video source[src]")
    .forEach((mediaElement) => {
      const source = mediaElement.getAttribute("src");
      if (!source) {
        return;
      }

      const path = normalizeMediaReference(source);
      if (!path || seen.has(path) || !archiveEntries.has(path)) {
        return;
      }

      const type = getMediaType(path);
      if (!type) {
        return;
      }

      seen.add(path);
      media.push({ path, type, mimeType: getMimeType(path) });
    });

  return media;
};

const getVisibleTextLines = (element: Element) => {
  let text = "";
  const blockTags = new Set([
    "BR",
    "DIV",
    "H1",
    "H2",
    "H3",
    "H4",
    "LI",
    "P",
    "TD",
    "TH",
    "TR",
  ]);
  const ignoredTags = new Set([
    "AUDIO",
    "IMG",
    "SCRIPT",
    "SOURCE",
    "STYLE",
    "VIDEO",
  ]);

  const visit = (node: Node) => {
    if (node.nodeType === 3) {
      text += node.textContent ?? "";
      return;
    }

    if (node.nodeType !== 1) {
      return;
    }

    const childElement = node as Element;
    const tagName = childElement.tagName;
    if (ignoredTags.has(tagName)) {
      return;
    }

    if (blockTags.has(tagName)) {
      text += "\n";
    }
    node.childNodes.forEach(visit);
    if (blockTags.has(tagName)) {
      text += "\n";
    }
  };

  visit(element);
  return text
    .split(/\r?\n/)
    .map(normalizeText)
    .filter((line) => line.length > 0);
};

const extractHtmlRecords = (
  document: Document,
  archiveEntries: Map<string, JSZip.JSZipObject>,
): InstagramPreviewRecord[] => {
  const main = document.querySelector("main") ?? document.body;
  const cards = Array.from(main.querySelectorAll("div._a6-g"));

  if (cards.length === 0) {
    const lines = getVisibleTextLines(main).filter(
      (line) => line !== document.querySelector("h1")?.textContent?.trim(),
    );
    const media = extractRecordMedia(main, archiveEntries);
    return lines.length > 0 || media.length > 0 ? [{ lines, media }] : [];
  }

  return cards
    .map((card) => {
      const heading = normalizeText(
        card.querySelector("h2")?.textContent ?? "",
      );
      const lines = Array.from(card.querySelectorAll("tr"))
        .map((row) =>
          Array.from(row.querySelectorAll("th, td"))
            .map((cell) => normalizeText(cell.textContent ?? ""))
            .filter(Boolean),
        )
        .filter((cells) => cells.length > 0)
        .map((cells) =>
          cells.length > 1
            ? `${cells[0]}: ${cells.slice(1).join(" · ")}`
            : cells[0],
        );
      const contentLines = lines.length > 0 ? lines : getVisibleTextLines(card);

      return {
        ...(heading ? { heading } : {}),
        lines: contentLines,
        media: extractRecordMedia(card, archiveEntries),
      };
    })
    .filter(
      (record) =>
        record.heading || record.lines.length > 0 || record.media?.length,
    );
};

const flattenJson = (
  value: unknown,
  label = "",
  result: string[] = [],
): string[] => {
  if (value === null || typeof value !== "object") {
    result.push(label ? `${label}: ${String(value)}` : String(value));
    return result;
  }

  if (Array.isArray(value)) {
    if (value.length === 0) {
      result.push(label ? `${label}: empty` : "Empty list");
      return result;
    }
    value.forEach((item, index) =>
      flattenJson(item, `${label || "Entry"} ${index + 1}`, result),
    );
    return result;
  }

  const entries = Object.entries(value);
  if (entries.length === 0) {
    result.push(label ? `${label}: empty` : "Empty object");
    return result;
  }

  entries.forEach(([key, item]) =>
    flattenJson(item, label ? `${label} · ${key}` : key, result),
  );
  return result;
};

const parseJsonPage = (data: unknown, title: string): InstagramPreviewPage => {
  if (Array.isArray(data)) {
    return {
      title,
      records: data.map((item, index) => ({
        heading: `Entry ${index + 1}`,
        lines: flattenJson(item),
      })),
    };
  }

  if (typeof data === "object" && data !== null) {
    return {
      title,
      records: Object.entries(data).map(([key, value]) => ({
        heading: key.replace(/[_-]/g, " "),
        lines: flattenJson(value),
      })),
    };
  }

  return { title, records: [{ lines: flattenJson(data) }] };
};

export async function prepareInstagramExportPayload(
  file: File,
): Promise<InstagramPreviewBundle> {
  const zip = await JSZip.loadAsync(file);
  const payload: Record<string, InstagramPreviewPage> = {};
  const archiveEntries = new Map<string, JSZip.JSZipObject>();

  for (const [archivePath, entry] of Object.entries(zip.files)) {
    if (entry.dir) {
      continue;
    }

    const normalizedPath = normalizeArchivePath(archivePath);
    const relativePath = getExportRelativePath(normalizedPath);
    if (
      isAllowedPagePath(relativePath) ||
      (isPathWithinFolder(relativePath, "media") &&
        getMediaType(relativePath) !== undefined)
    ) {
      archiveEntries.set(relativePath, entry);
    }
  }

  for (const [relativePath, entry] of archiveEntries) {
    const extension = relativePath.split(".").pop()?.toLowerCase();

    if (!isAllowedPagePath(relativePath)) {
      continue;
    }

    const content = await entry.async("string");
    const fallbackTitle = relativePath
      .split("/")
      .pop()
      ?.replace(/\.(html|json)$/i, "")
      .replace(/[_-]/g, " ");

    try {
      if (extension === "html") {
        const document = new DOMParser().parseFromString(content, "text/html");
        const title =
          normalizeText(
            document.querySelector("main h1")?.textContent ??
              document.title ??
              "",
          ) ||
          fallbackTitle ||
          "Instagram export";
        payload[relativePath] = {
          title,
          records: extractHtmlRecords(document, archiveEntries),
        };
      } else {
        payload[relativePath] = parseJsonPage(
          JSON.parse(content),
          fallbackTitle || "Instagram export",
        );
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
  };
}
