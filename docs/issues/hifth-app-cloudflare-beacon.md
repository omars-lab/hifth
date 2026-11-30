# Cloudflare's counting script on hifth.app

**Short version.** Cloudflare added its visitor-counting script to hifth.app's pages, and the
privacy page promises no counting. The real switch belongs to the owner, because the saved key
may not turn it off. So the pages now tell Cloudflare not to rewrite them. The "no page here"
page is the exception: it can't be told that, so it carries its own rule that lets no script run.

## What was tried, and what the evidence showed

1. **Switch Cloudflare's counting off (2026-11-30).** Cloudflare's list of counted sites was
   empty, and its documented switch was refused with the saved key (403, the key has no
   permission for that). The switch is still the root fix. It needs the owner to add that
   permission to the key, then `make hifth-app-site ARGS="--account <id> --no-counting"`.
2. **Tell Cloudflare not to rewrite the pages.** Each page's caching header now says
   `no-transform`, which Cloudflare's help page says stops it adding the script. After the
   upload of main at 24d59e7a, the real pages (front page, privacy, sources, support, the app)
   came back without the script.
3. **The "no page here" page still carried it.** Cloudflare answers an address that has no page
   with its own caching header (`no-store`). The site's rule for every address reaches that
   answer's other headers, but not that one. No rule in the headers file can change it.

## What replaced it, for that page

The "no page here" page (`apps/landing/404.html`) carries its own script rule, a
`Content-Security-Policy` meta tag with `script-src 'none'`. Cloudflare still adds its script
tag, but the browser refuses to load it, so nothing is counted. Chrome was seen refusing it
on a copy of the page with Cloudflare's tag added (the request ended as blocked by the page's
rule, and nothing was fetched).

A server function in front of every answer was considered and set aside, for three reasons:
- it puts code in the path of every page and file;
- nobody has shown that Cloudflare honours a header set that way on a 404;
- each try would be a live upload.

## What keeps it from coming back

- The release refuses a "no page here" page without a rule that lets no other site's script
  run (`refusesOutsideScripts` in the deploy-site scripts). It also refuses a page rule without
  `no-transform`.
- The live check asks for each page the way a browser does, since Cloudflare adds the script
  only then. It fails if the script is on any page. On the "no page here" page it passes only
  when the page's own rule refuses the script.
- The live check waits, a bounded number of times, for the new app to be live before judging.
  The first check after the 2026-11-30 upload came a minute too soon: it reported the old app
  and pages that were clean a minute later.
