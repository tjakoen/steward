import { expect, test } from 'bun:test';
import { guardRoutes, refuseForeign } from './local-only.ts';

const req = (headers: Record<string, string>) => new Request('http://127.0.0.1:3000/intent', { headers });

test('the app, curl and a loopback page pass', () => {
  expect(refuseForeign(req({}))).toBeNull();
  expect(refuseForeign(req({ host: '127.0.0.1:3000', origin: 'http://localhost:3000' }))).toBeNull();
});

test('a foreign page and a rebound name are refused', () => {
  expect(refuseForeign(req({ origin: 'https://evil.example' }))?.status).toBe(403);
  expect(refuseForeign(req({ origin: 'null' }))?.status).toBe(403);
  expect(refuseForeign(req({ host: 'evil.example:3000' }))?.status).toBe(403);
});

test('every shape of route is guarded', async () => {
  const routes = guardRoutes({ '/a': () => new Response('a'), '/b': { POST: () => new Response('b') } });
  const bad = req({ origin: 'https://evil.example' });
  expect(((await (routes['/a'] as any)(bad)) as Response).status).toBe(403);
  expect(((await (routes['/b'] as any).POST(bad)) as Response).status).toBe(403);
});
