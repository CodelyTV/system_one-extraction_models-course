#!/usr/bin/env bash

curl "https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/ai/run/@cf/cloudflare/clairic" \
  -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
  --json '{
    "state": "Hi! I bought the DDD course on 3 November for 49,90 €, but I paid twice. Could you refund one of the payments? Thanks, Lucía",
    "reference_date": "2026-11-23",
    "fields": {
      "customer_name": { "type": "text" },
      "purchase_date": { "type": "date" },
      "amount": { "type": "number" },
      "order_number": { "type": "text" }
    }
  }' | jq '.result.answers | map_values({value, confidence, p_null})'
