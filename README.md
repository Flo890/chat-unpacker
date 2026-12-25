# ChatGPT Data Donation Tool

## Project info

This tool enables advanced anonymization of ChatGPT data donation studies. Users can deselect individual messages, and mask specific words through a search or directly in the text.

## Instagram export format

For Instagram, upload the original ZIP export requested in JSON format. The preview
and sanitized submission use only the selected JSON files and their reviewable
media:

- Past insights: posts, reels, stories, and audience insights
- Personal information: `personal_information.json`
- Profile privacy changes
- Activity comments
- Activity posts: `posts.json`, falling back to `posts_1.json` when `posts.json`
  is not present
- Images and videos referenced by the included post, story, reel and personal
  information views

Other export folders and files, including `your_instagram_activity/media/reposts.json`,
are excluded from the preview and sanitized ZIP.

Open a record's media viewer to review its images. For each record with images,
answer the question about other people and review each image. Images with other
recognizable people must be edited or excluded, and names must be masked
manually. Image editing happens locally; edited images replace the originals in
the ZIP. Solid black coverage is safer than pixelation, which may not prevent
recognition. Unsupported or excessively large images can be excluded instead.

Submission is disabled until all required image reviews are complete. Video
review is not yet mandatory. The developer ZIP download remains available
before reviews are complete and therefore may contain unreviewed content.
Media not associated with the listed reviewable views is excluded from the ZIP.
Review answers and edits are held in browser memory and are lost on reload.

Run the focused Instagram tests with `node --test tests\instagram-review.test.mjs`.

## Getting Started

```
# Step 1: Install the necessary dependencies.
npm install

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

# TODOs:

bei html format upload funktioniert es schon ganz gut.
Bei section Reposts ist das formatting noch all over the place
Interaktionen mit Notizen und Reposts formatting auch
