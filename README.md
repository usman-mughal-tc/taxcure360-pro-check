# TaxCure360 Pro Member Check

Lightweight public API used by TaxCure360 2-step checkout to confirm whether an email belongs to a Pro Member.

## Endpoints

- `POST /api/check-pro-member` with JSON `{ "email": "member@example.com" }`
- `GET /api/check-pro-member?email=member@example.com`
- `OPTIONS /api/check-pro-member` for CORS preflight

CORS headers:

- `Access-Control-Allow-Origin: *`
- `Access-Control-Allow-Methods: GET, POST, OPTIONS`
- `Access-Control-Allow-Headers: Content-Type`

## Responses

Pro Member:

```json
{ "isProMember": true, "couponCode": "PROMEMBER50" }
```

Not a Pro Member:

```json
{ "isProMember": false }
```

If `GHL_PIT_TOKEN` is missing:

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

Set `GHL_PIT_TOKEN` in the published app secrets. The token is a GoHighLevel Private Integration Token with contacts read access for the TaxCure360 sub-account.
