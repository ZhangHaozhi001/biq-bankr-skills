---
name: biq-chain-activity
description: Buy one blockchain's activity snapshot from Blockchain IQ for $0.03 USDC via x402 (Solana) — weekly transactions, active addresses, fees and more with 7-day changes and analyst reads, for 14 chains. Use when the user asks how active a chain is, whether usage is growing, or to compare on-chain activity.
tags: [crypto, on-chain, analytics, x402, blockchain-iq]
version: 1.0.0
metadata:
  clawdbot:
    emoji: "⛓️"
    homepage: "https://github.com/ZhangHaozhi001/biq-bankr-skills"
    requires:
      bins: ["node"]
      packages: ["@x402/fetch@2.32.0", "@x402/svm@2.32.0", "@solana/kit@8.6.0"]
---

# BIQ Chain Activity

Fetches one chain's activity snapshot from Blockchain IQ — a paid x402
resource (`GET https://www.blockchainiq.co/api/x402/v1/network/{chain}`,
**$0.03 USDC** per call, settled on Solana): the latest weekly value and
7-day change for every dashboard metric (transactions, active addresses or
senders, fees, blocks, value moved, new accounts — varying by chain), ranked
tables, and the analyst's read per metric. No API key: the script pays per
call from the user's Solana wallet and returns the settlement transaction
hash as a receipt.

## When to use

- "How active is Solana / Bitcoin / Ethereum right now? Is usage growing?"
- Comparing chains on real usage rather than price.
- A weekly on-chain health check for a chain the user holds or builds on.

## Setup (once)

The payer wallet is read from the environment — never hardcode a key:

- `SOLANA_KEYPAIR_PATH` — path to a Solana keypair JSON file, or
- `SOLANA_SECRET_KEY` — the secret key as a JSON array string, base64 or base58.

Fund the wallet with a little USDC on Solana (each call costs $0.03) plus a
small amount of SOL. A per-call price cap (default $0.05) refuses any charge
above it before payment; override with `BIQ_MAX_PRICE_USD`.

## Run

```bash
node scripts/network.mjs                      # defaults to bitcoin-network
node scripts/network.mjs solana-network       # by dashboard slug
node scripts/network.mjs eth                  # symbols work too (btc, eth, sol, xrp, …)
node scripts/network.mjs xrp-ledger --json    # machine-readable digest
```

Supported chains (14): aptos, arbitrum, avalanche, bitcoin, bnb, ethereum,
near, polygon, provenance, solana, stellar, tezos, ton, xrp — as
`<name>-network` slugs (xrp uses `xrp-ledger`) or by symbol.

## Output

A metrics table (latest weekly value, unit, 7-day change %), the analyst
reads, the data refresh timestamp (chain data lags roughly a day — say so),
and a `payment` receipt (amount, network, settlement transaction + Solscan
link).
