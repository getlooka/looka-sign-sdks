# Changelog

## 0.5.0

- `@getlooka/sign`: documents signed by several people (`signingCases`: workflow, create, get, list,
  remind, replace, cancel) and the `signing_case.*` webhook event types. Other packages are unchanged.

## 0.4.0

- `@getlooka/sign`: `signatures.list`, `signatures.get` and `signatures.pdf` (signed PDF).
  The examples use `LOOKA_CONSENT_API_KEY`, as the guides do. Other packages are unchanged.

## 0.3.0

- `@getlooka/sign`: test mode (`lk_test_…` keys), with `livemode` on requests and webhook events and
  `emailSkipped` on requests. Other packages are unchanged.

## 0.2.0

- `@getlooka/sign`: `documents.list({ q, deployed, tag })` and `documents.get(id)`, with tags and fields.
  Other packages are unchanged.

## 0.1.1

- `@getlooka/sign`, `@getlooka/sign-react-native`, `looka_sign`: documentation links now point to
  developers.getlooka.com. No code change.

## 0.1.0 — first public release

- `@getlooka/sign` (Node): signature requests, reminders, cancellation, `isSigned`, webhook verification.
- `com.getlooka:sign-android`, Swift package `LookaSign`, `looka_sign` (Flutter), `@getlooka/sign-react-native`:
  open a personal `signUrl` full screen and return a typed result (`signed`, `alreadySigned`, `expired`,
  `cancelled`, `unavailable`, `closed`, `error`), with bridge v1 and the shared security rules.
