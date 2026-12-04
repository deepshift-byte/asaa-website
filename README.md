# AI Safety Coalition Africa (ASCA) website

Static website for AI Safety Coalition Africa. One HTML file (`index.html`) with its images in `img/`. No build step.

## Pages

The site uses hash routes inside the single file: `#home`, `#about`, `#work`, `#academy`, `#people`, `#gallery`, `#partners`, `#contact`, and board profiles at `#member/<id>`.

## Run locally

Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8000
```

## Deploy

Deployed on Vercel as a static site (framework preset "Other", no build command, output directory is the repository root).

## Still to fill in

- Contact email and phone on the Contact page
- The contact form is not yet connected to an inbox
- Captions for the gallery photos

## Managing content

- `/admin` is the admin portal: messages, pages, menu, gallery, events, resources and settings.
- Opening the site with `?edit=1` while signed in as an admin turns on the visual editor (edit text, replace images, move, hide, add and delete sections).
- Content is stored in a Supabase project (`config.js` holds its public URL and publishable key; access is controlled by row level security). `sb.js` is the small REST client, `cms.js` applies saved content to the public pages, `cms-edit.js` is the visual editor.
