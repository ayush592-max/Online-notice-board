# Online Notice Board — KNIT Sultanpur
MCA mini project, based on the supplied report. Static frontend on Vercel + Supabase Auth/Postgres backend. No PHP or XAMPP needed. Students browse without login; only designated administrators can manage notices.

## 1. Set up Supabase
1. Create a project at https://supabase.com and wait for it to be ready.
2. Open SQL Editor, paste the entire `setup.sql`, and run it. This creates tables and row-level security policies.
3. In Authentication > Users, create a user with your own email and a strong password. If offered, auto-confirm the user. Do not use a real shared password. Copy the user's UUID.
4. In SQL Editor run the following, replacing the UUID (keep the quotes):
   `insert into public.admins (user_id) values ('PASTE-USER-UUID-HERE');`
5. In Project Settings > API (or Connect), copy the project URL and publishable key (legacy anon key also works). Edit `config.js` with these values. NEVER use a secret or service_role key in the browser or GitHub.

## 2. Deploy
1. Extract the ZIP. Upload the contents of the folder to a new GitHub repository, including index.html at the repository root.
2. In Vercel, Add New > Project, import the repository. Select Other as framework preset, no build command, and deploy. The root directory should contain index.html. No environment variables needed for this static version.
3. Open the Vercel URL. Admin Login uses the email/password created above. If using a custom domain, no special redirect is needed for password login.
4. Add a notice, choose Published and dates covering today, save, then open Student Board. Search and filter. Test editing, draft and deletion. Date visibility is enforced by the database using its current date (UTC); client dates use local time, so near midnight allow for timezone differences.

## 3. Suggested demo
- Show student board, search and category filter.
- Sign in as admin, create a notice with title, description, category and dates.
- Show the notice on the student board, edit it, then delete with confirmation.
- Create a draft and show it is not on the student board.
- Try an invalid login and empty title. Test expiry with a past date range.
- Record actual test outcomes and screenshots for chapter 5 of your report. No tests have been executed against your Supabase project yet.

## 4. Troubleshooting
- Setup required: replace placeholders in config.js and redeploy.
- Login denied: check user is confirmed and UUID is in admins. Check email/password.
- No notices: publish a notice with dates covering today; drafts and expired notices are hidden.
- Network error: check internet, Supabase project status and browser console. The Supabase JS library loads from jsDelivr; internet is required.
- Changes not visible: refresh the page or click Student Board. This is not a realtime subscription.
- To remove admin rights: delete the user's row from public.admins in SQL Editor.

## 5. Project notes
Frontend: HTML, CSS, JavaScript. Backend: Supabase hosted Postgres and Auth (not PHP/MySQL). Authorization is enforced by database row-level security. Update your report's suggested technology stack and reference list to match the actual implementation. This is an academic prototype; production deployment needs additional review, monitoring and operational controls.
