// /api/sign-out: ends the session named in the Authorization line. The work is in
// lib/sign-in-api.mjs; with SIGN_IN not "on", only a reader who signed in before gets through; everyone else hears 404.
import { handleSignOut } from "../../lib/sign-in-api.mjs";

export const onRequestPost = ({ request, env }) => handleSignOut(request, env);
