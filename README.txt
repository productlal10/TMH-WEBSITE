THE MANUFACTURING HOUSE (themanufacturinghouse.com) - website export
=====================================================================

Pages
  index.html          Home
  about.html          About us
  manufacturing.html  Manufacturing
  lookbook.html       Lookbook
  team.html           Team
  investors.html      Investors

Folders
  assets/images/  every photo, logo, certificate and lookbook image used on the site
  assets/videos/  every video clip used on the site (MP4)
  js/dc-lite.js   the small script that runs the page interactions (filters, carousels,
                  counters, the YouTube player, the brief form and so on)
  source/         the original design files from the Claude Design canvas (.dc.html),
                  for reference only - their image paths point to the canvas, not to assets/

How to view
  Unzip the folder and open index.html in a browser. All links between pages work.
  Fonts (Archivo, Inter, JetBrains Mono) load from Google Fonts, and the office video on the
  Team page plays from YouTube, so those two need an internet connection.

How to put it online
  Upload the whole folder, keeping its structure, to any static host (the domain's hosting,
  Netlify, Vercel, Cloudflare Pages, S3, etc.). index.html is the home page.

Notes for the developer
  - The "Start a project" brief opens the visitor's email app with a pre-filled message to
    contact@lal10.com. The tech-pack file itself is not uploaded anywhere: the visitor attaches
    it to that email. Connect a form service or backend if you want uploads to come in directly.
  - Contact links use contact@lal10.com and WhatsApp +91 96674 05701.
