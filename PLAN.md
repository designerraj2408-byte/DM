# Comment-to-DM app: the plan

**Status:** you approved steps 0 and 1. The small Meta test is built. It has not been tried with the real Meta yet. The full app is not started.
**Hosting:** you chose Vercel and Supabase instead of a Hostinger server. This version of the plan reflects that.
**Date:** 27 December 2026. Meta's rules, prices and licenses were checked on this date and can change.

## 1. The short version

Someone comments a keyword, such as "GUIDE", on your customer's Instagram post or reel. The app sends that person a DM with the link or file your customer chose.

| Topic | Plan |
|---|---|
| How you sell it | You host it for all customers first. Separate copies come later. |
| First customers | Creators and small businesses, one Instagram account each. You were not sure, so this is my assumption. |
| Hosting | **Vercel** runs the website. **Supabase** holds the database, logins and files. |
| Outside companies | Meta (cannot be avoided), Vercel, Supabase, an email sender, and a second place for backups. |
| Biggest risk | Meta must verify your business and approve the app before you can serve customers. |
| First step | A small test that proves Meta's side works, before building the full app. |

The app will be original work. It uses no code, texts, database design or screens from the kit you looked at earlier.

## 2. What the app does

### First version

1. **Sign up and log in**, with a private workspace for each customer.
2. **Connect Instagram** through Meta's official login page. We never see the Instagram password.
3. **Automations.** Pick one post or reel, or all posts. Add one or more keywords. Write the DM. Choose a link or file. Turn it on or off. A customer can have several.
4. **File upload.** PDF, JPG and PNG at first, up to 25 MB each.
5. **Dashboard.** Comments matched, DMs sent, DMs failed (with the reason in plain words), and links opened.
6. **Contact list.** Who commented, which automation they used, and when. It can be exported and deleted.
7. **Simple inbox.** Read replies and answer with text while Meta allows it.
8. **Owner page for you.** See customers, pause an account, and see errors.

### How a file is delivered

The DM contains a **link** to a download page on our website. It does not contain the file itself. Meta's guide for this first DM only shows a text message ([private replies](https://developers.facebook.com/documentation/instagram-platform/private-replies)), so a link is the safe choice. It also lets us count opens and stop a link later.

### Later

- Card payments and automatic subscriptions. At first you take payment yourself and switch accounts on from the owner page.
- Several Instagram accounts per customer, team members and agency features.
- Public replies under the comment, such as "Check your DM".
- Automatic follow-up messages after the person replies, including sending a PDF directly.
- Story replies, live video comments and AI-written answers.
- Separate copies for a customer's own server.

### What it will never do

- **No mass DMs to the contact list.** Meta only allows messages after the person acts. Don't promise this to buyers.
- No logging in with Instagram passwords, no scraping, no fake comments or followers.

## 3. What Meta requires

### Rules that shape the app

