#!/usr/bin/env node
// biq-event-calendar skill script: pays $0.03 USDC (Solana, x402) for the
// Blockchain IQ 90-day economic & crypto calendar, filtered to a window.
// Usage: node calendar.mjs [--days 7] [--category Macro] [--json]
// Env: SOLANA_KEYPAIR_PATH or SOLANA_SECRET_KEY (see repo .env.example).

import { loadSolanaSigner, createPaidFetch, maxAtomicFromEnv, paidGet, formatUsdc } from './biq-pay.mjs';

const args = process.argv.slice(2);
const asJson = args.includes('--json');
function argValue(flag, fallback) {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}
const days = Number(argValue('--days', '7'));
const category = argValue('--category', null);
if (!Number.isInteger(days) || days < 1 || days > 90) {
  console.error('--days must be an integer between 1 and 90.');
  process.exit(2);
}
const CATEGORIES = ['Macro', 'Monetary', 'Treasury', 'Regulatory', 'Crypto'];
if (category && !CATEGORIES.includes(category)) {
  console.error(`--category must be one of: ${CATEGORIES.join(', ')}`);
  process.exit(2);
}

const signer = await loadSolanaSigner();
const paid = createPaidFetch({ signer, maxAtomic: maxAtomicFromEnv() });
const { data, payment } = await paidGet(paid, '/calendar');
const all = data.data ?? data;

const today = new Date();
const start = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
const end = start + days * 86_400_000;
const events = (Array.isArray(all) ? all : [])
  .filter((e) => {
    const t = Date.parse(`${e.date}T00:00:00Z`);
    if (Number.isNaN(t) || t < start || t >= end) return false;
    return !category || e.category === category;
  })
  .sort((a, b) => `${a.date} ${a.time ?? ''}`.localeCompare(`${b.date} ${b.time ?? ''}`))
  .map((e) => ({
    date: e.date,
    timeET: e.time ?? null,
    category: e.category,
    region: e.region,
    title: e.title,
    importance: e.importance,
    sourceUrl: e.sourceUrl,
  }));

const digest = {
  skill: 'biq-event-calendar',
  windowDays: days,
  category: category ?? 'all',
  count: events.length,
  events,
  source: 'Blockchain IQ /api/x402/v1/calendar',
  payment: payment
    ? {
        amountUsdc: payment.amountAtomic ? formatUsdc(payment.amountAtomic) : null,
        network: 'Solana',
        transaction: payment.transaction,
        explorer: `https://solscan.io/tx/${payment.transaction}`,
      }
    : null,
};

if (asJson) {
  console.log(JSON.stringify(digest, null, 2));
} else {
  console.log(`Event calendar — next ${days} day(s)${category ? `, category ${category}` : ''}: ${events.length} event(s)`);
  for (const e of events) {
    console.log(`  ${e.date} ${e.timeET ?? '--:--'} ET · [${e.category}] ${e.title} (importance ${e.importance})`);
  }
  if (digest.payment) {
    console.log(`\nPaid ${digest.payment.amountUsdc} USDC on Solana — tx ${digest.payment.transaction}`);
  }
}
