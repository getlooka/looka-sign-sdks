---
name: looka-sign-webhooks
description: >-
  Use when receiving LOOKA Sign webhooks: signature verification, events, retries and idempotent handling.
---

# Webhooks

## Read first

- https://developers.getlooka.com/docs/consent/webhooks.md : events, `Looka-Signature` header, verification code, retries

## Do

- Verify the signature on the raw request body, before parsing it, with the code of the guide or the server SDK `@getlooka/sign`.
- Keep the secret in `LOOKA_WEBHOOK_SECRET`; the user sets it, from Settings, Webhooks.
- Answer quickly and ignore an event `id` already handled.
- Handle `signature.completed` and `request.expired`.
- Never mark a person as consented from the browser redirection alone.

## Signing workflows

`signing_case.step_signed`, `signing_case.completed`, `signing_case.refused` and `signing_case.cancelled`
carry `caseId`, `externalRef` and `status`. A completed case also sends `signature.completed`: act on one
of the two, not both.
