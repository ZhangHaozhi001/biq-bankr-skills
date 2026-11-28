#!/usr/bin/env node
// biq-chain-activity skill script: pays $0.03 USDC (Solana, x402) for one
// chain's activity snapshot from Blockchain IQ (weekly metrics + 7d change).
// Usage: node network.mjs [chain] [--json]
//   chain: dashboard slug or symbol — bitcoin-network, ethereum-network,
//          solana-network, xrp-ledger, btc, eth, sol, xrp, … (14 chains)
// Env: SOLANA_KEYPAIR_PATH or SOLANA_SECRET_KEY (see repo .env.example).

import { loadSolanaSigner, createPaidFetch, maxAtomicFromEnv, paidGet, formatUsdc } from './biq-pay.mjs';

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const chain = args.find((a) => !a.startsWith('--')) ?? 'bitcoin-network';

const signer = await loadSolanaSigner();
const paid = createPaidFetch({ signer, maxAtomic: maxAtomicFromEnv() });
const { data, payment } = await paidGet(paid, `/network/${encodeURIComponent(chain)}`);
const d = data.data ?? data;

const metrics = (d.metrics ?? []).map((m) => ({
  title: m.title,
  unit: m.unit,
  latest: m.latest?.v ?? null,
  latestDate: m.latest?.t ?? null,
  change7dPct: m.change7dPct ?? null,
}));
const reads = Object.entries(d.analystReads ?? {}).map(([panel, text]) => ({
  panel,
  read: String(text).slice(0, 280),
}));

const digest = {
  skill: 'biq-chain-activity',
  chain: d.chain ?? chain,
  title: d.title,
  refreshedAt: d.refreshedAt,
  metrics,
  analystReads: reads,
  source: `Blockchain IQ /api/x402/v1/network/${chain}`,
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
  console.log(`Chain activity — ${digest.title ?? chain} (data as of ${digest.refreshedAt ?? 'n/a'}; on-chain data lags ~1 day)`);
  for (const m of metrics.slice(0, 15)) {
    const chg = m.change7dPct === null ? 'n/a' : `${m.change7dPct}%`;
    console.log(`  ${m.title}: ${m.latest} ${m.unit ?? ''} (7d ${chg})`);
  }
  if (reads.length) {
    console.log('\nAnalyst reads:');
    for (const r of reads.slice(0, 5)) console.log(`  - [${r.panel}] ${r.read}`);
  }
  if (digest.payment) {
    console.log(`\nPaid ${digest.payment.amountUsdc} USDC on Solana — tx ${digest.payment.transaction}`);
  }
}
