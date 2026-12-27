# Yogesh

Frontend engineer in New Delhi. I build React and Next.js interfaces for booking tools, reporting dashboards and customer-facing websites.

I worked on hotel search at Tripjack, internal reporting at IndianOil and onboarding for Elba at Novathes. Outside work, I play basketball and enjoy travelling.

| Project                                   | What I built                                                   |
| ----------------------------------------- | -------------------------------------------------------------- |
| [Kheldhaara](https://kheldhaara.com)      | Live updates for a tennis community                            |
| [Novathes](https://kolsetu.com)           | Multilingual pages and signup flows for Elba                   |
| [TradePhal](https://tradephal.vercel.app) | Calculators for net proceeds, target profit and purchase price |

[GitHub](https://github.com/Yogeshmalik) · [Blog](https://medium.com/@ballerbytes) · [Instagram](https://www.instagram.com/thesixftperspective/) · ysmworking@gmail.com

## Run locally

Clone your fork and open the folder containing package.json. Use Node.js 24 and npm.

```sh
npm install
npm run dev
```

Open the address printed by Vite. No keys are needed. Run `npm test` for content checks and `npm run build` to generate `dist/`. Use `npm run preview` to inspect that build.

## Personalise your fork

- Edit `src/resumeData.json` and `src/resumeDataHindi.json`. Each contains a full profile, interface labels and transcripts. Delete either file for a single language. Leave at least one. The switch only appears when both files exist.
- Update metadata and the fallback email in `index.html`. Replace the images, PDFs and recordings in `public/`. English audio starts at `0.mp3`, Hindi at `hi0.mp3`. Each matching digit in `src/envelope.json` or `src/hiLevels.json` represents 50 ms of speech amplitude.
- Shared fields, project cards, orbit and theme controls live in `src/components/`. The first three projects are featured. Customise the artwork in `Projects.jsx`. To link directly to live features, add an optional `tools` array to a project in each language file. Each entry takes a relative `path`, a `label` and a short `question`.
- Drag the model horizontally or use Left, Right and Home. The model in `src/scene.js` loads separately. Replace the two WebP first frames in `src/` when changing the model. These also appear when WebGL is unavailable.
- The sun or moon toggles the theme immediately. Light mode starts at 7 am and dark mode starts at 7 pm local time. A manual choice survives reloads until the next change.
- Adjust the palette in `src/theme.css`. Reduced motion pauses the orbit and character.

## Deploy from GitHub

1. Import the repository into Netlify. Use the production branch, build command `npm run build` and publish directory `dist`.
2. Enable form detection in Forms and redeploy. Check that the form named `enquiry` appears.
3. Under Forms → Submission notifications, add an email notification for that form. Set your own recipient address and confirm it if prompted.
4. Submit a test on the deployed domain. Check both Forms and the recipient inbox. Future pushes to the connected production branch trigger new builds.

The contact form stays visible locally. Vite development mode shows a preview notice on submission. Only Netlify processes live messages. For another hosting provider, replace the POST handler in `src/Contact.jsx`. Keep the static form in `index.html` in sync with the React fields for Netlify detection.

## Search visibility

The build renders the React page into HTML, including the profile, project summaries and company contributions. It generates the canonical URL, social preview, structured profile data, robots.txt and sitemap.xml. Set the public site URL in `scripts/prerender.mjs` and change the handle, title and description in each profile before publishing a fork.

After deploying, verify the production URL in Google Search Console, submit `sitemap.xml`, then inspect the homepage and request indexing. A successful build or indexing request does not guarantee inclusion in results.
