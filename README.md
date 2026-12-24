# Yogesh Singh Malik

Frontend engineer in New Delhi. I build React and Next.js interfaces for booking tools, reporting dashboards and customer-facing websites.

I worked on hotel search at Tripjack, internal reporting at IndianOil and onboarding for Elba at Novathes. Outside work, I play basketball and take photos.

| Project | What I built |
| --- | --- |
| [Kheldhaara](https://kheldhaara.com) | Live updates for a tennis community |
| [Novathes](https://kolsetu.com) | Multilingual pages and signup flows for Elba |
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

- Edit `src/resumeData.json` for experience, links, skills and projects. The first three projects appear on the homepage. Adjust the card artwork and demo in `src/main.jsx` when replacing them.
- Update the introduction and navigation in `src/main.jsx`, the metadata and fallback address in `index.html`, and the colours in `src/style.css`.
- Replace the photos, logos, PDF and voice clips in `public/` before publishing. The draggable Three.js character in `src/scene.js` loads separately. Drag it or use the arrow keys, and press Home to reset. Browsers without WebGL 2 display the SVG in `src/Portrait.jsx`. The English and Hindi recordings have matching transcripts in `src/resumeData.json` and `src/hindi.json`. Keep the same order for both languages. Mouth movement samples are stored every 50 ms in `src/envelope.json` and `src/hiLevels.json`. Update both downloadable profiles when changing your work history. Remove the Guide component if you prefer a silent page.

## Deploy from GitHub

1. Import the repository into Netlify. Use the production branch, build command `npm run build` and publish directory `dist`. The included configuration supplies those build settings.
2. Enable form detection in Forms and redeploy. Check that the form named `enquiry` appears.
3. Under Forms → Submission notifications, add an email notification for that form. Set your own recipient address and confirm it if prompted.
4. Submit a test on the deployed domain. Check both Forms and the recipient inbox. Future pushes to the connected production branch trigger new builds.

The contact form stays visible locally. Vite development mode shows a preview notice on submission. Only Netlify processes live messages. For another hosting provider, replace the POST handler in `src/Contact.jsx`. Keep the static form in `index.html` in sync with the React fields for Netlify detection.
