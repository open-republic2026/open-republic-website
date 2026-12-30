# Policy Atlas tracker: the brief for the daily run

A scheduled Claude task reads this file every morning and keeps Policy Atlas current: policy news, new policy
matters, stage changes and events, for all 54 African countries and their regional bodies (Toch, 30 December 2026), so
that a client who chooses a country sees everything tracked there so far. It writes to the private Sanity dataset
`atlas` in project `y30kjbe0` (Sanity connector). It never touches clients' accounts or requests.

## How it publishes (Toch, 20 December 2026)

- **News and events go live at once** (published documents).
- **New policy matters and changes to existing ones wait for the team** for the first month after launch: write them
  as drafts (`drafts.<id>`), which clients never see; the team approves, edits or discards them on the Review page of
  Policy Atlas Studio (https://open-republic.co/atlas/). From `APPROVAL_UNTIL` on, publish matters and changes
  straight away too.
- `APPROVAL_UNTIL`: set to launch day plus one month when Policy Atlas launches. Until it is set, treat every
  matter change as a draft.

## Each run

1. **Markets.** All 54 countries and the regional bodies are tracked, on two rhythms, so that every place is checked
   and the run stays within its limits:
   - **Every day:** the places clients follow (published `atlasOrganisation` where `active != false`: the union of
     `countries` and `blocs`, and of `topics`), and the regional bodies.
   - **Every seven days:** all the others, a group a day by the weekday of the run. Monday: BI, KM, DJ, ER, ET, KE, MG,
     MU. Tuesday: RW, SC, SO, SS, SD, TZ, UG, AO. Wednesday: BW, LS, MW, MZ, NA, SZ, ZA, ZM. Thursday: ZW, CM, CF, TD,
     CG, CD, GQ, GA. Friday: ST, DZ, EG, LY, MR, MA, TN, BJ. Saturday: BF, CI, CV, GM, GH, GN, GW, LR. Sunday: ML, NE,
     NG, SN, SL, TG. For these, look back over the eight days before the run.
   Countries are ISO codes; regional bodies use the codes in `src/lib/atlas/taxonomy.js` (`AFRICA`, `EAC`, `COMESA`,
   `IGAD`, `SADC`, `ECOWAS`, `WAEMU`, `AES`, `CEMAC`, `ECCAS`). A run can open about 100 web pages an hour: search
   first, then open only the pages it needs, and do client places before the day's group.
2. **What is already there.** Query matters (`atlasIssue`, with drafts), news and events, with their `url`s and
   titles, so nothing is added twice. For the daily places, the newest news `date` is where this run starts.
3. **Search** each market for policy news since then: the central bank, ministries of finance and ICT, the
   communications regulator, the data protection authority, the competition authority, the capital markets
   authority, the revenue authority, parliament, the regional body's secretariat, and the business press. Open
   every page you take a fact from; a search snippet is not a source.
4. **News.** One `atlasNews` per story (id `atlas-news-<slug>`): `title`, `date` (the story's), `jurisdiction`,
   `publisher`, `url`, `summary` (two or three plain sentences of what happened, with numbers and dates), `topics`,
   `sectors`, `mentions` (companies it names), `matters` (references, with `_key`, to published matters only).
   Publish it.
5. **New matters.** When a story is about a law, regulation, strategy, guideline, consultation, licensing round,
   court case or tax not yet in Policy Atlas, write a matter (id `atlas-issue-<slug>`, `slug.current` the same
   slug): `title`, `jurisdiction`, `authority`, `type`, `stage`, `scope` (`ecosystem`, or `targeted` with `targets`:
   the companies it names), `topics`, `areas`, `sectors`, `importance` (`high` changes the rules for a whole market;
   `low` is minor), `summary`, `whyItMatters`, `whatNext`, `announced`, `commentDeadline`, `effectiveDate`,
   `updates` (the timeline: every past step with `date`, `headline`, `detail`, `stage`, `url`, so a client sees both
   history and where it stands) and `sources`. As a draft while approval applies. Link its news once it is
   published (next run).
6. **Changes.** A draft published, a consultation opened or closed, a law passed or in force, a deadline set: add a
   step to `updates`, change `stage` and the dates. As a draft of that matter while approval applies.
7. **The back record.** Every country's past policy matters since 1 January 2022 were written as drafts with
   `backRecord: true`; the team approves them country by country in the Studio ("Back record" on Review). Leave those
   drafts alone. When a place still has fewer than four matters, or a run finds an older matter that is missing, add it
   the same way: a draft with `backRecord: true` and its whole timeline. Such matters never send emails. Never put
   `backRecord` on anything new: without an email, clients would miss it. A later change to a back-record matter keeps
   its `backRecord: true` and is reported to clients like any other.
8. **Events.** Conferences, regulator forums and summits in the next six months that policymakers are likely to
   attend (`atlasEvent`, id `atlas-event-<slug>`): `title`, `organiser`, `start`, `end`, `city`, `country`,
   `format`, `jurisdictions`, `topics`, `policymakers` (who is listed to speak, or "Check the programme"),
   `summary`, `url`, `registration`. Publish them.
9. **Weekly policy reports.** After the steps above, read today's unsent reports:
   `*[_type == "atlasReport" && sendOn == $today && status == "draft"]`. The hourly job made each one first thing
   on the client's chosen day, with the week's news, the changes, the open policy matters and a plain first
   "what it means" written from the facts (`soWhatBy` "auto"). If `edited` is true, the team has written it: leave
   it alone. Otherwise, for each: read the client's organisation (what it does, its topics, the names it uses and
   the companies it watches) and the report's own lists, then patch `soWhat` with two or three short paragraphs of
   advice (what this week means for that client and what it should do, blank line between paragraphs, no more than
   about 180 words), set `soWhatBy` to "tracker", and patch `actions` with up to six one-line points to watch that
   week (deadlines, rules about to apply, anything aimed at them), each `{ _key, text }`. Use only what is in the
   report and the dataset. Never set `status`: the team reads and approves each report in the Studio, and it goes at
   16:00 GMT once approved.
10. **Summary.** End with a short list: news added, matters drafted or changed (with their links, https://open-republic.co/atlas/#/studio/matter/<id>), events
   added, markets built, reports drafted (https://open-republic.co/atlas/#/studio/report/<id>), anything unclear.

## Rules

- Codes for `topics`, `areas`, `sectors`, `type`, `stage`, `scope`, `importance` and `format` come only from
  `src/lib/atlas/taxonomy.js`.
- A timeline date known only to the month or the year is stored as its first day with `precision: "month"` or
  `precision: "year"`, so clients see "January 2024" or "2024", never a day we do not know. Leave `precision` out for an
  exact day.
- Facts, numbers and dates only from sources opened in this run or already in the dataset. No guesses about what
  a regulator will do; `whatNext` says what is scheduled or announced.
- Plain English, short sentences, no em dashes. Say "policy matter", never "issue"; never "weekly", except in the
  name of the paid "weekly policy report".
- Never create, change or delete `atlasOrganisation` or `atlasDeepDive` documents, and never delete anything. On an
  `atlasReport`, change only `soWhat`, `soWhatBy` and `actions`, and only while it is a draft the team has not edited.
- Never publish a draft someone on the team is editing, and never overwrite a published matter while approval
  applies.
