# Policy Atlas tracker: the brief for the daily run

A scheduled Claude task reads this file every morning and keeps Policy Atlas current: policy news, new policy
matters, stage changes and events, for every market a client follows. It writes to the private Sanity dataset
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

1. **Markets.** Query published `atlasOrganisation` where `active != false`: the union of `countries` and `blocs`,
   and of `topics`. Add every jurisdiction that already has matters. Countries are ISO codes; regional bodies use the
   codes in `src/lib/atlas/taxonomy.js` (`AFRICA`, `EAC`, `COMESA`, `IGAD`, `SADC`, `ECOWAS`, `WAEMU`, `AES`,
   `CEMAC`, `ECCAS`).
2. **What is already there.** Query matters (`atlasIssue`, with drafts), news and events, with their `url`s and
   titles, so nothing is added twice. The newest news `date` is where this run starts.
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
7. **New markets.** For a client market with no matters yet, build its first set: the matters live now and those
   of the past year that still shape the rules, with their full timelines.
8. **Events.** Conferences, regulator forums and summits in the next six months that policymakers are likely to
   attend (`atlasEvent`, id `atlas-event-<slug>`): `title`, `organiser`, `start`, `end`, `city`, `country`,
   `format`, `jurisdictions`, `topics`, `policymakers` (who is listed to speak, or "Check the programme"),
   `summary`, `url`, `registration`. Publish them.
9. **Summary.** End with a short list: news added, matters drafted or changed (with their links, https://open-republic.co/atlas/#/studio/matter/<id>), events
   added, markets built, anything unclear.

## Rules

- Codes for `topics`, `areas`, `sectors`, `type`, `stage`, `scope`, `importance` and `format` come only from
  `src/lib/atlas/taxonomy.js`.
- Facts, numbers and dates only from sources opened in this run or already in the dataset. No guesses about what
  a regulator will do; `whatNext` says what is scheduled or announced.
- Plain English, short sentences, no em dashes. Say "policy matter", never "issue"; never "weekly".
- Never create, change or delete `atlasOrganisation` or `atlasDeepDive` documents, and never delete anything.
- Never publish a draft someone on the team is editing, and never overwrite a published matter while approval
  applies.
