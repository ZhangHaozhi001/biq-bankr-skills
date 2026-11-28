#!/usr/bin/env node
// biq-market-brief skill script: pays $0.01 USDC (Solana, x402) for the
// Blockchain IQ daily market brief and prints a structured digest.
// Usage: node brief.mjs [--json]
// Env: SOLANA_KEYPAIR_PATH or SOLANA_SECRET_KEY (see repo .env.example).

import { loadSolanaSigner, createPaidFetch, maxAtomicFromEnv, paidGet, formatUsdc } from './biq-pay.mjs';

const asJson = process.argv.includes('--json');
const signer = await loadSolanaSigner();
const paid = createPaidFetch({ signer, maxAtomic: maxAtomicFromEnv() });
const { data, payment } = await paidGet(paid, '/brief');
const d = data.data ?? data;

const digest = {
  skill: 'biq-market-brief',
  asOf: d.asOf,
  coins: (d.coins ?? []).map((c) => ({
    symbol: String(c.symbol ?? '').toUpperCase(),
    price: c.price,
    change24h: c.change24h,
    change7d: c.change7d,
    change30d: c.change30d,
    marketCapRank: c.marketCapRank,
    priceSource: c.priceSource,
  })),
  flags: d.flags ?? [],
  nextEvents: (d.events ?? []).slice(0, 5),
  source: 'Blockchain IQ /api/x402/v1/brief',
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
  console.log(`Market brief — as of ${digest.asOf}`);
  for (const c of digest.coins) {
    console.log(`${c.symbol.padEnd(5)} $${c.price}  24h ${c.change24h}%  7d ${c.change7d}%  30d ${c.change30d}%  (rank ${c.marketCapRank}, source ${c.priceSource})`);
  }
  if (digest.flags.length) {
    console.log('\nRisk flags:');
    for (const f of digest.flags) console.log(`  - ${f}`);
  }
  if (digest.nextEvents.length) {
    console.log('\nNext scheduled events:');
    for (const e of digest.nextEvents) console.log(`  - ${e.date} ${e.time ?? ''} ET · ${e.title} (${e.category}, importance ${e.importance})`);
  }
  if (digest.payment) {
    console.log(`\nPaid ${digest.payment.amountUsdc} USDC on Solana — tx ${digest.payment.transaction}`);
  }
}
