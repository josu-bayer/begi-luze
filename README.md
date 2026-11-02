# Begi Luze

An investment tracker with a Basque interface, a sibling of Poltsiko Begie. It tracks stocks, ETFs and funds across several platforms, with FIFO cost basis and the figures needed for the Spanish annual tax return. Single page on Firebase, built for one person.

## Contents

- [Features](#features)
- [How it is built](#how-it-is-built)
- [Running your own copy](#running-your-own-copy)
- [Security](#security)

## Features

- Buys, sales, dividends, interest and fund transfers, each with its platform, fees and currency.
- FIFO cost basis, so each sale consumes the oldest lots first and the gain or loss is computed per lot.
- Holdings across platforms, with the gain or loss of each sale.
- Tax figures for the Spanish annual return, exported as a CSV table.
- Optional price lookups through a market-data API, with a manual price for anything the API does not cover.
- Installable on a phone.

## How it is built

- A single `index.html`. No framework, no build step.
- Firebase Cloud Firestore and Hosting, sharing a project with Poltsiko Begie.
- A network-first service worker, a web manifest and icons.
- The market-data key is typed into the app and stored with its settings, never in the code.

## Running your own copy

This repository ships with placeholder Firebase settings and no data.

1. Create a Firebase project and enable Cloud Firestore.
2. Replace the `YOUR_...` values in the `firebaseConfig` object in `index.html`.
3. Run `firebase use --add`, then `firebase deploy`.

## Security

Firestore rules are not part of this repository. The original deployment used open rules for a single user, which is not suitable for financial data on a public address. Write owner-only rules and add sign-in before entering real transactions.

## Licence

MIT. See [LICENSE](LICENSE).
