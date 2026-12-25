import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import JSZip from "jszip";
import { createServer } from "vite";

let server;
let prepareInstagramExportPayload;
let countIncompleteReviews;

before(async () => {
  server = await createServer({
    configFile: false,
    server: { middlewareMode: true },
    appType: "custom",
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  ({ prepareInstagramExportPayload } = await server.ssrLoadModule(
    "/src/helpers/instagramExportHelpers.ts",
  ));
  ({ countIncompleteReviews } = await server.ssrLoadModule(
    "/src/helpers/instagramReview.ts",
  ));
});

after(async () => {
  await server?.close();
});

async function fixture(postFile = "posts.json") {
  const zip = new JSZip();
  const media = [
    { uri: "media/posts/a.png", title: "caption" },
    { uri: "media/posts/missing.png" },
    { uri: "media/posts/video.mp4" },
  ];
  zip.file(
    `your_instagram_activity/media/${postFile}`,
    JSON.stringify([
      postFile === "posts.json"
        ? { title: "Post", media: [], label_values: [{ label: "Media", media }] }
        : { title: "Post", media },
    ]),
  );
  zip.file(
    "logged_information/past_instagram_insights/stories.json",
    JSON.stringify({
      organic_insights_stories: [
        { media_map_data: { image: { uri: "media/stories/b.png" } } },
      ],
    }),
  );
  zip.file(
    "personal_information/personal_information/personal_information.json",
    JSON.stringify({
      profile_user: [{ media: [{ uri: "media/profile.png" }] }],
    }),
  );
  zip.file("media/posts/a.png", "original");
  zip.file("media/posts/video.mp4", "video");
  zip.file("media/stories/b.png", "story");
  zip.file("media/profile.png", "profile");
  zip.file("media/unreferenced.png", "unreferenced");
  zip.file("media/unreferenced.json", "{}");
  return prepareInstagramExportPayload(
    await zip.generateAsync({ type: "nodebuffer" }),
  );
}

function reviews(postFile = "posts.json") {
  return {
    [`your_instagram_activity/media/${postFile}:0`]: {
      answer: "yes",
      textConfirmed: true,
      images: { "media/posts/a.png": "yes" },
    },
    "logged_information/past_instagram_insights/stories.json:0": {
      answer: "no",
      textConfirmed: false,
      images: { "media/stories/b.png": "no" },
    },
    "personal_information/personal_information/personal_information.json:0": {
      answer: "no",
      textConfirmed: false,
      images: { "media/profile.png": "no" },
    },
  };
}

test("requires per-record answers, image decisions and an edit or exclusion", async () => {
  const bundle = await fixture();
  const post = bundle.pages["your_instagram_activity/media/posts.json"].records[0];
  assert.equal(post.media.length, 3);
  assert.equal(post.media[0].caption, "caption");
  assert.match(post.rawJson, /"label_values"/);
  const answers = reviews();
  const edits = {
    "media/posts/a.png": new Blob(["edited"], { type: "image/png" }),
  };
  const masks = { "media/posts/missing.png": "missing" };
  assert.equal(countIncompleteReviews(bundle, {}, {}, {}), 3);
  assert.equal(countIncompleteReviews(bundle, answers, masks, {}), 1);
  assert.equal(countIncompleteReviews(bundle, answers, {}, edits), 1);
  assert.equal(countIncompleteReviews(bundle, answers, masks, edits), 0);
  answers["your_instagram_activity/media/posts.json:0"].textConfirmed = false;
  assert.equal(countIncompleteReviews(bundle, answers, masks, edits), 1);
  answers["your_instagram_activity/media/posts.json:0"].answer = "no";
  assert.equal(countIncompleteReviews(bundle, answers, masks, edits), 1);
});

test("replaces edited images, excludes unassigned files and retains reviewed media and videos", async () => {
  const bundle = await fixture();
  const masks = { "media/posts/missing.png": "missing" };
  const edited = new Blob(["edited"], { type: "image/png" });
  const result = await bundle.buildSanitizedArchive(masks, (text) => text, {
    "media/posts/a.png": edited,
  });
  const archive = await JSZip.loadAsync(await result.arrayBuffer());
  assert.equal(
    await archive.file("media/posts/a.png").async("string"),
    "edited",
  );
  assert.equal(
    await archive.file("media/posts/video.mp4").async("string"),
    "video",
  );
  assert.equal(
    await archive.file("media/stories/b.png").async("string"),
    "story",
  );
  assert.equal(
    await archive.file("media/profile.png").async("string"),
    "profile",
  );
  assert.equal(archive.file("media/unreferenced.png"), null);
  assert.equal(archive.file("media/unreferenced.json"), null);
  assert.match(
    await archive
      .file("your_instagram_activity/media/posts.json")
      .async("string"),
    /\[Image masked: missing\]/,
  );
  await assert.rejects(
    bundle.buildSanitizedArchive({}, (text) => text, {
      "media/posts/a.png": new Blob(["bad"], { type: "image/jpeg" }),
    }),
    /Invalid edited image/,
  );
});

test("recognizes posts_1.json when posts.json is absent", async () => {
  const bundle = await fixture("posts_1.json");
  const edits = {
    "media/posts/a.png": new Blob(["edited"], { type: "image/png" }),
  };
  assert.equal(
    countIncompleteReviews(
      bundle,
      reviews("posts_1.json"),
      { "media/posts/missing.png": "missing" },
      edits,
    ),
    0,
  );
});
