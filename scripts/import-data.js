#!/usr/bin/env node
/**
 * Import campus dining data into Firestore with the Admin SDK.
 *
 * Usage:
 *   GOOGLE_APPLICATION_CREDENTIALS=./service-account.json node scripts/import-data.js <file.json|file.csv> [--clear-demo] [--dry-run]
 *
 *   npm run seed:demo                        → imports the fictional demo dataset (src/data/demo-seed.json)
 *   npm run import:data -- data/real.json --clear-demo
 *                                            → removes every isDemo document, then imports verified data
 *
 * Accepts the JSON shape of data/import-template.json or the flat CSV shape of
 * data/import-template.csv (one row per product; place columns repeated).
 * Document IDs come from the `id` columns so re-running the import updates
 * documents instead of duplicating them.
 */
import { readFileSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore, FieldValue, Timestamp } from 'firebase-admin/firestore';
import { parseCsv, csvRowsToDataset, normalizeDataset } from './importUtils.js';

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--')) || 'src/data/demo-seed.json';
const clearDemo = args.includes('--clear-demo');
const dryRun = args.includes('--dry-run');

const raw = readFileSync(resolve(file), 'utf8');
const dataset = extname(file).toLowerCase() === '.csv' ? csvRowsToDataset(parseCsv(raw)) : JSON.parse(raw);
const { buildings, places, products, errors } = normalizeDataset(dataset);

if (errors.length) {
  console.error('Validation errors — nothing was imported:');
  errors.forEach((e) => console.error('  •', e));
  process.exit(1);
}
console.log(`Parsed ${buildings.length} buildings, ${places.length} places, ${products.length} products from ${file}.`);
if (dryRun) {
  console.log('Dry run — no writes performed.');
  process.exit(0);
}

initializeApp({ credential: applicationDefault() });
const db = getFirestore();

async function deleteDemoDocs() {
  for (const col of ['products', 'places', 'buildings']) {
    const snap = await db.collection(col).where('isDemo', '==', true).get();
    const batch = db.batch();
    snap.docs.forEach((d) => batch.delete(d.ref));
    if (!snap.empty) await batch.commit();
    console.log(`Removed ${snap.size} demo documents from ${col}.`);
  }
}

function toTs(dateString) {
  if (!dateString) return null;
  const d = new Date(dateString);
  return Number.isNaN(d.getTime()) ? null : Timestamp.fromDate(d);
}

try {
  if (clearDemo) await deleteDemoDocs();
  const writer = db.bulkWriter();
  const now = FieldValue.serverTimestamp();
  for (const { id, ...b } of buildings) writer.set(db.doc(`buildings/${id}`), b, { merge: true });
  for (const { id, verifiedAt, ...p } of places) {
    writer.set(
      db.doc(`places/${id}`),
      { ...p, verifiedAt: toTs(verifiedAt), lastMenuUpdatedAt: toTs(verifiedAt) || now, createdAt: now, updatedAt: now },
      { merge: true },
    );
  }
  for (const { id, ...p } of products) {
    writer.set(db.doc(`products/${id}`), { ...p, createdAt: now, updatedAt: now }, { merge: true });
  }
  await writer.close();
  console.log('Import complete.');
  process.exit(0);
} catch (err) {
  console.error('Import failed:', err.message);
  process.exit(1);
}
