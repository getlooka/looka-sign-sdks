---
name: looka-sign-requests
description: >-
  Use when creating, following, reminding or cancelling LOOKA Sign signature requests, or reading signatures and signed PDFs.
---

# Signature requests

## Read first

- https://developers.getlooka.com/docs/consent/request-signature.md : every option, statuses, reminders, reading the signature
- https://developers.getlooka.com/docs/consent/overview.md : idempotency, expiry, limits, requests without email
- https://developers.getlooka.com/docs/consent/errors.md : error codes and rate limits
- OpenAPI: https://api.getlooka.com/docs/api/consent-public

## Do

- Set `externalRef` to your own identifier: calling again returns the existing request instead of creating another.
- Test error codes on `code`, never on `detail`.
- Keep `signatureId` and `valuesHash` with your record.
- Learn of signatures through webhooks (`looka-sign-webhooks`) rather than polling.

## Several signers in order

A document with a signing workflow refuses signature requests (`consent.workflow.required`): launch a case
with `signingCases.create(documentId, { people, externalRef })` (`POST /documents/{id}/signing-cases`).

- Read the role keys first with `signingCases.workflow(documentId)`; do not guess them.
- The workflow is set up in the LOOKA Sign editor, not through the API.
- `notify: false`: hand each `steps[].signUrl` to its person as they become expected.
- `remind`, `replace` and `cancel` work only while the case is `IN_PROGRESS`.
