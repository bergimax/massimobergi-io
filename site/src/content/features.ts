// Go-live flags (task 030, D-017, D-019). Committed constants, not secrets.
//
// Both stay `false` until the maintainer has installed the form service and Umami on the VPS and
// verified them. A small go-live PR then sets them to `true` and fills in the Umami website ID
// (a UUID, not secret). With `false` the built site has no form, no `/api/contact` and no script
// from `stats.massimobergi.io`: the live site is unchanged.
//
// Local checks only: `PUBLIC_FEATURES_TEST=live npm run build` builds with both flags on and a dummy
// website ID. It is never set in CI, in the deploy workflow or on the maintainer's machine.
const committed = {
  contactFormLive: true,
  analyticsLive: true,
  websiteId: '0c1d1ad3-cffe-4d74-b879-2ceede0856be', // the website created in Umami on 2026-12-02 (a public identifier, not a secret)
};

const testLive = import.meta.env.PUBLIC_FEATURES_TEST === 'live';

export const contactFormLive: boolean = committed.contactFormLive || testLive;
export const analyticsLive: boolean = committed.analyticsLive || testLive;

export const umami = {
  scriptUrl: 'https://stats.massimobergi.io/script.js',
  websiteId: testLive ? '00000000-0000-4000-8000-000000000000' : committed.websiteId,
};

// The build fails rather than publishing a script that cannot work (the ID must be a UUID).
if (analyticsLive && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(umami.websiteId)) {
  throw new Error('analyticsLive is true but umami.websiteId is empty or not a UUID (src/content/features.ts)');
}
