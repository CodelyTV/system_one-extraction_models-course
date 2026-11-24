# How extraction models work

Run every script from its own folder. They need `jq` and the Clairic credentials: `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`.

- `1-text/extract.sh`: extracts typed fields from a customer email.
- `2-image/extract.sh`: extracts typed fields from `invoice.png`.
