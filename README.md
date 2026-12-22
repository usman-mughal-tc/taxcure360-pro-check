# TaxCure360 Pro Member Check

Checkout API used by TaxCure360 2-step checkout to confirm whether an email belongs to a Pro Member.

## Endpoint

- `POST /api/check-pro-member` with JSON `{ "email": "member@example.com" }`
- `OPTIONS /api/check-pro-member` for CORS preflight

Every lookup must include the shared checkout secret as either:

- `x-checkout-key: <CHECKOUT_API_KEY>`
- `Authorization: Bearer <CHECKOUT_API_KEY>`

Missing or invalid keys return `401` `{ "error": "Unauthorized" }`.

## CORS

Browser calls are allowed only from:

- `https://api.taxcure360.com`
- `https://app.taxcure360.com`
- `https://taxcure360.com`
- `https://www.taxcure360.com`

Allowed request headers: `Content-Type`, `Authorization`, `x-checkout-key`.

## Responses

Pro Member:

```json
{ "isProMember": true, "couponCode": "PROMEMBER50" }
```

Not a Pro Member:

```json
{ "isProMember": false }
```

If `TAXCURE360_GHL_TOKEN` or `CHECKOUT_API_KEY` is missing:

```json
{ "error": "Service not configured" }
```

The API never returns contact names, phones, addresses, or raw GoHighLevel records.

## Lookup rules

The service searches GoHighLevel contacts in sub-account `xvog8xzoz2M7MlTSlyLd`, matches the email case-insensitively, and treats the contact as a Pro Member only when a tag equals `pro member` after trim and lowercase. Partial tags such as `legacy pro member` do not match.

## Local run

```bash
npm install
npm run dev
```

Set `TAXCURE360_GHL_TOKEN` and `CHECKOUT_API_KEY` in the published app secrets. The GoHighLevel token is a Private Integration Token with contacts read access for the TaxCure360 sub-account. Checkout pages and the status-page test form send `CHECKOUT_API_KEY` on each lookup.
