---
name: biq-market-brief
description: Buy today's Blockchain IQ market brief for $0.01 USDC via x402 (Solana) — BTC/ETH/SOL/XRP prices with 24h/7d/30d moves, events in the next 48h, and risk flags. Use when the user asks for a market overview, daily brief, or "what's happening in crypto today".
tags: [crypto, markets, x402, blockchain-iq, briefing]
version: 1.0.0
metadata:
  clawdbot:
    emoji: "📰"
    homepage: "https://github.com/ZhangHaozhi001/biq-bankr-skills"
    requires:
      bins: ["node"]
      packages: ["@x402/fetch@2.32.0", "@x402/svm@2.32.0", "@solana/kit@8.6.0"]
---

# BIQ Market Brief

Fetches the Blockchain IQ daily market brief — a paid x402 resource
(`GET https://www.blockchainiq.co/api/x402/v1/brief`, **$0.01 USDC** per call,
settled on Solana). There is no API key: the script pays per call from the
user's Solana wallet and returns the data together with the settlement
transaction hash as a receipt.

## When to use

- The user asks for today's market overview / daily brief / "how are BTC, ETH,
  SOL and XRP doing".
- As the opening call of a trading, portfolio or research loop.

## Setup (once)

The payer wallet is read from the environment — never hardcode a key:

- `SOLANA_KEYPAIR_PATH` — path to a Solana keypair JSON file, or
- `SOLANA_SECRET_KEY` — the secret key as a JSON array string, base64 or base58.

Fund the wallet with a little USDC on Solana (each call costs $0.01) plus a
small amount of SOL. A per-call price cap (default $0.05) refuses any charge
above it before payment; override with `BIQ_MAX_PRICE_USD`.

## Run

```bash
node scripts/brief.mjs          # human-readable digest
node scripts/brief.mjs --json   # machine-readable digest
```

## Output

A digest with: `asOf` timestamp; per-coin price, 24h/7d/30d changes, market
cap rank and price source; risk `flags`; the next scheduled events; and a
`payment` receipt (amount, network, settlement transaction + Solscan link).
Relay the figures exactly as returned and cite the payment receipt when the
user asks what it cost. Market data is information, not investment advice.
