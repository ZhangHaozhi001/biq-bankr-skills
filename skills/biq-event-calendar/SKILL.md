---
name: biq-event-calendar
description: Buy the Blockchain IQ economic & crypto calendar for $0.03 USDC via x402 (Solana) and filter it to the next N days — CPI/jobs/FOMC/ECB/BoJ decisions, Treasury auctions, crypto and regulatory milestones. Use when the user asks what is scheduled this week, when the next CPI/FOMC is, or what could move markets soon.
tags: [crypto, macro, calendar, x402, blockchain-iq, events]
version: 1.0.0
metadata:
  clawdbot:
    emoji: "🗓️"
    homepage: "https://github.com/ZhangHaozhi001/biq-bankr-skills"
    requires:
      bins: ["node"]
      packages: ["@x402/fetch@2.32.0", "@x402/svm@2.32.0", "@solana/kit@8.6.0"]
---

# BIQ Event Calendar

Fetches the Blockchain IQ economic & crypto calendar — a paid x402 resource
(`GET https://www.blockchainiq.co/api/x402/v1/calendar`, **$0.03 USDC** per
call, settled on Solana). The endpoint returns the next 90 days in one call;
the script pays once and filters locally by window and category. No API key:
payment is per call from the user's Solana wallet, and the settlement
transaction hash is returned as a receipt.

## When to use

- "What's scheduled this week / coming up that could move markets?"
- "When is the next CPI print / FOMC meeting / jobs report?"
- Planning around macro, monetary, Treasury, regulatory or crypto events.

## Setup (once)

The payer wallet is read from the environment — never hardcode a key:

- `SOLANA_KEYPAIR_PATH` — path to a Solana keypair JSON file, or
- `SOLANA_SECRET_KEY` — the secret key as a JSON array string, base64 or base58.

Fund the wallet with a little USDC on Solana (each call costs $0.03) plus a
small amount of SOL. A per-call price cap (default $0.05) refuses any charge
above it before payment; override with `BIQ_MAX_PRICE_USD`.

## Run

```bash
node scripts/calendar.mjs                      # next 7 days, all categories
node scripts/calendar.mjs --days 14            # next 14 days (1-90)
node scripts/calendar.mjs --category Monetary  # Macro | Monetary | Treasury | Regulatory | Crypto
node scripts/calendar.mjs --days 30 --json     # machine-readable digest
```

## Output

Events sorted by date: date, time (US Eastern), category, title, importance
(1–3) and the official source link — plus a `payment` receipt (amount,
network, settlement transaction + Solscan link). Times are US Eastern as
published by the source; say so when relaying them.
