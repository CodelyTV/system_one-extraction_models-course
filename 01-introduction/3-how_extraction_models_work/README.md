# How extraction models work

Run every script from its own folder. They need `jq` and the Clairic credentials: `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`.

- `1-text/extract.sh`: extracts typed fields from a customer message, including a date resolved against `reference_date` and `total_paid`, which is not written in the message and the model computes from the price and the customs fee.
- `2-image/extract.sh`: extracts typed fields from `invoice.png`.
