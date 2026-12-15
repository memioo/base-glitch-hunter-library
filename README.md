# Glitch Atlas

**Map the impossible.** Explore game glitches and keep a personal record of which platform and version reproduced each discovery.

## Try the Atlas

Run `npm ci --legacy-peer-deps` and `npm run dev`, then open http://localhost:3000. The homepage always includes three sourced editorial features. If DATABASE_URL is absent or unreachable, the app labels the database as offline. Public posts appear separately from the editorial features, with the uploader identified as a submitter. Videos link to the original host. The handheld, forest and orbital illustrations are original renders, not gameplay captures. The feature lettering uses outlined Oswald Bold. The Atlas interface supports Japanese and English.

Search by game, title or tag, filter by platform and open a record. Save a bookmark or add a test with the platform, version, outcome and notes. Create a private discovery from the homepage. Export the journal as JSON before clearing your browser data. Local records are stored in this browser and origin only, without account sync or encryption.

## Edition 09 · Solana

New public records use Solana. Run `npx prisma migrate deploy` against the intended PostgreSQL database before starting. Default to Devnet. Set `SOLANA_RPC_URL` to a server-side endpoint for that cluster or leave it unset for the public endpoint. Only an explicit `NEXT_PUBLIC_SOLANA_CLUSTER=mainnet-beta` at build and runtime switches to mainnet. Never use Devnet as durable evidence. Configure `SOLANA_REVIEWERS` with comma-separated, case-sensitive Solana public keys to enable gold reviews.

Use a Wallet Standard wallet with signMessage and signAndSendTransaction. The client hashes the exact UTF-8 stamp_payload JSON array (schema, title, game, platform, version, video URL, description, ordered steps, optional file digest, author, cluster). The client sends one signed Memo transaction. File bytes stay local. The server checks the cluster genesis, finalized transaction, successful execution, block time, signature, sole signer and exact Memo before publishing. Pending confirmations can be retried without a new transaction. A receipt attests to a digest at a point in time. Keep the original data to verify it later.

Reviews are Ed25519 signatures over the exported review message and remain in PostgreSQL. GET /api/discovery?id=ID exports the original payload and signed reviews. Wallet counts do not establish unique humans. Existing Base entries retain the original proof data. Legacy Base tools remain on separate pages. New Base submissions are disabled and new signed reviews require a Solana record on the configured cluster. The standalone preview makes no transactions and exports an explicitly marked sample.

## Edition 08 · Proof of Discovery (historical Base workflow)

The interactive demo uses a fictional record and makes no wallet requests. Open a public entry's Evidence tab or use `/?proof=ID` to see its signed history. The archive searches earlier IDs for equal normalized game names or matching original-file digests. A human must assess whether the records describe the same discovery.

Before enabling public reviews, apply the additive migration with `npx prisma migrate deploy` on the intended database. Configure the Base registry, stamp contract and RPC, then set server-only `ATLAS_REVIEWERS` to comma-separated reviewer addresses. Leave it empty to disable gold decisions. Old transactions require receipt checks and only v2 stamps accept signed reports.

New submissions snapshot the registry payload and optionally include a SHA-256 digest for a local clip up to 128 MB. The subsequent stamp hashes the exact UTF-8 JSON string stored in stamp_payload with Keccak-256. Its array contains version, title, game, platform, game version, video URL, description, ordered instruction/timestamp pairs, optional clip digest, creation time, author and registry content hash. Check the confirmed Stamp event against the configured contract, hash and author. Public submission and stamping are separate Base transactions that may cost gas.

GET /api/discovery?id=ID exports the payload, transaction and signed messages. Reports use EIP-191 EOA signatures, expire for submission after five minutes, and include the previous review ID. They are stored off chain. Each wallet's latest reproduction counts, excluding the author. Two distinct replay wallets unlock hologram. Two additional designated reviewers must cite evidence for the earliest documented record. A challenge suspends gold until two new decisions. Distinct addresses do not prove distinct humans. This is a review process, not a guarantee of priority or an immutable history. Run `node --experimental-strip-types --test tests/discovery.test.mjs` on Node 22.6+.

## Edition 07

Drag the WebGL exhibits, use arrow keys or double-click to reset. A sprite viewer takes over on unsupported devices. Reproduced entries are marked on the collection shelf.

Open Evidence to fingerprint a local clip or image (128 MB max). Save a JSON receipt, then import it for the same record to compare file bytes. SHA-256 and device time are local, independent of public Keccak stamps. No file upload or signature is involved.

