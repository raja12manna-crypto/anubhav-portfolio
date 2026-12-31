# Portfolio V4 — deployment

1. Back up your existing GitHub repository or create a separate test branch. Unzip the package and copy its contents into the existing repository root, preserving `.github/workflows` and other existing files. The package intentionally includes `index.html`, `work/` case studies, the original images and portrait, and the two revised PDFs.
2. Open `index.html` in a browser from the extracted folder. The included case studies, Oliv prototype and images work locally. External project and social links require internet access. On GitHub Pages the original canonical repository and URLs remain unchanged.
3. Review the new PDFs before publishing. The website uses the photo version as the main CV and offers a photo-free ATS-friendly version. The existing resume wording was condensed; no employer metrics were invented. The public Anarix case study remains NDA-safe. Review the resume for any details subject to NDA before uploading.
4. Commit the files on your test branch and verify GitHub Pages before switching production. Keep your original GitHub Actions workflow intact.

ATOM is a frontend design-system demonstration with sample data, not a production SaaS/PaaS or native Figma library. Mission Assurance, Canara, AJIO, RAMA and EOD are linked externally, since their source repositories were not supplied. Oliv's cover is a capture rendered from the supplied prototype code, not a downloaded original cover. The shared case CSS and JS were reconstructed from the pasted snippets; the Oliv case-study wrapper was rebuilt using the pasted content. The existing Anarix and color blindness case study content was retained.

## Add a new project

The homepage has a **New projects** section (`id="new-projects"` in `index.html`). To add one:

1. Put the case study page in `work/` (copy `work/jacket.html` as a starting point) and a 1600 x 1000 cover image beside it.
2. Paste this inside the section's `<div class="playgrid"></div>`, newest first, with no spaces left in the grid if it is empty:

```html
<article class="project"><a class="projectlink" href="work/PAGE.html"><div class="cover"><img alt="DESCRIBE THE COVER" loading="lazy" src="work/COVER.jpg"></div><div class="meta"><b>PROJECT NAME</b><p>One line on what it is.</p><small>Type of project, year</small></div></a></article>
```

The grid stays hidden until it has a card. Pushing to `main` publishes the site.

Monsoon Shell also runs as its own Vercel site, https://monsoon-shell.vercel.app/, built from the `work/` folder of this repo (`work/vercel.json` opens `jacket.html` at `/`). The homepage links there. It updates on every push to `main`.

## Back, next and top links

`work/nav.css` and `work/nav.js` add the Back button, breadcrumb, previous/next links and the floating top/end buttons. A new project page needs both files, a `data-back` link at the top and a `.pager` block at the bottom (copy one from `work/tap.html`). Then point the pages before and after it to the new page.
