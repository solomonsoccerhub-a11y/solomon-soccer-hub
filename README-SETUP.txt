SOLOMON SOCCER HUB — FREE WEBSITE STARTER
=========================================

This starter uses:
- Netlify (free static website hosting)
- Supabase (free database, private admin login and photo storage)

The website has no story categories. It displays stories newest first.
The public can read stories. The dashboard is for your private admin account.

IMPORTANT SECURITY SETUP
------------------------
1. Create a Supabase project at https://supabase.com/
2. In Supabase, open Project Settings > API. Copy the Project URL and anon/public key.
3. Open config.js and replace the two placeholder values:
   SUPABASE_URL = your Project URL
   SUPABASE_ANON_KEY = your anon/public key
   Never use or publish a service_role key.
4. In Supabase, open SQL Editor, create a new query, paste all of
   supabase-setup.sql and click Run.
5. In Supabase, open Authentication > Providers > Email.
   Keep email/password sign-in enabled. Turn OFF public sign-ups.
6. Create your own admin account from Authentication > Users > Add user.
   Enter your email and a strong password. Confirm the user if asked.
   Do not share this login.
7. In Supabase Authentication > URL Configuration, add your final website URL
   to Site URL and Redirect URLs if prompted.

PUBLISH THE WEBSITE
-------------------
1. Create/sign in to https://www.netlify.com/
2. Open https://app.netlify.com/drop
3. Extract this ZIP on your phone/computer, then upload the folder contents
   (or drag the extracted folder) to Netlify Drop.
4. Netlify gives you a free website address ending in netlify.app.
5. Open that address and test the homepage.
6. Visit yoursite.netlify.app/admin.html to sign in and publish stories.

USING THE DASHBOARD
-------------------
- Sign in at /admin.html.
- Enter a headline, choose a featured photo and write the full story.
- Tap Publish story.
- Use Edit or Delete beside a published story to manage it.
- Open a story and use Share story or Copy story link to share it on Facebook.

NOTES
-----
- The website is a starter and needs the Supabase setup above before publishing works.
- Supabase and Netlify free plans have usage limits and plan terms can change.
- For a Facebook post, paste the individual article URL. Facebook usually fetches
  the article title and image automatically, but preview caching is controlled by Facebook.
- This first version stores the article body as plain text with paragraph breaks.
- If you change the website address later, update the Supabase Auth URL settings.
