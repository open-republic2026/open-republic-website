// Stops builds started by a build hook (every Sanity publish calls one) while builds from Sanity are paused.
// Use it before publishing many Sanity documents at once: each publish would otherwise start its own
// production build, and each production deploy costs credits. The stopped builds show as failed in Netlify;
// a failed build makes no deploy and uses no credits. Builds from a push to GitHub always run.
//
// Two ways to pause:
// - set the Netlify environment variable PAUSE_HOOK_BUILDS to "true" (delete it to resume), or
// - commit a file named HOOK_BUILDS_PAUSED at the root of the repository (delete it to resume).
//
// Uploading a picture or file to Sanity (a newsletter photo, for example) can also call the hook, but changes
// no page until a document that uses it is published, so those builds always stop here. So do changes to Comms's own
// records (ids starting "comms.", types starting "comms": who has access, comments, approvals), which no page uses,
// and to drafts, which the website never shows.
import { existsSync } from 'node:fs';

const env = process.env;
const fromHook = Boolean(env.INCOMING_HOOK_TITLE || env.INCOMING_HOOK_URL || env.INCOMING_HOOK_BODY);
const paused = env.PAUSE_HOOK_BUILDS === 'true' || existsSync('HOOK_BUILDS_PAUSED');

// The hook body is the Sanity document that changed, when the webhook sends it
let changed = null;
try { changed = JSON.parse(env.INCOMING_HOOK_BODY || ''); } catch { changed = null; }
const assetOnly = Boolean(changed) && (/^sanity\.(image|file)Asset$/.test(changed._type || '') || /^(image|file)-[0-9a-f]{40}/.test(changed._id || ''));

const commsOnly = Boolean(changed) && (/^comms/.test(changed._type || '') || /^comms\./.test(changed._id || ''));
// A draft (Comms saves blogs, reports and newsletter issues as drafts until they are approved) is on no page either
const draftOnly = Boolean(changed) && /^drafts\./.test(changed._id || '');

if (fromHook && draftOnly) {
  console.error(`[build-guard] Draft ${changed._id} changed; the website shows only published documents, so this build stops here.`);
  process.exit(1);
}

if (fromHook && commsOnly) {
  console.error(`[build-guard] Comms record ${changed._id || ''} changed; no page uses it, so this build stops here.`);
  process.exit(1);
}

if (fromHook && assetOnly) {
  console.error(`[build-guard] Sanity asset ${changed._id || ''} was uploaded; no page changes until a document that uses it is published, so this build stops here.`);
  process.exit(1);
}

if (fromHook && paused) {
  console.error(
    `[build-guard] Builds from "${env.INCOMING_HOOK_TITLE || 'a build hook'}" are paused, so this build stops here and nothing is deployed. ` +
      'To resume, delete PAUSE_HOOK_BUILDS in Netlify or the HOOK_BUILDS_PAUSED file in the repository.'
  );
  process.exit(1);
}
