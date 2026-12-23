# No Brokerage

One React build serves the public website at / and the admin console at /admin/login. The dashboard route is /admin. Use full page links when switching between the two apps so the correct styles and session load.

Run npm ci and npm start. Use npm test -- --watchAll=false --runInBand for offline checks and npm run build for the build directory.

For Vercel, deploy this folder as the root. Configure REACT_APP_SUPABASE_URL and REACT_APP_SUPABASE_ANON_KEY from the existing website environment before building. Keep .env local. Attach nobrokerage.live after preview checks. Verify email confirmation and password recovery redirects with the Supabase project owner. Keep existing mobile callbacks.

The admin console and public pages share a Supabase project with separate browser sessions. The public website translates the legacy website URL locally. Admin Settings shows the stored contact record. The support email is unchanged. Saving settings in the console can affect other clients including the mobile app.

admin-supabase and supabase contain the original backend files for reference. No migration, function deployment or email template update is part of the web build.
