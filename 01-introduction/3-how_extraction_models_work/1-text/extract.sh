#!/usr/bin/env bash

curl "https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/ai/run/@cf/cloudflare/clairic" \
  -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
  --json '{
    "state": "Hi, my order just arrived and the T-shirt is torn 😞 It cost €24.95 and I also had to pay €12.40 in customs because I ordered it to the Canary Islands on 20 November. What should I do?",
    "reference_date": "2026-11-24",
    "fields": {
      "purchase_date": { "type": "date" },
      "product": { "type": "text" },
      "issue": { "type": "text" },
      "price": { "type": "number", "decimals": 2 },
      "customs_fee": { "type": "number", "decimals": 2 },
      "destination": { "type": "text" },
      "total_paid": {
        "type": "number",
        "decimals": 2,
        "instructions": "The total amount the customer paid: the product price plus the customs fee."
      }
    }
  }' | jq '.result.answers | map_values({value, confidence, p_null})'
