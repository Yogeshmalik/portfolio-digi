# Yogesh Singh Malik | Frontend portfolio

React and Vite. Use Node 24 and npm. Run from the folder containing package.json.

```sh
npm i
npm run dev
```

Open the local URL printed by Vite. No credentials or separate API needed. npm start also works. Use npm test for content and asset checks, npm run build for dist, and npm run preview for a local production preview. The app expects a domain root.

## Updating an old checkout

Keep a backup or use a new branch. The archive is a complete source tree. Replace the old src and public directories in full, then copy the new root files, including .gitignore. Preserve .git, unrelated work and deployment settings. Remove the old .eslintcache, resume-screenshot.jpg and generated build directory if present. Avoid merging public folders because that would publish the previous résumé as well. Use npm ci for a clean install with the lockfile. A source migration cannot remove earlier Git commits or copies of previous deployments.

## Editing

- src/resumeData.json holds experience, projects, links, skills and transcripts. The first three projects are featured. The other three use GitHub repository names. Update the corresponding icons and the TradePhal demo in src/main.jsx when changing project types.
- src/main.jsx contains navigation, hero, cases and about copy. Update index.html metadata and the fallback email too.
- src/Guide.jsx draws the character. The three MP3 files are synthetic narration. The matching src/envelope.json arrays store one amplitude digit per 50 ms for optional mouth animation. Update the transcript and amplitude data together if replacing a clip.
- public/Yogesh-Malik-Profile.pdf is a separate static professional profile. Update it manually when your work changes. Keep detailed employment history in the application résumé.
- The TradePhal slider is a simplified gross result before fees and taxes.

## Netlify contact

The supplied netlify.toml selects Node 24, npm run build, dist and the production form flag. Enable form detection under Forms in the Netlify project, then deploy from the repository root. If the dashboard has old build overrides, match the settings above. Check that the enquiry form is detected. Under Forms > Submission notifications, add an email notification for enquiry to ysmworking@gmail.com and confirm the address if prompted. Submit one test from the deployed domain and verify both the submission and inbox. The sender sees an inline confirmation after a successful POST. There is no automated reply email.

The included Netlify build ZIP can also be extracted and its contents deployed manually to a Netlify site with form detection enabled. On other hosts use the default npm run build without VITE_NETLIFY_FORMS. This keeps the visible email and copy button and disables form submission. Never enable the flag on a plain static host that does not handle POST requests.

[Setup](https://docs.netlify.com/manage/forms/setup/) · [Notifications](https://docs.netlify.com/manage/forms/notifications/)
