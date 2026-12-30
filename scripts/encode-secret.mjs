#!/usr/bin/env node
/**
 * Encrypts a GitHub token with a password (PBKDF2-SHA256 → AES-GCM) and
 * writes site/data/secret.json. That file IS committed: it is useless without
 * the password. The admin panel decrypts it in the browser with the same
 * password to recover the token.
 *
 *   GITHUB_TOKEN=ghp_xxx node scripts/encode-secret.mjs <owner/repo> <password>
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { webcrypto as crypto } from 'node:crypto';

const [repo, password] = process.argv.slice(2);
const token = process.env.GITHUB_TOKEN;

if (!repo || !password || !token) {
  console.error(
    'usage: GITHUB_TOKEN=ghp_… node scripts/encode-secret.mjs <owner/repo> <password>',
  );
  process.exit(1);
}

const b64 = (buf) => Buffer.from(buf).toString('base64');
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));

const base = await crypto.subtle.importKey(
  'raw',
  new TextEncoder().encode(password),
  'PBKDF2',
  false,
  ['deriveKey'],
);
const key = await crypto.subtle.deriveKey(
  { name: 'PBKDF2', salt, iterations: 200_000, hash: 'SHA-256' },
  base,
  { name: 'AES-GCM', length: 256 },
  false,
  ['encrypt'],
);
const data = await crypto.subtle.encrypt(
  { name: 'AES-GCM', iv },
  key,
  new TextEncoder().encode(token),
);

const dir = new URL('../site/data/', import.meta.url);
mkdirSync(dir, { recursive: true });
writeFileSync(
  new URL('secret.json', dir),
  `${JSON.stringify({ repo, salt: b64(salt), iv: b64(iv), data: b64(data) }, null, 2)}\n`,
);
console.log('site/data/secret.json written — commit it (it only holds ciphertext).');
