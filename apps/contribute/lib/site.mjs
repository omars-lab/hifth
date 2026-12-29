// The site, opened: the base's door with this site's settings and actions. Cloudflare's server
// part and the laptop's server both come through here, each with its own way of signing in.
import { openSite } from "@hifth/site-kit";
import { actions } from "./actions.mjs";
import site from "../site.json" with { type: "json" };

export const openContribute = (signIn) => openSite({ site, signIn, actions });