| Rule | What it means for us | Official source |
|---|---|---|
| The customer needs a professional (business or creator) account | Personal accounts cannot connect | [Overview](https://developers.facebook.com/documentation/instagram-platform/overview) |
| The account must be public | Private accounts send no comment notifications | [Notification setup](https://developers.facebook.com/documentation/instagram-platform/webhooks/setup) |
| One DM per commenter, within 7 days of the comment | The first DM must already contain the link | [Private replies](https://developers.facebook.com/documentation/instagram-platform/private-replies) |
| More messages only if the person replies, then within 24 hours | The inbox shows the time left and locks afterwards | [Private replies](https://developers.facebook.com/documentation/instagram-platform/private-replies) |
| At most 750 of these DMs per hour, per Instagram account | A viral post waits in line. 5,000 comments take almost 7 hours | [Rate limits](https://developers.facebook.com/documentation/instagram-platform/overview#rate-limiting) |
| If the person does not follow the account, the DM goes to their Requests folder | Some people won't notice it. Customers should say "check your requests" | [Private replies](https://developers.facebook.com/documentation/instagram-platform/private-replies) |
| Message text can be 1,000 bytes at most | We show a counter. Hindi, Arabic and emoji use more bytes per letter | [Send messages](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/messaging-api) |
| The law may require saying that a message is automated. Meta recommends it everywhere | We add an optional "automated message" line, on by default | [Messaging policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) |
| No spam, and people must not be misled | We limit repeats and add an emergency stop | [Developer policies](https://developers.facebook.com/devpolicy/) |

The 1,000-byte limit is written in Meta's guide for normal messages. I assume it also applies to the first DM, and step 1 will test that.

### Which Meta login to use

Meta now offers three. I recommend the newest, called **Unified Login**.

- Meta [recommends it for new apps](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login) and releases new Instagram features only there.
- Customers can log in with Instagram or Facebook, and need no Facebook Page.
- By default its access [does not expire](https://developers.facebook.com/documentation/facebook-login/facebook-login-for-business). The Instagram-only login needs [renewing within 60 days](https://developers.facebook.com/documentation/instagram-platform/overview).

**The downside:** customers must have, or create, a free Meta ["business portfolio"](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/business-onboarding). Small creators may find that confusing. Step 1 tests this with a real creator account. If it is too hard, the older Instagram-only login is the backup, and the app will keep the login part separate so it can be swapped.

### Permissions we ask for

| Permission | Why |
|---|---|
| `instagram_basic` | Show the account and its posts |
| `instagram_manage_comments` | Receive comments |
| `instagram_manage_messages` | Send the DM and run the inbox |

Source: [permissions list](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/permissions). Meta's ready-made setup also asks for advertising and publishing access. We remove those, because Meta [rejects requests for permissions an app does not use](https://developers.facebook.com/documentation/instagram-platform/app-review).

One of Meta's pages says a fourth permission, `business_management`, [goes together with messaging](https://developers.facebook.com/documentation/business-messaging/messenger-platform/overview). We will check this in Meta's dashboard in step 1.

### What you need to do with Meta

1. Create a developer account, a business portfolio and an app that belongs to it.
2. Pass **[Business Verification](https://developers.facebook.com/documentation/development/release/business-verification)**. Meta checks that your business is real, usually with documents.
3. Have a public website with a privacy policy, terms, and a way to ask for data deletion.
4. Pass **[App Review](https://developers.facebook.com/documentation/instagram-platform/app-review)**. You send a screen recording and explanation for each permission, plus test login details.
5. Switch the app to Live.
6. Repeat Meta's [data use check every year](https://developers.facebook.com/documentation/development/graph-api/overview/access-levels).

Good news: an older extra step called Access Verification was [removed in October 2026](https://developers.facebook.com/blog/post/2026/10/09/retiring-access-verification-for-tech-provider-apps/). Many online guides still mention it.

I found no promised waiting time for these checks, so don't give buyers a launch date yet.

### What changes when you serve other people's accounts

- You need Meta's higher level, **[Advanced Access](https://developers.facebook.com/documentation/instagram-platform/overview#access-levels)**. Without it, only people you add as testers can use the app.
- Meta calls you a "Tech Provider". Its [Platform Terms](https://developers.facebook.com/terms/), section 5, say you must:
  - use each customer's data only for that customer;
  - keep each customer's data separate;
  - keep an up-to-date list of customers and their contact details;
  - have a contract that stops customers from misusing the data;
  - cut off a customer if Meta asks.

### Why separate copies should wait

Each buyer would need **their own Meta app**, because you [may not share your app's secret key](https://developers.facebook.com/terms/) (section 6). They might also need their own verification and review. Meta's pages disagree here:

- One page says an app used only for your own business [does not need App Review](https://developers.facebook.com/documentation/instagram-platform/app-review).
- Another says comment notifications [need Advanced Access](https://developers.facebook.com/documentation/instagram-platform/webhooks/setup), which requires review and verification.

We will know the real answer after step 1. Until then, please don't sell separate copies.

## 4. Technology and why

Vercel and Supabase are outside companies. You have less server work, but customer data is stored with them.

| Part | Choice | Why |
|---|---|---|
| Language | TypeScript on Node.js 24 | One language for the whole app. Supported until April 2028 |
| Website and dashboard | Next.js and React, on Vercel | Very common, and Vercel is made for it |
| Database | PostgreSQL, at Supabase | Reliable, and can enforce the wall between customers |
| Login | Supabase Auth | Comes with the database |
| File storage | Supabase Storage, private | Comes with the database |
| Waiting line for DMs | A database table, checked every minute by [Supabase Cron](https://supabase.com/docs/guides/cron) | Vercel does not keep a program running all the time |
| Secure web address (HTTPS) | Vercel | Included |
| Sending emails | An email provider (outside) | Needed for password resets |

**How a comment becomes a DM**

1. Meta tells our website about the comment.
2. We check Meta's signature, save the event and answer at once.
3. The app looks for a matching keyword.
4. The DM joins the line, which respects Meta's hourly limit.
5. The app sends the DM and saves the result. A check every minute picks up anything left in the line.

Meta may send the same event twice, and [retries for up to 36 hours](https://developers.facebook.com/documentation/instagram-platform/webhooks/setup) if we are offline. So each comment is remembered and can only trigger one DM, and a short outage should not lose comments.

If sending ends in an unclear state, such as a lost connection, the app marks it "unknown" instead of blindly sending again.

## 5. Security and privacy

- **Separate customers.** Every record belongs to one workspace. The app checks this, and the database checks it again. Automatic tests try to open another customer's data and must fail.
- **Instagram access keys.** Encrypted in the database (AES-256-GCM). The unlocking key is kept outside the database and is not in the same backup. Keys never appear in logs or web pages.
- **Files.** Stored privately, with random names. Download links are long and unguessable, and the owner can switch them off. Anyone who has a link can open it, so customers must not upload private documents. The app checks the real file type and size.
- **Logins.** Strongly protected passwords, limits on repeated attempts, and two-step login that is required for your owner account.
- **Hosting accounts.** Two-step login on Vercel, Supabase, GitHub and Meta. The database refuses Supabase's public keys, so only our own website can read it. Secret keys live in Vercel's settings, never in GitHub.
- **Backups.** Supabase's paid plan makes a [daily copy and keeps it for 7 days](https://supabase.com/pricing). In the worst case, up to a day of data is lost. We add our own encrypted weekly copy, including the uploaded files, **outside Supabase**. We practise restoring one every month.
- **Deletion.** Customers can delete a contact, a file or the whole account. Data leaves the live app promptly, and leaves the backups within 30 days. A restored backup re-applies earlier deletions. We also support Meta's [deletion request](https://developers.facebook.com/documentation/development/create-an-app/app-dashboard/data-deletion-callback).
- **Keeping less.** Comments that match no keyword are deleted after 7 days. Inbox messages are deleted after 12 months unless the customer chooses less.
- **If something goes wrong.** A written plan for shutting off access and informing customers. Meta's terms (section 6) also require telling Meta.

You will also need a privacy policy, terms and a customer agreement. I can prepare drafts, but a lawyer in your country should check them.

## 6. Licenses

All main parts allow commercial use and sale. For most, you must keep their license notes with the app.

| Part | License | Can you sell with it? |
|---|---|---|
| [Node.js](https://github.com/nodejs/node/blob/main/LICENSE) | MIT, with notes for bundled parts | Yes |
| [Next.js](https://www.npmjs.com/package/next), [React](https://www.npmjs.com/package/react) | MIT | Yes |
| [supabase-js](https://www.npmjs.com/package/@supabase/supabase-js) | MIT | Yes |
| [TypeScript](https://www.npmjs.com/package/typescript) | Apache 2.0 | Yes |
| [PostgreSQL](https://www.postgresql.org/about/licence/) | PostgreSQL License | Yes |
| [postgres](https://www.npmjs.com/package/postgres) (setup only) | Unlicense | Yes |
| [Playwright](https://www.npmjs.com/package/@playwright/test) (later, testing only) | Apache 2.0 | Yes, and not shipped |

**One thing to leave out:** Next.js can add an optional image tool called `sharp`. It contains [a library under LGPL](https://www.npmjs.com/package/@img/sharp-libvips-linux-x64). That can be sold too, but it has extra duties when you give copies to buyers. We don't use it, and it must be removed before you ever sell separate copies.

These main parts bring in many smaller ones that I have not checked one by one. Step 9 adds an automatic license check that stops a build if an unapproved license appears.

## 7. Hosting and running costs

| Stage | Vercel | Supabase |
|---|---|---|
| The small Meta test | Free plan | Free plan |
| Real customers | [Pro, $20 a month](https://vercel.com/pricing) | [Pro, from $25 a month](https://supabase.com/pricing) |

**Why the free plans stop at the test**

- Vercel's free plan is only for [personal or non-commercial use](https://vercel.com/legal/terms).
- Supabase's free projects are [paused after 1 week without activity](https://supabase.com/pricing). A paused project misses comments.

### Expected monthly cost with customers

| Item | Cost |
|---|---|
| Vercel Pro | $20 |
| Supabase Pro | $25 |
| Web address (domain) | About $1 to $2 (my estimate) |
| Email sending | $0 to $10 (my estimate) |
| **Total** | **About $46 to $57 a month** |

This is more than the $10 to $28 I estimated for your own server. Heavy use costs extra, so we set spending limits on both.

**Location:** your Supabase project is in the eastern United States. Decide on the location before real customers join, because moving later means moving all the data.

I found no Meta fee for these messages in the pages I read. A lawyer, business registration and payment fees are extra.

## 8. Main risks

| Risk | What we do |
|---|---|
| Meta refuses the business or the app | Prove the basics first, ask for few permissions, follow the review guide closely |
| Your business is not registered | Check Meta's accepted documents before spending money |
| Meta changes its rules or switches the app off | Keep Meta code in one place, watch Meta's change list, promise no guaranteed service |
| One customer spams and harms everyone | Limits per customer, a pause button, clear terms |
| Connecting is too hard for creators | Test with real people early, clear pictures, backup login method |
| Vercel or Supabase fails, or changes its prices | Outside backups, practised restores, an alert when the site is down, spending limits |
| Data leak | Section 5, plus a security check before launch |
| Name or logo trouble | Avoid "Instagram", "Insta" or "IG" in the name, and check trademarks |
| Strong competition | Sell on simplicity, price, local language and support |

## 9. Build steps

Each step must pass its check before the next one starts.

| # | Step | It works when |
|---|---|---|
| 0 | **Decide and prepare.** Answer section 10, connect Vercel and Supabase, start Business Verification | Both are connected, and you have the right documents |
| 1 | **Prove Meta works.** Tiny test with your own account and a tester | A tester's comment produces one real DM. We also know which login to use, the exact permissions, and whether comment notifications arrive before approval |
| 2 | **Base app.** Database, login, workspaces, backups | Two test customers cannot see each other's data, and a backup restores correctly |
| 3 | **Connect Instagram** | An account connects, disconnects and reconnects, and its key is unreadable in the database |
| 4 | **Files and automations** | A keyword is saved, a file downloads from its link, and a wrong file type is refused |
| 5 | **Comment to DM engine** | A repeated event sends one DM, 1,000 pretend comments stay under Meta's limit, and a restart loses nothing |
| 6 | **Dashboard and contacts** | The numbers match a hand count, and deleting a contact removes it |
| 7 | **Simple inbox** | A reply appears, can be answered, and locks after 24 hours |
| 8 | **Owner page, legal pages, deletion** | You can pause a customer, and a deletion request is completed and shows its status |
| 9 | **Security and license check** | No serious problem is open, and every license is approved |
| 10 | **Meta App Review** | Meta grants Advanced Access and the app is Live |
| 11 | **Small launch** with 3 to 5 friendly customers | Two weeks without lost or double DMs, and they connect without your help |
| 12 | **Sell**, then add payments and later features | The first customer pays |

**Notes on step 1**

- It needs very little code, and it is the point to stop if Meta says no.
- Meta says comment notifications need Advanced Access, but the review needs a recording of a working app. If notifications don't arrive during testing, the test page has a button that asks Meta for new comments instead. Meta offers [a way to read comments](https://developers.facebook.com/documentation/instagram-platform/comment-moderation) for accounts you own.

Steps 2 to 9 can continue while Meta checks your business.

## 10. Decisions still open

**Needed before step 1**

1. **Do you have a registered business with documents?** This matters most, because Meta requires verification.
2. **Do you have a public Instagram business or creator account for testing,** and a second account that can comment?

**Needed before launch**

3. The app's name and domain.
4. The first customer group. My suggestion is creators who share PDFs or links.
5. Prices, and whether there is a free trial.
6. How customers pay at the start.
7. The countries you sell to. This decides privacy rules, languages and where the data is stored.
8. Where the second backup lives: your own computer, or a storage company.
9. The email provider.

**Can wait**

10. Whether separate copies are worth selling. Each buyer would also need their own Vercel and Supabase accounts, or a version made for their own server.

## 11. Your approval

You approved **steps 0 and 1 only**: prepare, then try the small Meta test. You create the Meta accounts and type in all passwords yourself. I will come back with the result before building the full app.
