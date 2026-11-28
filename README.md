# BIQ Bankr Skills — Blockchain IQ data skills that pay per call

A [Bankr](https://docs.bankr.bot) skill pack of **three single-purpose skills**.
Each skill buys exactly one Blockchain IQ dataset through the
[x402](https://www.x402.org) protocol (v2, `exact` scheme), settling in USDC on
Solana from the user's own wallet — no API key, payment is the credential — and
returns a structured digest **with the on-chain settlement transaction as a
receipt**.

Built for the **Blockchain IQ Happy Holidays Build Contest — Slot 3 (Bankr skills package)**.

## The skills

| Skill | Buys | Price | Answers |
|---|---|---|---|
| [`biq-market-brief`](skills/biq-market-brief/) | `GET /api/x402/v1/brief` | **$0.01** | "What's happening in the market today?" — BTC/ETH/SOL/XRP prices & moves, next-48h events, risk flags |
| [`biq-event-calendar`](skills/biq-event-calendar/) | `GET /api/x402/v1/calendar` | **$0.03** | "What's scheduled this week / when is the next CPI or FOMC?" — 90-day calendar filtered by window & category |
| [`biq-chain-activity`](skills/biq-chain-activity/) | `GET /api/x402/v1/network/{chain}` | **$0.03** | "How active is chain X?" — weekly activity metrics with 7-day changes and analyst reads, 14 chains |

Each skill folder is self-contained: `SKILL.md` (agent instructions),
`catalog.json` (directory metadata), and `scripts/` with a runnable Node script
plus its own copy of the payment core — copy a folder into any compatible
agent's skills directory and it works on its own.

## Quick start (judges start here)

```bash
cp .env.example .env   # fill in the payer wallet (see below)
npm install
npm run brief                          # $0.01 — today's market brief + settlement tx
npm run calendar -- --days 7           # $0.03 — this week's events + settlement tx
npm run network -- solana-network      # $0.03 — Solana activity snapshot + settlement tx
```

Every script prints a human-readable digest and the payment receipt; add
`--json` for machine-readable output.

## Payer wallet

Payments settle in **USDC on Solana**, configured only via the environment —
this repository contains no keys and `.env` is gitignored:

- `SOLANA_KEYPAIR_PATH` — path to a Solana keypair JSON file (64-byte array), or
- `SOLANA_SECRET_KEY` — the secret as a JSON array string, base64, or base58.

Fund the wallet with a little Solana USDC (all three skills together cost
$0.07) plus a small amount of SOL. The x402 facilitator pays the transaction
fee on the Solana rail.

## Safety rails (shared payment core)

- **Per-call price cap** — the server's charge is verified before payment:
  hard cap (default **$0.05**, override `BIQ_MAX_PRICE_USD`), pinned network
  (Solana) and pinned asset (canonical USDC mint); anything else aborts.
  A library-level spend control enforces the same limits a second time.
- **Readable failures** — insufficient balance / rejected payment / over-cap
  charges surface as plain-language errors.

## Evidence — verified paid calls

The payment core in this pack is the same code that settled a live
`GET /api/x402/v1/brief` call for Slot 2 of this contest on 2026-11-28
($0.01 USDC, Solana mainnet, tx
[`3ETYkbrhNGZyYD2rRKxP9yoECN7YAW7PK6WpTTxoTvwhpKy65YhHJRLQ4VmhmvPA4nWkSmHNdf8iJg8cd16dapqB`](https://solscan.io/tx/3ETYkbrhNGZyYD2rRKxP9yoECN7YAW7PK6WpTTxoTvwhpKy65YhHJRLQ4VmhmvPA4nWkSmHNdf8iJg8cd16dapqB)).

Per-skill live runs from this repository (to be filled in with the settlement
hash of each skill's own run):

| Skill | Amount | Settlement tx |
|---|---|---|
| biq-market-brief | $0.01 | _pending — see note_ |
| biq-event-calendar | $0.03 | _pending — see note_ |
| biq-chain-activity | $0.03 | _pending — see note_ |

> Note (2026-11-28): the build sandbox's egress proxy currently drops the
> long-lived connections this multi-request payment flow needs; repeated live
> attempts were made and verified on-chain to have settled nothing (no funds
> lost). The scripts are complete and the identical payment path is proven
> live (hash above); the three runs above are one command each
> (`npm run brief` / `npm run calendar` / `npm run network`) and will be
> recorded here as soon as they land.

## Notes

- If your network requires an HTTP(S) proxy, set the standard
  `HTTPS_PROXY`/`HTTP_PROXY` env vars — the scripts honour them (via the
  optional `undici` dependency) and keep localhost direct.
- Market and chain data are information, not investment advice.

## License

MIT — see [LICENSE](LICENSE).
