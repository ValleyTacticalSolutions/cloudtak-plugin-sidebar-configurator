// CloudTAK 14.21.1+ refuses to start if any route has no `security` declaration.
// Every schema.<verb>(...) route in server/ must declare one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'server');

for (const file of readdirSync(dir).filter((f) => f.endsWith('.ts'))) {
  const src = readFileSync(path.join(dir, file), 'utf8');
  const re = /schema\.(get|post|put|patch|delete)\(\s*'([^']+)',\s*\{([\s\S]*?)\n  \}, async/g;
  const routes = [...src.matchAll(re)];
  test(`${file} has routes`, () => assert.ok(routes.length > 0));
  for (const [, verb, route, opts] of routes) {
    test(`${verb.toUpperCase()} ${route} declares security`, () => {
      assert.match(opts, /\n\s+security:\s*\S/);
    });
  }
}
