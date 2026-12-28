// contribute.hifth.app's one address for everything the pages ask, on Cloudflare Pages.
import { accessSignIn } from "@hifth/site-kit";
import { openContribute } from "../../lib/site.mjs";

const answer = openContribute(accessSignIn());
export const onRequest = ({ request, env, params }) => answer(request, env, params.action);
