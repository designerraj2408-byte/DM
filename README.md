# DM

When someone comments a keyword on your Instagram post, this sends them a DM with your link.

**This is the small Meta test (step 1 in [PLAN.md](PLAN.md)), not the full app.** It works with one Instagram account, yours. It has one keyword and one message.

## Set it up

Never put real keys in GitHub or in a chat. Type them only into Vercel.

### 1. Vercel and Supabase

1. In Vercel, import this GitHub repo. It finds the settings by itself.
2. Connect your Supabase project to it. This adds `SUPABASE_URL` and `SUPABASE_SECRET_KEY`.
3. In **Settings > Environment Variables**, add:

| Name | Value |
|---|---|
| `ADMIN_PASSWORD` | A new password you choose, at least 12 characters |
| `META_VERIFY_TOKEN` | Any long random text you choose |

4. Deploy, then log in on your new web address.

The tables must exist in Supabase. For a new Supabase project, paste [supabase/schema.sql](supabase/schema.sql) into its SQL Editor and run it.

### 2. Meta

You need a **public** Instagram business or creator account, and a Meta app that belongs to a business portfolio. Meta's own guide is [here](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/get-started).

1. At [developers.facebook.com](https://developers.facebook.com), create an app with the use case **Manage messaging & content on Instagram**.
2. Open **Use cases > Manage messaging & content on Instagram > Customize > API setup with Unified login**.
3. Under **Configure your app**, create a configuration. Keep only `instagram_basic`, `instagram_manage_comments` and `instagram_manage_messages`.
4. Under **Generate access tokens**, add your Instagram account as a tester. Accept the invite on instagram.com under **Settings > Website permissions > Apps and websites > Tester Invites**. Then generate the token. Meta shows it only once.
5. Add these in Vercel, then deploy again:

| Name | Value |
|---|---|
| `IG_ACCESS_TOKEN` | The token from step 4 |
| `META_APP_SECRET` | The app secret, from the Meta app's basic settings |

6. Under **Configure webhooks** in Meta, enter:
   - Callback URL: `https://YOUR-ADDRESS/api/webhook`
   - Verify token: the same text as `META_VERIFY_TOKEN`
   - Field: `comments`

### 3. Try it

1. On the test page, press **Turn on comment notifications**.
2. Write a keyword and a DM with a link. Tick **Send DMs for new comments** and save.
3. Comment the keyword from your **second** account. Your own comments are skipped.
4. Reload the page. If nothing arrives, press **Check for comments now**. Meta may hold back notifications until it approves the app.
5. Look in the second account's DMs, including the Requests folder.

## Good to know

- Each comment gets one DM at most. Comments from before you turned the test on are never answered.
- "Not sure" means Meta gave no clear answer. The app does not try again, to avoid a double DM.
- Each run sends up to 20 DMs. The rest go out with the next comment or the next check.
- If the page says the token sees no account, or several, set `IG_ACCOUNT_ID` in Vercel.
- If a deployment goes wrong, use **Instant Rollback** in Vercel.

## For developers

Node.js 24. Copy `.env.example` to `.env.local` and fill it in.

```
npm install
npm run db:setup
npm run dev
npm test
npm run typecheck
```
