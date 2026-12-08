# ChatGPT Data Donation Tool

## Project info

This tool enables advanced anonymization of ChatGPT data donation studies. Users can deselect individual messages, and mask specific words through a search or directly in the text.

## Instagram export format

For Instagram, upload the original ZIP export requested in JSON format. The preview
and sanitized submission use only the selected JSON files and media:

- Past insights: posts, reels, stories, and audience insights
- Personal information: `personal_information.json`
- Profile privacy changes
- Activity comments
- Activity posts: `posts.json`, falling back to `posts_1.json` when `posts.json`
  is not present
- The `media` folder

Other export folders and files, including `your_instagram_activity/media/reposts.json`,
are excluded from the preview and sanitized ZIP.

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
