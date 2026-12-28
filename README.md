# KNIT Sultanpur · MCA Campus Portal

A responsive college-style campus information portal with a public notice board and a protected administrator dashboard. Built with HTML, CSS and JavaScript, using the existing Supabase Auth/Postgres backend. Deployable as a static site on Vercel.

## Important before deploying this upgraded version

Your existing Supabase project, database tables, administrator account and saved notices remain the same. **Do not run `setup.sql` again** if you have already run it successfully and your existing website is working.

1. Open `config.js` and copy in the exact working Supabase project URL and public publishable/anon key from your currently working website's `config.js`.
2. The URL must be the project base URL, for example `https://YOUR-PROJECT.supabase.co` — do not add `/rest/v1`.
3. Never use a `service_role` or secret key in browser code.
4. Upload the contents of the `noticeboard` folder to the GitHub repository connected to Vercel, replacing the old site files. Ensure `index.html` is at the repository root. Commit and push; Vercel should redeploy automatically.

## Included

- College-style homepage branded **KNIT Sultanpur · MCA**.
- Responsive layout for mobile and desktop.
- Public notice board with live Supabase notices, search and category filtering.
- Academic information, portal introduction and campus bulletin sections.
- Admin login using the existing Supabase Auth account.
- Admin dashboard to create, edit, publish, draft and delete notices.

## Existing backend compatibility

This frontend uses the existing `public.notices` and `public.admins` tables and the current Supabase RLS policies. Existing notices are not copied into the ZIP; they remain in your Supabase database and will load after the correct `config.js` values are added. Students can browse public notices without login. The current database does not include student accounts or a student login/dashboard, so those are not represented as working features.

## Troubleshooting

- **Setup required:** check that `config.js` contains your working project URL and public key.
- **Invalid URL:** remove `/rest/v1` from the URL.
- **No notices:** check that a notice is published and today's date falls between its publish and expiry dates.
- **Admin login denied:** confirm the Auth user is listed in `public.admins`.
- **Changes not visible:** confirm the Vercel deployment completed, then hard-refresh the page.


## Stage 1 update (December 2026)

- Improved the admin dashboard with live totals for all notices, published notices, drafts and expired published notices.
- Improved empty states, card hover feedback, error-message styling and reduced-motion accessibility.
- Hardened frontend navigation visibility and improved refresh behavior after notice edits/deletions.
- Kept the existing HTML/CSS/JavaScript stack, Supabase table names, authentication flow and database schema.
- No database migration is required for Stage 1.
