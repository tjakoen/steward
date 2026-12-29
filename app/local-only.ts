// app/local-only.ts: STEWARD has no login, so who may reach it is the whole of its access control.
//
// Binding to 127.0.0.1 keeps other machines out. It does not keep out a web page open in the owner's
// own browser, which can still send a request here, so a foreign Origin or a non-loopback Host (DNS
// rebinding) is refused too. curl and the app itself send no Origin, or a loopback one.

export const LOOPBACK = '127.0.0.1';
const HOSTS = new Set([LOOPBACK, 'localhost', '[::1]']);

const hostOf = (url: string) => { try { return new URL(url).hostname; } catch { return ''; } };

/** Null when the request may proceed, else the refusal. */
export function refuseForeign(req: Request): Response | null {
  const origin = req.headers.get('origin');
  if (origin !== null && !HOSTS.has(hostOf(origin))) return new Response('origin not allowed', { status: 403 });
  const host = req.headers.get('host');
  if (host && !HOSTS.has(hostOf(`http://${host}`))) return new Response('host not allowed', { status: 403 });
  return null;
}

type Handler = (req: any, server: any) => unknown;
const guard = (handler: Handler): Handler => (req, server) => refuseForeign(req) ?? handler(req, server);

/** Put the check in front of every handler in a Bun route table. The parameter type is Bun's own, so
 *  `req.params` stays typed from each route's path. */
export function guardRoutes<R extends string>(routes: Bun.Serve.Routes<undefined, R>): Bun.Serve.Routes<undefined, R> {
  return Object.fromEntries(Object.entries(routes as Record<string, unknown>).map(([path, route]) => [path,
    typeof route === 'function'
      ? guard(route as Handler)
      : Object.fromEntries(Object.entries(route as Record<string, Handler>).map(([method, h]) => [method, guard(h)])),
  ])) as Bun.Serve.Routes<undefined, R>;
}
