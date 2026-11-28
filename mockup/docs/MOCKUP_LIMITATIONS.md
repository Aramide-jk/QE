# Mockup limitations and review decisions

This is a browser-only design prototype. Every account, campus business, runner, service zone, approval, price, payment, earning, refund, payout, rating, and message is fictional. `localStorage` holds demonstration state on the current device; clearing browser storage resets it. It is not a ledger, a secure session, or proof of any provider operation.

## Intentionally simulated

- Login, sign-up, Google, verification, and password reset do not contact identity providers or send email. Role switching in the review bar bypasses real authorization solely for design inspection.
- Payment authorization, capture, failure, void, refund, and payout controls change local demo records. They do not move money. Buyer credits are shown as unavailable by default and cannot be topped up, transferred, or withdrawn.
- Runner assignment is a local demonstration of automatic, preferred, and open offers; there is no live location, map, delivery person, offer expiry worker, transaction race, or real-time connection.
- Messages and structured vendor quotes stay in the browser. File attachment selection does not upload a file. All rates and totals are illustrative and do not validate pricing economics, tax, or payment provider capability.
- Gas Refill is a gated design preview. The station and specialist are fictional. Opening a preview or changing a simulated eligibility flag does not authorize LPG transport or launch the service. Laundry is a future-service preview and remains Coming Soon on the normal home.
- Support tickets, audit records, verification statuses, vendor settlements, bank payouts, and reconciliation panels are UI demonstrations, not operational systems.

## Current design coverage limits

The main journeys are interactive, including item customization with a live subtotal, single-vendor cart, vendor confirmation and revision, authorization and runner acceptance, grocery inquiry and quote, package/custom/gas request forms, two-cylinder gas entry, role workspaces, Wallet refund and payout states, and optional tips. Some secondary screens and edge cases in the [screen inventory](SCREEN_INVENTORY.md) remain partial or planned. In particular, full vendor product CRUD, staff management, admin pricing permissions, provider reconciliation, real chat threads, location permission flows, push notifications, complete offline recovery, laundry condition intake, live runner tracking, and robust session expiry are not implemented in this prototype. Admin pricing edits affect only new local demo quotes; no production policy engine or worker enforces them.

The prototype fee calculator demonstrates an itemized presentation, not an approved tariff. For production, quote expiry, scheduled cutoffs, stock validation, gas station measured quantity, partial refunds, cancellation compensation, and PSP settlement must follow the authoritative project decisions and be tested independently.

## Decisions for product/design review

1. Confirm the first-launch welcome content and whether the one-time introduction should be shorter; returning users already bypass it.
2. Validate the proposed exact green palette against the reference screenshots and WCAG contrast on actual devices.
3. Choose final authentication providers and minimum buyer profile fields.
4. Decide whether direct station calls are in public scope and what contact details are revealed.
5. Approve exact service-window, quote-expiry, cancellation, refund, tip, and payout language before production work.
6. Confirm multi-cylinder gas entry, station measured-quantity repricing, and specialist custody screens after the service's external approval gates are resolved.

Nothing here grants approval to build or activate production QuickErrand. The mockup is for design inspection and revision.
