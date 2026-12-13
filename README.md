# Applegate Industries

Static portal for Applegate Industries, the conglomerate of Jesse Raines (Software, Business Consulting, Property Management). The page follows the Ravenflight site: a blood-red to purple night sky, moon, ravens, pill buttons, and expandable cards.

Open `index.html`, or serve the folder:

```bash
python3 -m http.server
```

No build step. GitHub Pages can publish the branch root (`.nojekyll` is included). Vercel can import the repository with the Other preset.

Appleconsult’s form never leaves the browser. It opens a mail draft to applegate5759@gmail.com or copies a template. The $100 retainer is paid with Stripe or on Cash App to `$Applegate5759`.

The gothic seal files live in `assets/`. Noto subsets for the ceremonial name are under the SIL Open Font License. See `assets/fonts/OFL.txt`.

The Property Management division (`#property-management`, `js/property.js`) has a client-side owner yield estimator and an owner/tenant/prospect request hub. Like the Appleconsult form, it stores and sends nothing; it opens a mail draft or copies a template.
