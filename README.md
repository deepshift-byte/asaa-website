# AI Safety Alliance Africa (ASAA) website

Static website for AI Safety Alliance Africa. One HTML file (`index.html`) with its images in `img/`. No build step.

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
