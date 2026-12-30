# Open Republic website

The website for Open Republic (open-republic.co), built from the Open Republic design canvas.

- **Pages:** Astro, a static site generator. Every page is built as plain HTML; only the interactive parts (homepage map, project and partner filters, insights filters, meeting finder, newsletter sign-up) load JavaScript.
- **Content:** Sanity, edited at `/studio` on the live site.
- **Hosting and contact form:** Netlify, with Netlify Forms.
- **Newsletter:** Brevo, with double opt-in (people confirm by email before they are added).
- **Visitor statistics:** Plausible Analytics, which uses no cookies, so the site needs no cookie banner.
- **Email and booking pages:** Google Workspace, which hosts hello@open-republic.co and each person's Google Calendar booking page.
- **Domain and DNS:** Cloudflare.

## Pages

| Address | What it is | Content comes from |
| --- | --- | --- |
| `/` | Homepage: hero with three slides (who we are, our goal "One republic, open to all", our mission and story; they move on every 8 seconds, stop on hover or focus, with dots, previous and next and a pause button; visitors who prefer reduced motion start paused), partner strip, What we do (the five practices, introduced by the "Our work" sentence), How we help (the lifecycle), five commitments, footprint map, latest insights, Media mentions (newest four) | Partners, hubs, people, projects, insights, media mentions; slide text written in the code (dpweb/scripts/home_mission.py) |
| `/about/`, `/how-we-work/`, `/what-we-do/` | Firm pages. About has the mission as a large statement with the goal under it and two cards, "Our work" and "Our story" (#mission), then "Why we exist", the AfricaNenda section, our people, and ends with Media mentions | Written in the code; media mentions |
| `/what-we-do/payments-and-transaction-banking/` and `/what-we-do/digital-financial-services/` | Practice pages (one practice until Toch split it on 29 December 2026; the old address forwards to the first). Layout in `PracticeParts.jsx`; the Experience cards come from Sanity | Written in the code; Experience |
| `/what-we-do/inclusion/` | Inclusion workstream page (opens from card 04 on What we do): digital inclusion and financial inclusion, the behavioural economics approach, inclusion in each practice and Monica Fluke as workstream lead ("Schedule a meeting" and "Copy email" from her Person entry). "All inclusion experience" opens Experience filtered to the Inclusion workstream | Written in the code; Monica's booking page and email from Sanity |
| `/what-we-do/policy-retainer/` and `/what-we-do/policy-retainer/thanks/` | Policy Retainer (Toch, 14 December 2026): policy tracking, deep dives and policymaker engagement for the private sector (payment companies and private switches, fintechs including open banking, mobile money providers, banks and card schemes) and for foundations, NGOs and development partners; not for governments. Three plans: Policy Tracker (free: a weekly policy tracking email for up to two countries in one region; email only, no deep dives), Policy Advisory (US$55,000 a year: every country in a subregion, Policy Atlas, one deep dive a month of four to eight pages, policy advice and support) and Policy Engagement (US$70,000 a year: adds introductions to policymakers, meetings set up on the client's behalf, preparing their leadership, and one public report a year built from a deep dive). Policy Atlas is the online policy portal paid clients get at sign-up, with every policy issue in their markets over time; the page describes it (#policy-atlas), the portal itself is not built yet. Sections: how it works, plans, what you receive (weekly email, deep dive, Policy Atlas), what we track, regions, who it is for, sign-up form, questions. Signposted from the footer (What we do list), the What we do page (hero line, Policy workstream card and a #policy-retainer section) and the homepage (panel under the five practices). `?plan=tracker`, `advisory` or `engagement` in the address preselects the plan on the form | Written in the code (src/components/pages/PolicyRetainer.jsx); Tochukwu's booking page for "Schedule a meeting" |
| `/experience/` and `/experience/<slug>/` | Experience: searchable list and one page per entry (each entry is a Project in Sanity). Old /projects/ addresses redirect here | Projects, people |
| `/partners/` and `/partners/<slug>/` | Clients and partners our specialists worked for and with, with filters, including the Learning Network's institutions in their usual groups, marked "Learning Network member" (a member with no experience opens its profile); a page for each one that has experience linked to it, listing those entries and, for a member, linking to its network profile | Organisations, Experience |
| `/people/` and `/people/<slug>/` | Team grid, an "Our Senior Advisors" section (hidden while there are none) and one profile per person, Senior Advisors included | People |
| `/insights/` and `/insights/<slug>/` | News, research, podcasts and events, with the latest featured and filters by type, practice, specialist and country plus search (filters can be set in the address, for example `/insights/?person=judith-mwangoe`); every insight has its own page (article, key points, authors, report download, episode player, event details). The Media mentions tab (`/insights/?type=media`) lists every media mention; those cards open the original article | Insights, people, media mentions |
| `/careers/` | Careers page with open roles and a short Senior Advisors section | Open roles |
| `/learning-network/`, `/learning-network/thanks/` and `/learning-network/topic-thanks/` | Global South DPI Learning Network: Senior Advisors ("Sign up as a Senior Advisor" goes to the Senior Advisor opening on Careers, /careers/#senior-bench, which applies through Dover), the peer-to-peer DPI exchange for institutions ("Register your institution" first asks "Do you need an invitation letter first?": yes opens the invitation letter page, no the registration page), the quarterly learning sessions (co-led: Open Republic hosts, a member co-facilitates) with a topic form where members choose "I want to learn" or "I want to teach", and a "See network members" button | Open roles, website settings; text and pay figures written in the code |
| `/learning-network/register/` | Registration page for institutions joining the peer-to-peer DPI exchange (Netlify Form); after signing up, visitors land on /learning-network/thanks/. A box at the top offers the invitation letter | Written in the code |
| `/learning-network/invitation-letter/` | Request an invitation letter: who to address it to, the requester's name and email, practice areas and ways of taking part; the letter appears on the page, downloads as a PDF and is emailed (Netlify Form `invitation-letter` plus the `invitation-letter` function) | Written in the code (src/lib/invitation-letter.js) |
| `/learning-network/members/` | Network members: small cards for member institutions and Senior Advisors, with type chips (All, Institutions, Senior Advisors), a Practice filter and search. Every card opens a full profile: an institution's page below, or a Senior Advisor's profile on People | Network institutions, People (Senior Advisors) |
| `/learning-network/members/<slug>/` | One profile per institution: type, country, member since, website, about, practices, workstreams, topics, how they can host exchanges, projects they have supported (Experience entries), other contributions and the contact person; "Our experience with them" when it is also a client or partner with linked experience | Organisations, Experience |
| `/contact/` and `/contact/thanks/` | Contact form (Netlify Forms) and thank-you page | Hubs, website settings |
| `/schedule-a-meeting/` | Find a specialist by topic and language, and book a time | People, hubs, website settings |
| `/privacy/`, `/cookies/`, `/terms/` | Legal pages (privacy notice last updated 1 December 2026, the others 29 November 2026) | Written in the code |
| `/studio/` | The content editor (only once Sanity is connected) | |
| `/comms/` | Open Republic Comms (Toch, 22 December 2026): where the team writes blogs, reports, news, media coverage, podcasts and events, and reads, edits and approves them and the four weekly newsletters before they go out. Sign-in by emailed link; roles owner, comms manager, editor, writer, viewer; owners add colleagues. See "Comms" below. Out of the sitemap and robots.txt | Sanity drafts the weekly tasks leave, Brevo email drafts, Comms' own records |

## Running it on a computer

You need Node.js 22.

```bash
npm install
npm run dev        # http://localhost:4321, reloads as you edit
npm run build      # builds the site into dist/
npm run check:links  # after a build: checks every internal link and image
```

Until a Sanity project is connected, the site reads the content in `src/data/seed/`, which holds the content from the design. Once `PUBLIC_SANITY_PROJECT_ID` is set, it reads from Sanity instead. To build a preview from the seed files anyway, set `CONTENT_SOURCE=seed`.

## Deploying (first time)

### 1. GitHub

Put this folder in a new private repository, for example `openrepublic/website`.

### 2. Sanity

1. Create a project at sanity.io/manage, with a dataset called `production`.
2. Note the **project ID**.
3. Under **API → CORS origins**, add `https://open-republic.co` and your Netlify address (for example `https://openrepublic.netlify.app`), each with **Allow credentials** ticked. Add `http://localhost:4321` if anyone edits locally.
4. Under **API → Tokens**, create a token with **Editor** rights for the one-off content import (step 4). Delete it afterwards.

### 3. Netlify

1. **Add new site → Import from Git**, and choose the repository. The build settings come from `netlify.toml`.
2. Under **Site configuration → Environment variables**, add the variables in the next section.
3. Under **Forms**, turn on **form detection**. Then add an email notification to hello@open-republic.co for the `contact` form.
4. Under **Build hooks**, create a hook called "Sanity publish" and copy its address.

### 4. First deploy and content import

1. Set `SANITY_SEED=true` and `SANITY_WRITE_TOKEN` (the token from Sanity step 4), then deploy.
2. The build loads the design's content into Sanity:
   - people, hubs and website settings are published
   - projects and partners arrive **not cleared**
   - insights arrive as **drafts**, because the design's versions contain placeholders; open roles arrive published
3. Remove `SANITY_SEED` and `SANITY_WRITE_TOKEN` from Netlify, and delete the token in Sanity.
4. In Sanity, under **API → Webhooks**, add a webhook to the Netlify build hook address. Set it to fire on create, update and delete, so the site rebuilds whenever someone publishes.

### 5. Brevo

1. Create three lists: English, French and Portuguese.
2. Create a double opt-in confirmation email template.
3. Create an API key.
4. Put the list ids, the template id and the key in Netlify (next section).

### 6. Plausible

Add the site `open-republic.co` and copy the script address from its installation snippet into `PUBLIC_PLAUSIBLE_SCRIPT_URL`.

Suggested goals:
- the custom event **Newsletter signup**
- a pageview goal for `/contact/thanks/`, which counts contact form messages
- outbound links

### 7. Domain

1. In Netlify, add `open-republic.co` and `www.open-republic.co` as custom domains.
2. In Cloudflare DNS, point them at Netlify as Netlify instructs. Set the records to **DNS only** (grey cloud) so Netlify can issue the security certificate.
3. Add the Google Workspace mail records, and the verification records for Google Search Console and Bing Webmaster Tools, in Cloudflare too.
4. Submit `https://open-republic.co/sitemap-index.xml` to both search consoles.

## Environment variables (Netlify)

| Name | Needed | What it is |
| --- | --- | --- |
| `PUBLIC_SANITY_PROJECT_ID` | Yes | Sanity project ID (not secret) |
| `PUBLIC_SANITY_DATASET` | Yes | `production` |
| `SITE_URL` | Yes | `https://open-republic.co` |
| `BREVO_API_KEY` | Yes | Brevo API key (secret) |
| `BREVO_DOI_TEMPLATE_ID` | Yes | Id of the Brevo double opt-in template |
| `BREVO_LIST_EN`, `BREVO_LIST_FR`, `BREVO_LIST_PT` | Yes | Brevo list ids for each language |
| `BREVO_LIST_MOVING_MONEY`, `BREVO_LIST_IDENTITY`, `BREVO_LIST_DIGITAL_CITIZEN`, `BREVO_LIST_OPEN_ECONOMY` | No | Brevo list ids for the four weekly newsletters; default to 8, 9, 10 and 11 |
| `CONTACT_SENDER_EMAIL` | Yes | Sender for messages routed to a person, verified in Brevo (for example `website@open-republic.co`) |
| `CONTACT_SENDER_NAME` | No | Defaults to "Open Republic website" |
| `CONTACT_CC_EMAIL` | No | Copies every routed message to this address, for example `hello@open-republic.co` |
| `LETTER_COPY_EMAIL` | No | Sends a blind copy of every invitation letter to this address, for example the Partnership Lead |
| `LETTER_REPLY_TO` | No | Where replies to the invitation letter email go (default `hello@open-republic.co`) |
| `BREVO_REDIRECT_URL` | No | Page after confirming; defaults to `/insights/?subscribed=1`, which thanks them |
| `PUBLIC_PLAUSIBLE_SCRIPT_URL` | Yes | Script address from Plausible's snippet |
| `PUBLIC_PLAUSIBLE_DOMAIN` | No | Only for Plausible's older snippet, instead of the line above |
| `SANITY_SEED`, `SANITY_WRITE_TOKEN` | First deploy only | Loads the design's content into Sanity; remove afterwards |
| `SITE_PUBLIC` | At launch | Set to `true` to switch off the private preview gate (see below) |
| `SHEETS_WEBHOOK_URL` | No | Web app address of the Google Sheet "Open Republic website submissions" (secret); every form submission and newsletter sign-up is copied there, one tab per form |
| `PAUSE_HOOK_BUILDS` | No | Set to `true` before publishing many Sanity documents at once. Builds started by Sanity publishes then stop straight away and show as failed, which uses no deploy credits; builds from GitHub pushes still run. Delete it afterwards and publish once more (or push) to build everything in one deploy. A file named `HOOK_BUILDS_PAUSED` at the root of the repository does the same |

### Copies of submissions in Google Sheets

Netlify keeps every form submission (Netlify > open-republic > Manage > Forms). A copy of each also goes to the Google Sheet "Open Republic website submissions" in tochukwu@open-republic.co, with tabs Contact, Institution registrations, Learn or teach topics, Invitation letters, Policy Retainer and Newsletter sign-ups (email, language, where they signed up and the newsletters they chose) (`netlify/lib/sheets.mjs`, called from `submission-created` and `subscribe`). The sheet's Apps Script (`scripts/google-sheet-submissions.gs`, limited to that one sheet) is deployed as a web app; its address is the secret `SHEETS_WEBHOOK_URL`. Columns follow the order in `sheets.mjs`; a new form field gets a new column on the right. Visitors' IP addresses and browsers are not copied.


### Private preview gate

Until launch, `netlify/edge-functions/private-preview.js` keeps the site private: only visitors who open the secret preview link (`https://open-republic.co/?access=<key>`) can see it, and a cookie remembers them on that browser for 90 days. Everyone else gets a "coming soon" page, and search engines are asked not to index anything. Comms (`/comms/` and `/api/comms/`) is let through since 29 December 2026: it has its own sign-in, and colleagues who are invited have not opened the preview link. Policy Atlas Studio (`/atlas/` and `/api/atlas/`) is let through since 30 December 2026, for our team only: without the preview link there is no sign-up, and only people with access get a sign-in link. The key is held by Tochukwu; only its SHA-256 hash is in the code. To launch, set `SITE_PUBLIC=true` in Netlify and redeploy, or delete the file.

Secrets go only into Netlify, never into the code.

## How the forms work

**Contact form.** A Netlify form named `contact`, with a hidden spam trap. Messages appear in Netlify under **Forms** and are emailed to whoever is set in the notification. The form asks "Who would you like to reach?", listing each person's name and role from the People entries. If the visitor picks a person who has an email address in Sanity, `netlify/functions/submission-created.mjs` emails the message to that person through Brevo, with Reply-To set to the visitor, so they can answer directly. The browser sends only the person's web address, and the function looks up the email itself, so the form cannot be used to send mail anywhere else. "Our team", or a person without an email address, goes to the general inbox through Netlify's notification. A link such as `/contact/?to=betty-chiwayu` opens the form with that person already chosen. In Brevo, verify the sending domain (Senders, domains and dedicated IPs: add open-republic.co and its DNS records in Cloudflare) so these emails are delivered.

If someone ticks "Send me news and insights", `netlify/functions/submission-created.mjs` adds them to Brevo in their chosen language. Brevo first sends them a confirmation email.

**Learning Network registration.** A Netlify form named `learning-network` on its own page, /learning-network/register/ (the "Register your institution" buttons on the Learning Network page and the members page open it), with the same spam trap. Institutions give their name, country, type, website (required; any text is accepted, it does not have to be a web address), contact person, job title, email (required), phone or WhatsApp (optional), the practice areas they can share experience on (the five practices), how they can host exchanges, a message and, optionally, whether we may show the contact person's name and job title on their profile (`show_contact`). Submissions appear in Netlify under **Forms**; set an email notification for this form too (for example to business@open-republic.co). Visitors land on /learning-network/thanks/, which reads: "Thank you for signing up. We will be in touch as soon as possible. Our Partnership Lead will contact you within 48 hours." Someone needs to own that 48-hour promise. Nothing is published automatically: the Partnership Lead checks each registration and enters it in Sanity (see "From sign-up to the members page" below).

**Invitation letters (Toch, 1 December 2026).** Some institutions need a formal invitation before their leadership approves registering. Every "Register your institution" button on the Learning Network and members pages first opens a pop-up, "Do you need an invitation letter first?" (src/components/RegisterAsk.jsx; without scripts the button simply opens the form): **Yes, I need an invitation letter** opens /learning-network/invitation-letter/, **No, go ahead and register** opens the registration form. The registration page also has a "Need an invitation letter first?" box. On the letter page the visitor gives the name and job title of the person to address it to, the institution and country, their own name and email, and ticks the practice areas and ways of taking part that apply. "Create my letter" then:
- builds the letter in the browser and shows it on the page, with **Download the letter (PDF)** (on Open Republic letterhead, one A4 page, Montserrat, with a reference such as OR/LN/2026/K7Q2M);
- records the request as a Netlify form named `invitation-letter` (with the reference), so set an email notification for it in Netlify (for example to the Partnership Lead);
- asks the `invitation-letter` function (/api/invitation-letter) to email the same letter, as a PDF attachment, to the address they gave, through Brevo. It needs `BREVO_API_KEY` and `CONTACT_SENDER_EMAIL` (as for the contact form); `LETTER_COPY_EMAIL` adds a blind copy. The function rebuilds the letter from the fields, so only Open Republic's own wording can be sent. If the email cannot be sent, the page says so and the visitor keeps the download.
The wording, the signatory (Tochukwu Egesi, Managing Partner) and the ways of taking part are in **src/lib/invitation-letter.js**; the letter carries his signature from public/images/letter/signature-tochukwu-egesi.png (navy on a transparent background; replace the file to change it); the layout is in src/lib/invitation-letter-pdf.js and the fonts in public/fonts/letter (Montserrat, SIL Open Font License). Edit the wording there: the page, the PDF and the email all follow it. The letter says membership is free, that the institution chooses what it takes part in, that peer exchange is paid up to US$5,000 per assignment, and that the Partnership Lead replies within 48 hours of registration; keep it in line with the Learning Network page if those change.

**Learning session topics.** A Netlify form named `learning-topics` in the quarterly learning sessions section. Members first choose "I want to learn" or "I want to teach" (`learn_or_teach`: `Learn` or `Teach`), and the form is worded for that choice (plain CSS, no scripts). Fields: name, institution, email, the practice area (`practice_area`, one of the five practices), the workstream (`workstream`, one of the six), the topic (`topic`), what they want from the session or, for a topic offered, the experience they would share (`message`), and, for a topic offered, who would co-facilitate it (`cofacilitator`). The sessions are co-led: Open Republic hosts and a member co-facilitates, so an offer to teach is an offer to co-facilitate. Set an email notification for it in Netlify too. Visitors land on /learning-network/topic-thanks/.

**Launch welcome.** On a visitor's first page view a pop-up welcomes them to the new firm and shows four ways to be part of it: apply for a job, join as a Senior Advisor, register an institution (the three paid ones are marked) and talk to us about a project. Closing it is remembered in that browser. The "Be part of it" button in the bar at the top of every page opens it again. Both are switched off with **Show the launch welcome** in Website settings once the launch period is over (`src/components/WelcomeModal.jsx`; Plausible event "Launch welcome" records which option people choose).

**Policy Retainer sign-up (Toch, 14 December 2026).** A Netlify form named `policy-retainer` at the end of /what-we-do/policy-retainer/, with the same spam trap. Fields: the plan (`plan`: Policy Tracker (free), Policy Advisory (US$55,000 a year), Policy Engagement (US$70,000 a year) or Not sure yet; the plan buttons on the page tick it), name, job title, organisation, type of organisation (`type`), work email, phone or WhatsApp (optional), region, countries to track (up to two for the free plan), policy areas (`areas`, tick boxes), message and consent. Visitors land on /what-we-do/policy-retainer/thanks/. Each submission is copied to the "Policy Retainer" tab of the submissions sheet (the Apps Script adds the tab the first time). Set an email notification for this form in Netlify (for example to business@open-republic.co or whoever runs the retainer).

**One motif, the cut marks (Toch, 29 December 2026).** The website carries the motif of the brand guidelines (slide 22) and no other pattern. The drawing is `public/images/patterns/cut-marks.svg`; `src/styles/cut-marks.css` places it. Use `<div className="dp-wide or-marks" aria-hidden="true" />` at the right of a page's navy top, and `or-marks or-marks-panel` in place of a missing photo. The marks keep one size, are never cut off, and never sit behind text. The share cards in `public/images/og/` draw the same marks (`scripts/share-cards/make.py`).

**Newsletters pages.** /insights/newsletters/ lists the four weekly newsletters (like a news site's newsletters page): each card has the newsletter's name, practice, tagline and scope, its latest edition, a Subscribe button and a link to its own page. The page also explains what every edition holds, shows the three latest editions and offers "Subscribe to all four". Each newsletter has a page at /insights/newsletters/<key>/ (moving-money, identity-this-week, digital-citizen, open-economy) with an email box, the latest edition, what every edition holds, every earlier edition, the topics it covers, its practice and the other three newsletters. Names, taglines, scope, topics and colours are in `src/lib/newsletters.js`; editions come from Sanity (below), so nothing needs editing when an issue is published. Every Subscribe button opens the same sign-up as the footer (email, language, newsletters, confirmation; `src/components/SubscribeDialog.jsx`) with that newsletter already ticked. The sheet copy records where people signed up (for example "Moving Money page" or "Newsletters page (Subscribe to all four)"). Links to the newsletters page: the Insights page hero, its Newsletters tab and sign-up band, issue pages (breadcrumb, editions box, Subscribe) and the footer.

**Newsletter issues on Insights.** Each issue of the four weekly newsletters is an Insight of type Newsletter (label: the newsletter's name), under the Newsletters tab on the Insights page and on its newsletter's page, with its own page at /insights/<newsletter>-<week>/: the lead story, the news by category, our projects and events, links to the newer and previous editions, and a Subscribe box for that newsletter. The edition line ("Issue 3 · 7 to 13 December 2026") is read from the issue's first paragraph, as newsletter.py writes it. The weekly newsletter task saves each issue in Sanity as a draft with the id newsletter-<area>-<Monday's date>; a daily task publishes it once the Brevo campaign has been sent, which rebuilds the site.

**Newsletter sign-up.** In the footer and on the Insights page. Visitors enter their email address, choose a language (English, Français or Português), then tick one or more of the four weekly newsletters, each shown with its practice: Moving Money (Payments and transaction banking), Identity This Week (Identity), Digital Citizen (Digital government) and Open Economy (Open Economy). The newsletters are listed in `src/lib/newsletters.js`. Subscribe posts the email, language and newsletters to `/api/subscribe` (`netlify/functions/subscribe.mjs`), which asks Brevo to send the confirmation email; once they confirm, Brevo adds them to their language list and to one list per newsletter (Brevo lists 8 Moving Money, 9 Identity This Week, 10 Digital Citizen, 11 Open Economy, set in `netlify/lib/brevo.mjs` and changeable with the `BREVO_LIST_MOVING_MONEY`, `BREVO_LIST_IDENTITY`, `BREVO_LIST_DIGITAL_CITIZEN` and `BREVO_LIST_OPEN_ECONOMY` variables). After Subscribe, the popup shows a "Sign-up complete" confirmation while Brevo sends the confirmation email. The weekly newsletter campaigns are sent to those lists, and each email's "Choose your newsletters" link opens the Brevo form "Open Republic newsletter preferences", where subscribers change their newsletters. The weekly newsletters are written in English for now, and the sign-up says so to anyone who picks French or Portuguese. The "Contact" form's "Send me news and insights" box still adds people to their language list only. Without the Brevo settings, the form shows a polite error rather than failing silently.

## Editing content (Sanity Studio at /studio)

- **Projects:** tick **Cleared for publication** only when the client and team have agreed. Only cleared projects appear on the site, in the counts and on the map.
- **People:** each person's **Email address** powers the "Copy email" button on their profile (until an address is entered, the button copies the general address from Website settings) and delivers contact form messages addressed to them. Toch's entry uses tochukwu@open-republic.co as a test address; change it to his Open Republic address before launch.
- **People:** each person needs:
  - a hub
  - a square photo
  - their **Booking page link** (their Google Calendar booking page)
  - their **Email address**

  Without a booking link, the "Schedule a meeting" buttons go to the contact page. On the meetings page, **Languages** drive the meeting-language filter, and "Talk to me about" is built from the **Practices** ticked for them in the first tab of their entry (the five practices and Presidential delivery; tick the one they lead first, and tick them all for someone who works across the whole firm). Their profile shows the same practices. **Countries they have worked in** adds countries to the homepage map.
- **Adding a team member:** create a People entry with the fields above, a title, a short intro, two bio paragraphs, education and practices (shown on the profile). The People grid, About photo row, meetings page, contact form list and the "Based here" line on their hub follow automatically. Then add them to the team of each project they worked on. Chinonso Ezebuiro (Senior Associate, Lagos) was added this way on 30 November 2026; his photo is from LinkedIn and his booking link and email address are still to come. The About photo row fits up to about seven people on one line; beyond that it wraps.
- **Experience highlights on profiles:** come from the Projects (shown on the site as Experience). On a project's team, tick **Show first in their Experience highlights** next to a person. Their profile shows four projects with their role: the ticked ones first, then the next ones in the order of the Experience page. **See all experience** opens the Experience page filtered by that person (`/experience/?staff=<slug>`). Only cleared projects appear.
- **Latest insights on profiles:** the four newest Insights where the person is an author. Until they have one, the list under the heading is empty.
- **Clients and partners (Organisations):** every client, partner and Learning Network institution is one **Organisation** entry (Toch, 1 December 2026). Under **Relationship**, tick all that apply: **Client**, **Partner**, **Global South DPI Learning Network member**. For example, a central bank we worked for that also joins the network is one entry with Client and Learning Network member ticked: it is listed once on the Clients and partners page, in its group, marked "Learning Network member", never twice. Tick **Cleared for publication** once the organisation agrees to be named. A client or partner appears on the Clients and partners page and in the homepage strip only once at least one cleared experience entry is linked to it; a Learning Network member always appears. **Group** decides where it sits on the page. The site shows organisations by name only, with no logos or initials badges, so no logo approvals are needed. **Show in the homepage Clients and partners strip** controls the scrolling strip. Starting content: the 23 organisations with experience are ticked as Client; check each and tick Partner where that fits better.
- **Linking experience to clients and partners:** on an experience entry, add the organisations under **Clients and partners**. Each one then lists the entry on its own page (`/partners/<web address>/`), and the entry links back to it. In the Studio, open **Clients and partners**, pick an organisation, then **Experience with this organisation** to see its entries or add a new one already linked to it. An organisation's page appears once it has at least one cleared entry; until then its card on the Clients and partners page is not clickable.
- **Specialists or team:** entries delivered "by our specialists, in previous roles" show their people as **Specialists**; Open Republic's own work shows **Our team**.
- **Insights:** choose a type (News, Research, Blog, Podcast or Event). A blog is a personal, first-person post by one of the team. Every insight has its own page. Fill in:
  - the summary, the article and, optionally, three to five **Key points**
  - **Practice** and **Countries or regions**, which feed the Practice and Country or region filters on the Insights page (the Staff filter uses the authors)
  - **Authors, hosts or who you will meet**: shown as "Written by", "About the author" (blogs), "Hosted by" or "Who you will meet", linking to profiles
  - Research: attach the **Report (PDF)** for a download box
  - Podcast: **Episode**, **Length**, **Guests**, an **Audio file** (plays on the page) and/or **Listen on** links, or a **Link elsewhere** to the episode
  - Event: **When**, **Time**, **Where**, **Format** and, in **Link elsewhere**, the event website or registration page; the page offers "Book a meeting at the event"

  Without a picture, the page shows our motif, the cut marks. The design's six insights arrive as drafts with draft text and [placeholders] to finish.
- **Insights in Sanity, and where each field shows.** The Studio splits Insights into All, News, Research, Blogs, Podcasts and Events; each insight's fields are in five tabs that follow the page from top to bottom.

  | Tab and field | Where it appears |
  | --- | --- |
  | Content: Title, Type, Label | Card and page header ("Research · Payments"); Type also sets the tab on the Insights page, and tabs with nothing published are hidden |
  | Content: Date, Summary | Card and page header; newest first. Summary is required (it is on every card) |
  | Content: Key points (up to five) | Box above the article: "Key points", "In this episode" (podcast) or "Talk to us about" (event) |
  | Content: Article | The page body: paragraphs, headings, quotes, lists, links and pictures (each picture needs a description; caption optional) |
  | People: Authors | "Written by", "About the author" (blogs, first author also opens the post), "Hosted by" or "Who you will meet"; names on the card; the Staff filter. A blog needs an author |
  | People: Guests | Podcasts: under the host |
  | Podcast, event or report | Podcast: episode, length, audio file (plays on the page), "Listen on" buttons. Event: event date (after it passes, the page says the event has taken place and stops offering meetings), when, time, where, format. Research: report PDF ("Download the report"). Link elsewhere: event website, the episode on a podcast host, or "Read the original" for news, research and blogs published elsewhere |
  | Picture and card: Feature at the top | The large item above the filters (else the newest) |
  | Picture and card: Picture, Link text | The picture beside the title on the page (16:10), cropped around the hotspot you set; the cut marks when there is no picture; the card's link text |
  | Filters: Practice, Countries or regions | Practice tag on the card; the Practice and Country or region filters (a filter is hidden until something uses it) |
  | Website settings: Insights page heading and introduction | The top of the Insights page |

  Publishing in the Studio rebuilds the site through the Netlify build hook, so changes appear within a minute or two.
- **Media mentions:** each Media mention (publication, logo, headline, link to the article, date published) is an article that mentioned Open Republic. In the Studio they sit under **Insights > Media mentions**.
  - The strip near the bottom of the homepage and About shows the newest four, with **See more media mentions**, which opens the Insights page on its **Media mentions** tab (`/insights/?type=media`).
  - On the Insights page every mention is a card in the list (in **All** and in **Media mentions**), with the publication's logo, "Media mention · Publication", the headline, month and year and "Read on Publication". It is never the featured item.
  - Every mention card opens the article where it was published, in a new tab.
  - Optional: **One line on the article** (shown on the Insights card), and under Filters **Specialists featured or quoted**, **Practice** and **Countries or regions**, which make the mention show up under those filters.
  - Each card leads with the publication's **logo**, in place of its name: upload the official file (from the publication's press or brand page; SVG, or PNG with a transparent background). Until a logo is added the card shows the name, and the Studio shows a reminder. Untick **Show on the website** to hide one. With none published, the strip and the tab disappear.
  - The four placeholders arrive as drafts: replace them with real articles (TechCabal first) and publish, or delete them.
- **Open roles (Careers):** every application goes through Dover (https://jobs.dover.com/open-republic), where candidates upload their CV, tick the capability checklist for the role and apply. Each role has a title, one or two lines, practice or team, location, order and its **Dover job link** (the job posting). The **Careers page (Dover)** link in Website settings drives the "See all roles" button beside "Join us" (hidden until it is set) and is used by any role without its own link; with neither, it shows "Applications open soon". Tick **Open application** for the highlighted card below the list ("Show us what you can do"), for exceptional people who have not seen a role that fits; link it to the open application on Dover, which asks for evidence of what makes them exceptional. With no roles published, the page says so.
- **Senior advisor bench (Careers):** the "Senior advisor bench" section after the open roles (/careers/#senior-bench) explains who the bench is for and how it works; its text is written in the code (dpweb/scripts/careers_roles.py, the BENCH section). Its "Apply as a Senior Advisor" button uses the Dover job link of the open role whose title contains "Senior Advisor", else the careers portal link in Website settings; with neither, it shows "Applications open soon". Keep the role titled "Senior Advisor" so the button finds it. The "Sign up as a Senior Advisor" buttons on the Learning Network and members pages link to this section; "Join as a Senior Advisor" on the People page links to the Senior Advisors section of the Learning Network page.
- **Learning Network in the Studio:** **Learning Network > Network institutions** (the Organisation entries ticked as network members; **New** there starts one with that box ticked) and **Learning Network > Senior Advisors** (also under **People > Senior Advisors**). The same entries are under **Clients and partners**.
- **Network institutions:** an **Organisation** with **Global South DPI Learning Network member** ticked: a card on /learning-network/members/ and its own profile page at /learning-network/members/<web address>/, and a card on the Clients and partners page. Ticking it opens four more tabs whose fields follow the sign-up form:
  - **Organisation tab (shared):** name, web address, group, **Country or region** (needed for a member), cleared for publication, homepage strip, order.
  - **Learning Network:** type of institution, website (any text; when it looks like a web address, such as www.example.org or https://..., the profile shows "Visit their website"), member since (shown as month and year), one line on their experience (the members card, under the name on the profile, and the Clients and partners card when there is no selected work), about the institution (one or two paragraphs).
  - **What they can share:** practices (the five practices; these drive the Practice filter), workstreams, topics they can share (short lines) and how they can host exchanges.
  - **Contact person:** name, job title, email, phone or WhatsApp. Tick **Show the contact person's name and job title** only if they agreed on the sign-up form (`show_contact`); tick **Also show their email address and phone number** only with their written agreement. Otherwise the profile says to talk to us and we will put people in touch.
  - **Projects and contributions:** **Projects they have supported** (Experience entries they contributed to as a peer exchange partner; only cleared entries show) and **Other contributions to the network** (for example "Co-facilitated the learning session on instant payment oversight, March 2027").
- **Senior Advisors:** a Senior Advisor is a **People** entry with **Role** set to **Senior Advisor** (use **New Senior Advisor** in the Senior Advisors list, which sets it). Fill in the same fields as for the team (photo, intro, further paragraphs, education, practices, languages, LinkedIn) plus **Country they are based in** (in place of a hub) and **One line on their experience** (the members card). They appear in the "Our Senior Advisors" section on /people/, on the members page, and with a profile page like the team's, with a line linking to the network. They are left out of the About photo row, the meetings page, the contact form list and the homepage map. Their **Practices** drive the Practice filter on the members page. Senior Advisor profiles have no "Schedule a meeting" or "Copy email" buttons, whatever is entered (Toch, 1 December 2026); people reach them through Open Republic. Without a photo, a plain placeholder shows.
- **From sign-up to the members page:** an institution signs up on /learning-network/register/; Netlify emails the registration to the address set for the `learning-network` form; the Partnership Lead contacts them within 48 hours and, once they are accepted, creates it in Sanity from the registration (**Learning Network > Network institutions > New**, or, if the organisation is already there as a client or partner, opens that entry and ticks **Global South DPI Learning Network member**), ticks **Cleared for publication** and publishes it. The card and the profile page appear within a couple of minutes. A Senior Advisor applies through Dover (the Senior Advisor opening); once accepted and their profile is agreed, create them as a **Senior Advisor** in People. Placeholder institutions and Senior Advisors show until Sanity is connected; in the Studio the institutions arrive not cleared and the Senior Advisors as drafts, to replace or delete. With no members published, the members page says the first members are joining now.
- **Hubs:** city, country, map position and time zone. The homepage heading and map, the About "Hubs" figure and the Contact hub list follow the Hubs collection automatically; the Careers ("Our team works from our nine hubs") and People ("across nine hubs") wording is fixed text to update if the number of hubs changes. Hubs drive the map markers, the hub lists and the city shown on each meetings card.
- **Website settings:**
  - contact email (general enquiries: hello@open-republic.co)
  - project enquiries email (business@open-republic.co), shown as "Project enquiries" on the Contact page
  - phone number, in international format with the country code (for example +971 4 123 4567): shown under "Other ways to reach us" on the Contact page with "Call us" (opens the phone dialler) and "WhatsApp us" (opens a WhatsApp chat with "Hello Open Republic," already typed); hidden until set. Untick "This number takes WhatsApp messages" to show the call button only
  - LinkedIn company page (the LinkedIn links stay hidden until this is set)
  - the "Book an introduction" link: the Business Services Lead's calendar booking page (Website settings, "Book an introduction: Business Services Lead's calendar"); until it is set, the button opens the contact form
  - other countries for the map

Every publish triggers a rebuild, and the change is live within a couple of minutes.

## Before launch

- Switch off the private preview gate: set `SITE_PUBLIC=true` in Netlify, redeploy, and set the Netlify visitor access to public. Then take the line about "Coming soon" out of the guide to Comms (`src/lib/comms/guide.js` and the three Google Docs).
- Clear each project and partner for publication (they start uncleared).
- Replace the placeholder insights ([SHOW NAME], [PARTNER NAME], [EVENT NAME], [DATE]) and publish the real ones.
- Add the real media mentions (Media mentions) with their links and dates; the placeholders are drafts and do not appear once Sanity is connected.
- Careers on Dover (20 December 2026): the seven roles are live on https://jobs.dover.com/open-republic, all remote and open globally, in two sections (Consulting, and Business services and operations); each open role in Sanity links to its Dover posting. Roles, descriptions and the capability checklists are managed in Dover (app.dover.com); keep the Sanity roles in step when a role is added or closed.
- Add the firm's phone number (calls and WhatsApp) in Website settings, and set up that number on WhatsApp Business with a business profile and an automatic greeting.
- Add booking links for Betty, Judith, Alexandra, Ashish and Monica, and the Business Services Lead's calendar for "Book an introduction" (Website settings).
- Add each person's email address (Tochukwu's is already set: tochukwu@open-republic.co).
- Add the LinkedIn company page.
- Set the email notifications for the `learning-network`, `learning-topics`, `invitation-letter` and `policy-retainer` forms in Netlify,  and name the Partnership Lead who answers institution registrations within 48 hours, and who plans the quarterly learning sessions.
- Add the real network institutions and Senior Advisors once they agree to be listed, and delete the placeholders (six institutions under Learning Network, three Senior Advisors under People).
- Confirm the published pay figures (Senior Advisors US$500 a day; peer exchange up to US$5,000 per assignment). They are written in the code: the Learning Network page, the Careers Senior Advisors section and the launch pop-up.
- Replace LinkedIn photos with proper headshots.
- Confirm governing law in the Terms (set to Mauritius) and the operating entity.
- The footer reads "© 2027 Open Republic", matching a January 2027 opening.

## Comms (/comms/)

Each weekly newsletter task leaves two drafts: a Brevo email campaign and a Sanity draft page (`drafts.newsletter-<area>-<Monday>`). Comms puts both in front of a person before anything goes out. Nothing on the website links to /comms/ (Toch, 22 Dec 2026: the team keeps the address themselves); it is left out of the sitemap, disallowed in robots.txt and marked noindex.

- **Two approvals** (Toch, 29 Dec 2026: "it goes to the practice lead for approval ... and then it goes to the comms manager for approval and publication. The comms manager needs to see anything before it leaves"). The practice lead approves first, which publishes nothing; the comms manager gives the final approval, which publishes. Either can change it or ask for changes. It goes straight to the comms manager when the lead wrote it, cannot sign in, or there is none. An owner gives the final approval while there is no comms manager. A comms manager or owner who wrote something can publish it only after a practice lead approved it. A change by its authors or an editor after the lead's approval, and changes the comms manager asks for, go through the lead again; the comms manager's own edits do not. When someone is away, a comms manager can go ahead without the lead and an owner without either: they tick that they do, and whoever was left out gets an email. The rules are in `src/lib/comms/steps.js`, shared by the server and the pages.
- **A stand-in for the comms manager** (Toch, 29 Dec 2026: "if the comms manager is away - the comms manager can designate or the owner can redesignate that role"). On the Team page the comms manager chooses someone with access and the days (Kenya's), or an owner does; an owner can choose someone else at any time. On those days the stand-in gives the final approval and can do what a comms manager can, except choose another stand-in. The comms manager can still approve if they are back early. What the stand-in wrote themselves, without a lead's approval, goes to an owner. Everyone it concerns gets an email, on the first day and after the last one too (`netlify/lib/comms-standin.mjs`, stored in `comms.team` as `standIns`).
- **The guide** (29 Dec 2026): "How to use Comms" for everyone who uses it is at `/comms/#/guide`. Its words are in `src/lib/comms/guide.js`. The same guide is a Google Doc in the shared drive (05 Marketing and communications, with copies in 06 Brand and templates > 04 Writing guideline and 09 People > 03 Onboarding), and slide 48 of the onboarding pack sums it up. When Comms changes, change the guide in all of these places.
- **Write something** (29 Dec 2026): blogs with several authors, reports with their PDF, our own news, media coverage, podcasts and events, each a Sanity draft until its final approval (`src/lib/comms/pieces.js`, `netlify/lib/comms-pieces.mjs`). A blog and a report must name the practice they speak to.
- **To approve** lists what waits, and says whether it is with the practice lead or the comms manager. Each issue shows the email exactly as Brevo has it (computer and phone widths, with the subject and preview line), the website page, checks (headline length, links, dates in the week, events already over, the right Brevo list, em dashes) and its activity (comments, change requests, edits, approval).
- **Edit** changes the headline, subject, preview text, story (bold and links), news, projects, events and the photo. **Change the photo** uploads one from the computer (made smaller in the browser, at most 2,400 pixels across and 4 MB, into the website's Sanity picture library) or picks a wide one already there; the editor sets its description, credit and the point that stays in view when it is cropped (2:1 in the email, 3:1 on the page), and saving writes the description and credit to the picture itself, as the website reads them from there. Saving re-makes the email in Brevo and the draft page in Sanity from the same layout the weekly kit uses (`src/lib/comms/newsletter.js`, a port of newsletter.py; `node scripts/comms/test-render.mjs newsletter.py [issue.json...]` checks they match), so the two never drift apart. Nothing is published or sent by saving.
- **Approve and publish** publishes the page (one website build, from the Sanity publish hook) and sends the email now, schedules it (Kenya time, at least 10 minutes ahead), or leaves it for later. If Brevo refuses, the page stays published and the issue says the email did not go, with a button to try again. A scheduled email can be stopped.
- **Ask for changes**, **Set aside** and **Bring back** keep issues moving without publishing. **Email me a test** uses Brevo's test send (the address must be a Brevo contact).
- **Leads** (Toch, 22 Dec 2026): each newsletter has a lead from the Open Republic team on the website (Sanity person documents): Moving Money Judith Mwangoe, Identity This Week Ashish Chakrabarti, Digital Citizen Tochukwu Egesi, Open Economy Monica Fluke by default; owners change them on the Team page (kept in `comms.team`, field `leads`), and an owner or comms manager can give one issue its own lead. The lead edits and approves their newsletter first, whatever their role; the comms manager then publishes and sends it. The hourly email goes to each issue's lead, or to the comms manager when the lead cannot sign in.
- **Roles**: viewer (reads, comments), writer (also writes), editor (also edits anything), comms manager (stored as `approver`: also gives the final approval, publishes and sends), owner (also chooses the leads and adds people). `COMMS_OWNERS` (default tochukwu@open-republic.co) are always owners. Invitations email a sign-in link that works for 7 days; sign-in links work for 30 minutes; sessions last 30 days.
- **Every hour** (`netlify/functions/comms-digest.mjs`) whoever approves it first gets one email when a new issue is waiting. `COMMS_NOTIFY=off` stops it.
- **Code**: page `src/pages/comms/index.astro` and `src/components/comms/`; API `netlify/functions/comms.mjs` on `/api/comms/*`; rules `netlify/lib/comms-core.mjs` and `comms-pieces.mjs`; sign-in, Sanity and Brevo `netlify/lib/comms.mjs`.
- **Storage**: comments, approvals and the team are Sanity documents with ids starting `comms.` in the production dataset. Ids with a dot are private (only token requests can read them), and `scripts/build-guard.mjs` stops the website builds their changes would start.
- **Settings**: none new. Comms uses `ATLAS_SANITY_TOKEN` and `ATLAS_SESSION_SECRET` (or `COMMS_SANITY_TOKEN` and `COMMS_SESSION_SECRET` if set), `BREVO_API_KEY` and `CONTACT_SENDER_EMAIL`.
- **Tests**: `node scripts/comms/test-api.mjs` (newsletters, the team), `node scripts/comms/test-pieces.mjs` (everything else) and `node scripts/comms/test-standin.mjs` (standing in for the comms manager) run the API end to end against stand-ins for Sanity and Brevo (`scripts/comms/fake-backend.mjs`, needs groq-js, which comes with the sanity package).

## Where the code lives

- `src/pages/`: one file per address.
- `src/components/pages/`: the page designs, converted from the design canvas. They are now maintained here.
- `src/components/Header.jsx`, `Footer.jsx`: the shared header (its mobile menu works without JavaScript) and footer (with the newsletter form).
- `src/lib/content.js`: reads Sanity (or the seed files) and shapes the content for each page.
- `src/lib/taxonomy.js`, `src/lib/countries.js`: fixed lists shared by the site and the Studio (practices, including presidential delivery for people, workstreams, partner groups, country names that the map understands).
- `sanity/schemaTypes/`, `sanity.config.js`: the content model and the Studio.
- `netlify/`: the newsletter function and the contact form hook.
- `src/data/seed/`: the content from the design.
- `public/`: images, icons, `robots.txt`.

## Testing the Sanity path without a Sanity project

`node scripts/test-sanity-shape.mjs` builds a sample dataset shaped like the Sanity documents (from the seed files plus a picture with a hotspot, a picture inside an article, a report, a past event, a link to an original and a podcast audio file), runs the site's real GROQ query over it and saves the result. Then `SANITY_FIXTURE=.sanity-fixture.json PUBLIC_SANITY_PROJECT_ID=test npm run build` builds every page, and the Studio, from that result.
