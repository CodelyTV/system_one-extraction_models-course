#!/usr/bin/env bash

curl "https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/ai/run/@cf/cloudflare/clairic" \
  -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
  --json '{
    "state": "Photo of an invoice.",
    "images": [{ "content_type": "image/png", "base64": "'"$(base64 < invoice.png | tr -d "\n")"'" }],
    "fields": {
      "supplier": { "type": "text" },
      "issue_date": { "type": "date" },
      "total": { "type": "number" },
      "lines": { "type": "list", "items": "text" }
    }
  }' | jq '.result.answers | map_values({value, confidence, p_null})'
