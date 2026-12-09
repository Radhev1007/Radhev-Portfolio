import { makeRouteHandler } from "@keystatic/next/route-handler";
import { adminClosed } from "@/lib/keystaticMode";
import config from "@/keystatic.config";

const closed = () => new Response("Not found", { status: 404 });

/** The admin's saving and sign-in. Closed on the live site until it is connected to GitHub (lib/keystaticMode.ts). */
export const { POST, GET } = adminClosed ? { GET: closed, POST: closed } : makeRouteHandler({ config });
