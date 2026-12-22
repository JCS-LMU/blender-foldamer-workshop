# Deploying the Blender 5.3.1 Workshop Website to Squarespace

This folder (`blender_workshop_website/`) is a **100% self-contained static website** containing all 3 hands-on sessions, all **49 click-to-zoom annotated screenshots**, sticky Table of Contents, Dark/Light mode toggle, PDF print layout, and workshop file downloads (`blend_a_fold_helix_maker_v1.3.0.zip` + Session 2 & 3 `.blend` kits).

---

## Step 1 — Host the Static Folder for Free (GitHub Pages — 2 Minutes)

1. Create a free public repository on [github.com](https://github.com/new), e.g. `blender-foldamer-workshop`.
2. Upload the contents of `blender_workshop_website/` (`index.html`, `styles.css`, `app.js`, and the `assets/` folder) to the repository's `main` branch.
3. In your GitHub repo, go to **Settings → Pages**:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` · Folder: `/ (root)` → click **Save**.
4. Wait ~60 seconds. Your live HTTPS URL will appear at the top, e.g.:
   `https://jcs-lmu.github.io/blender-foldamer-workshop/`

*(Tip: You can also drop this exact folder straight onto **Cloudflare Pages** or **Netlify Drop** with drag-and-drop if you prefer not to use GitHub!)*

---

## Step 2 — Connect It to Your Squarespace Website (3 Ways)

Pick whichever style fits your Squarespace site best:

### Way A — Clean Direct Link or Button (Works on EVERY Squarespace Plan!)
- Add a link in your Squarespace top navigation (**Pages → + → Link**) or a Button Block pointing to:
  - Full workshop: `https://jcs-lmu.github.io/blender-foldamer-workshop/`
  - Direct to Session 1: `.../#session-1`
  - Direct to Session 2: `.../#session-2`
  - Direct to Session 3: `.../#session-3`

### Way B — Custom Subdomain on Your Own Domain (`workshop.yourdomain.com`)
Keep visitors on your own Squarespace domain seamlessly:
1. In **Squarespace → Settings → Domains → [your domain] → DNS Settings**, add a **CNAME** record:
   - **Host:** `workshop`
   - **Type:** `CNAME`
   - **Data:** `<your-username>.github.io`
2. In **GitHub → Repo Settings → Pages → Custom domain**, enter `workshop.yourdomain.com`, click **Save**, and enable **Enforce HTTPS**.
3. Now link `https://workshop.yourdomain.com` from your Squarespace menu!

### Way C — Embedded Inside a Squarespace Page (`<iframe>` with Auto-Height)
*(Requires Squarespace Business / Core plan or higher for `<script>` in Code Blocks.)*

Add a **Code Block** on any Squarespace page (set Mode to **HTML**, leave *Display Source Code* unchecked) and paste:

```html
<iframe
  id="blender-workshop-frame"
  src="https://jcs-lmu.github.io/blender-foldamer-workshop/"
  style="width: 100%; min-height: 920px; border: 0; border-radius: 12px;"
  title="Blender 5.3.1 Foldamer Workshop"
  loading="lazy"
  allowfullscreen
></iframe>
<script>
  window.addEventListener("message", function (event) {
    if (event.data && event.data.type === "blender-workshop-height") {
      var frame = document.getElementById("blender-workshop-frame");
      if (frame) frame.style.height = Math.max(920, event.data.height + 24) + "px";
    }
  });
</script>
```

---

## Included Features
- **Click-to-Zoom Lightbox:** Click any of the 49 screenshots to open full-screen, zoom `1× ↔ 2×` (or scroll wheel up to `3.5×`), drag to pan, and step through figures with `←` / `→` / `Esc`.
- **Session Switcher Tabs:** View all 3 sessions continuously or focus on Session 1, Session 2, or Session 3 with deep links (`#session-1`, `#session-2`, `#session-3`).
- **Sticky Scroll-Spy TOC:** Tracks your active section on desktop and collapses cleanly into a mobile drawer on phones or narrow embeds.
- **Light & Dark Themes:** Editorial light theme by default (blends naturally with academic Squarespace sites) plus one-click Blender-dark theme.
- **Print / Save PDF:** Click **PDF** in the top bar for a clean print stylesheet ready to save as a handout.
