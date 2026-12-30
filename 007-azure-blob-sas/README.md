# 007 Azure Blob Storage with SAS links

Quote PDFs are stored in a private Azure Blob container. A customer can download one PDF
through a link that works for a short time. The project runs against Azurite, the local Azure
Storage emulator, so there is no account and no cost.

## Run it

```bash
npm install
npm test          # starts its own throwaway Azurite, runs 7 tests, stops it
```

To try it by hand:

```bash
npm run azurite   # terminal 1: blob emulator on port 10100
npm run demo      # terminal 2: upload a PDF, print a 60 second link, fetch it
```

You should see `With the link: 200` and `Without the signature: 403`.

## What it does

- `src/storage.ts`: `QuoteStorage` creates a private container, uploads a blob, and builds a
  SAS URL (Shared Access Signature) for one blob.
- The link is read only, valid for one blob, and lives at most one hour.
- The signature is computed locally with the account key. No call to Azure is needed.
- `test/`: 7 tests against a real Azurite process: anonymous read refused, valid link works,
  expired link refused, link for another blob refused, write with a read-only link refused,
  link with a stretched expiry refused, lifetime above one hour rejected.

## Choices and trade-offs

- **Account key SAS.** Simple and good for learning. In production I would prefer a user
  delegation SAS (signed with a Microsoft Entra identity), so the account key never lives in the app.
- **Start time 5 minutes in the past.** It tolerates clock differences between servers.
- **One blob per link, read only.** A leaked link exposes one file for a few minutes, not the container.
- **Azurite instead of the real service.** Fast and free, but not identical. I pass
  `--skipApiVersionCheck` because the SDK can be newer than the emulator.
- A SAS cannot be revoked one by one when it is signed with the account key. Short lifetimes are the protection.

## What I learned

- A SAS is just a signed query string. Changing any field (blob name, expiry, permission) breaks the signature.
- A private container answers an anonymous request with an error, so the signature is the only way in.
- Passing `now` as a parameter makes expiry testable without waiting.
- The test teardown must wait for Azurite to exit before deleting its folder, or it crashes while flushing.
