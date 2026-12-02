// /api/sign-in/dev: a developer's key in, a session on the shared dev account out (question ㉓
// on the sign-in page). The work is in lib/sign-in-api.mjs; not there (404) unless SIGN_IN is
// "on" and SIGN_IN_DEV_TOKENS is set.
import { handleDevSignIn } from "../../../lib/sign-in-api.mjs";

export const onRequestPost = ({ request, env }) => handleDevSignIn(request, env);