Community compares self-reported results for three featured records. Exchange a code containing the alias, three success flags and optional message. The browser stores up to 20 opponents by alias, separately from the journal. Public contributor rankings aggregate votes by uploader address.

## Public archive

Configure the database and wallet services described below for public features. Submit publishes separately. Existing detail pages retain voting and Base stamps. The original v1 fields remain available alongside the new proof history. A stamp records a hash at a point in time. It does not establish priority of discovery or independent reproducibility. Local tests are never included in a stamp.

## Original release notes — Glitch Hunter Library

The following documents the hackathon release, including its original deployment and setup.


> 🏆 **Base Japan Hackathon — Judges' Award (審査員賞)**

**An onchain public archive for video game glitches.**
Submit, vote, and stamp discoveries with hash proofs on Base — preserving *who found what, when*.

[![Live](https://img.shields.io/badge/Live-base--glitch--hunter--library.vercel.app-blue)](https://base-glitch-hunter-library.vercel.app)
[![Base](https://img.shields.io/badge/Chain-Base_Mainnet-0052FF)](https://basescan.org)
[![Next.js](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org)
[![License](https://img.shields.io/badge/License-ISC-green)](#license)

![Glitch Hunter Library](./public/og.png)

**Live demo:** https://base-glitch-hunter-library.vercel.app

---

## 日本語概要

ゲームのグリッチ(バグ技・裏技)の発見を記録するオンチェーン公文書館。
「誰が・いつ・何を見つけたか」をハッシュ証明としてBaseに刻印し、消えていく発見の一次記録を保存する。
**Base Japan ハッカソンにて審査員賞を受賞。** 現在、EASベースの v2 を開発中(下記 Roadmap 参照)。

---

## Why

Game glitch discoveries have a provenance problem. Credit disputes are settled by
screenshots of deleted tweets and expired Discord logs. Patches kill techniques,
wikis go offline, and the history of who-found-what quietly disappears.

Glitch Hunter Library gives every discovery a **receipt**: a keccak256 content hash
stamped on Base mainnet with an author and a timestamp. Not speculation — notarization.

## Features

- **Submit** — document a glitch (game, platform, video, description, tags)
- **Onchain stamp** — `GlitchStamp.stamp(hash, uri)` records the proof on Base; UI links to Basescan
- **Vote** — one upvote per address per glitch, enforced by contract
- **Archive** — browse by game / speedrun category (Any%, 100%, Low%, Glitchless, All Bosses)
- **Farcaster Mini App** — runs inside the Base App / Farcaster (association migrating to v2 domain)
- **i18n** — English / 日本語

## How It Works

1. A post's canonical metadata (7-line payload, see [Stamp Hash Format](#stamp-hash-format)) is hashed server-side: `stampHash = keccak256(payload)`
2. The author stamps it onchain via `GlitchStamp.stamp(hash, uri)` — deduped, emits `Stamped(hash, author, timestamp, uri)`
3. Anyone can verify the record on Basescan; the UI shows `Onchain stamped ↗`

## Deployed Contracts (Base Mainnet)

| Contract | Address | Purpose |
| --- | --- | --- |
| `GlitchRegistry` | [`0xd3D49560C90A65Afd0819B7fa3b8B50542e02789`](https://basescan.org/address/0xd3D49560C90A65Afd0819B7fa3b8B50542e02789) | glitch submissions + voting |
| `GlitchStamp` | [`0xb7EfCf8ad9367688F8bC57c1Bf364A510ff9B99A`](https://basescan.org/address/0xb7EfCf8ad9367688F8bC57c1Bf364A510ff9B99A) | hash proof stamping |

## Roadmap — v2 (in development)

v1 is the award-winning hackathon edition and stays live as-is. v2 rebuilds the
archive as long-term public infrastructure:

- **EAS attestations** replace custom contracts (composable, standard schemas)
- **Discoverer claims** — original finders sign their historical discoveries
- **Reproduction proofs** — third parties attest "works on version X"
- **Gasless UX** — paymaster, passkeys, no wallet vocabulary in the UI
- **Agent data port** — MCP server + x402-metered API so AI agents can read verified glitch data

## Tech Stack

- **Frontend:** Next.js 16 (App Router) + TypeScript + TailwindCSS
- **Web3:** wagmi + viem
- **Database:** PostgreSQL (Neon) + Prisma ORM
- **Contracts:** Solidity + Hardhat, deployed on Base mainnet

## Project Structure

```
base-glitch-hunter-library/
|-- app/              # Next.js App Router pages + API routes
|-- components/       # React components
|-- contracts/        # Hardhat project (GlitchRegistry, GlitchStamp)
|-- lib/              # prisma / wagmi / contracts / stamp utilities
|-- prisma/           # schema + migrations
|-- public/           # icon.png, splash.png, og.png
`-- scripts/          # seeding scripts
```

---

## Development

### Quickstart

```bash
git clone https://github.com/memioo/base-glitch-hunter-library.git
cd base-glitch-hunter-library
npm install
cp .env.example .env   # fill in values (see below)
npx prisma generate && npx prisma migrate dev
npm run dev            # http://localhost:3000
```

### Environment Variables

See `.env.example` for the full list. The essentials:

```bash
DATABASE_URL=            # Neon pooled connection string
DIRECT_URL=              # Neon direct connection (Prisma migrations)
NEXT_PUBLIC_APP_URL=     # deployed domain, no trailing slash
NEXT_PUBLIC_GLITCH_REGISTRY_ADDRESS=
NEXT_PUBLIC_LANG=        # "ja" or "en"
DEPLOYER_PRIVATE_KEY=    # contract deployment only — never commit
```

### Commands

```bash
npm run dev / build / start / lint     # Next.js app

cd contracts
npm run compile && npm test            # Solidity
npm run deploy:mainnet                 # GlitchRegistry -> Base mainnet
npm run deploy:stamp:mainnet           # GlitchStamp    -> Base mainnet

npx prisma studio                      # DB GUI
```

### Seeding (English, YouTube search)

```bash
node scripts/seed-prod-glitches-en.mjs --dry-run    # list candidates
SEEDER_PRIVATE_KEY=0x... node scripts/seed-prod-glitches-en.mjs --execute
```

### Mini App Setup

Works as a Base / Farcaster Mini App (no CDP API key required — public Base RPC only).

1. Set `NEXT_PUBLIC_APP_URL` to the production domain (no trailing slash)
2. Generate account association at [Base Build](https://build.base.org/) for that domain
3. Set `FARCASTER_HEADER` / `FARCASTER_PAYLOAD` / `FARCASTER_SIGNATURE`, redeploy
4. Verify manifest: `https://<domain>/.well-known/farcaster.json`

Required assets in `public/`: `icon.png` (512x512), `splash.png`, `og.png`.

### Stamp Hash Format

Canonical payload — newline-delimited, fixed order, 7 lines
(line breaks inside fields normalized to `\n`, then escaped; see `lib/stamp.ts`):

```
version=1 / title / game / videoUrl / description / createdAtISO / authorIdentifier
```

`stampHash = keccak256(toBytes(payload))`

### API

- `GET  /api/glitches` — list recent glitches
- `POST /api/glitches` — create record (computes `stamp_hash`)
- `GET  /api/glitches/[id]` — detail
- `POST /api/stamp/confirm` — save `txHash`, verify `Stamped` event

## Security

- Never commit `.env` or private keys
- Contracts verified on Basescan for transparency

## Author

Built by **memida** ([@memioo](https://github.com/memioo)) — Base Japan Hackathon Judges' Award winner.

## License

ISC

### Cartridge studio

From the homepage choose **Field note**. Pick a shell, add a title, game, platform and optional handle. Save to create a local record. Drag its cartridge horizontally, use arrow keys, or flip it over. The image export includes the label, handle, game and platform. Body text and test notes stay out of the PNG. Local IDs and barcodes are decorative identifiers, not onchain signatures. Editing a local record keeps its ID and previous tests. Public posts show real vote counts when the database is available. The Community tab appears when at least one public record is available.

### Collection

Use **Collect** on a feature or bookmark a record to add it to the shelf. Local discoveries appear automatically. Select a cartridge to inspect it, pin it to open first, or use Arrange and select a second slot to swap them. Each six-slot page exports separately, including the shelf name, cartridge labels and credits but no private notes. The reproduced count includes a cartridge once if it has at least one successful local test.

The collection footer exports a private JSON backup and imports Glitch Atlas journals (up to 10 MB). For separate file-based builds, export from the previous version's Journal and import in Collection. Existing drafts with matching IDs and tests with matching IDs and times take precedence. Bookmarks to public entries require the original records to be available. The JSON includes private notes. Keep it private.
