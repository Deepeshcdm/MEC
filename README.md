# TruthChain (DeepTrust MVP)

TruthChain is a hackathon-focused pipeline:

1. Upload media
2. Run AI deepfake inference
3. Generate SHA-256 hash
4. Store proof metadata on Polygon Amoy
5. Re-verify by hash later

Blockchain stores only proof metadata, not raw media.

## Project Routes

- `/` landing page
- `/upload` analyze + store on-chain
- `/verify` verify existing hash on-chain

## Environment Setup

Create `.env.local` from `.env.example` and fill with your actual values.

Required variables:

- `CONTRACT_ADDRESS`
- `CONTRACT_ABI_JSON`
- `POLYGON_AMOY_RPC_URL`
- `SERVER_WALLET_PRIVATE_KEY`
- `GOOGLE_AI_STUDIO_API_KEY`

Optional:

- `GOOGLE_AI_MODEL` (defaults to `gemini-1.5-flash`)
- `NEXT_PUBLIC_AMOY_EXPLORER_BASE` (defaults to `https://amoy.polygonscan.com`)

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Contract Expectations

The app expects this interface in the ABI:

```solidity
function storeVerification(string memory hash, bool result) public;
function checkVerification(string memory hash)
	public
	view
	returns (bool,uint,address);
```

## Demo Script (Judges)

1. Go to `/upload`
2. Upload suspicious media
3. Show generated hash + AI probability
4. Confirm transaction hash on Amoy explorer
5. Go to `/verify`
6. Re-upload same media and show on-chain verification match

## Notes

- The server signs transactions with `SERVER_WALLET_PRIVATE_KEY` for hackathon speed.
- Deepfake scoring now uses Google AI Studio (Gemini) and expects a `GOOGLE_AI_STUDIO_API_KEY`.
