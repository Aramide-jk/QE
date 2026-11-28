# QuickErrand interactive design preview

This folder contains a standalone, fictional UI prototype for reviewing QuickErrand before production development. It uses HTML, CSS, and vanilla JavaScript. There is no build step, backend, account, real payment, live map, or external service.

## Open the mockup

Open [index.html](index.html) in a modern browser. If your browser restricts local storage for `file://` pages, serve this folder with any local static file server and open its local URL. Nothing needs to be installed for the page itself.

The first visit shows a light-green welcome experience with **Get Started** (demo signup), **Explore as Guest**, and **Log In**. Returning visits go directly to the last role's home. The buyer navigation is **Home | Orders | Wallet | Messages | Profile**; the runner navigation is **Dashboard | Jobs | Wallet | Messages | Profile**. The visual layout adapts to mobile, tablet, and desktop widths.

The buyer home page follows the supplied desktop reference: green greeting hero, six service tiles, photo-led vendor cards, custom-errand callout, sample runner cards, and recent activities. Search appears once in the top navigation, including on narrow screens. The photos in `assets/` are newly generated fictional imagery, not the people or businesses in the reference. The initial activity and runner cards are illustrative; actual demo orders replace the sample activity cards when you create requests.

## Review scenarios

Open **Review tools** in the dark bar at the top. You can switch between Buyer, Runner, Vendor, and Super Admin without real authentication. The scenario menu resets fictional demo data and prepares one of these journeys:

1. **Restaurant order:** Review the prefilled cart, submit a request, switch to Vendor → Orders to accept, return to Buyer → Orders to authorize the simulated payment, then Runner → Jobs to accept and complete the handoff. An item customization bottom sheet is also available from Food & Drinks → MamaT Kitchen → Jollof rice.
2. **Grocery quote:** Switch to Vendor → Inquiries to send a structured quote, then Buyer → Messages to approve it and add the item to the cart.
3. **Scheduled errand:** Submit the prefilled safe errand, authorize payment, then switch to Runner → Jobs to accept the eligible open request. The scheduled window and revalidation explanation remain visible.
4. **Gas Refill:** Review the gated service flow. Select a station, cylinder details, and a delivery method. Switch to the gas vendor workspace to confirm the quote. Station-managed collection, refill, return, and PIN handoff can then be simulated. The **QuickErrand approved partner** path requires the separate demo gas eligibility state.
5. **Refund and Wallet:** Cancel the prefilled eligible order and inspect Buyer → Wallet for the processing refund to the original payment method. Use the demo completion action to see a settled status.

Additional review controls include a simulated offline state, per-vendor availability, scheduled-window revalidation, and Admin → Pricing. Admin pricing changes affect new fictional quotes only; existing order snapshots stay unchanged. After a runner completes a demo job, Admin → Finance can release the earning, then Runner → Wallet can request a bank payout. Admin → Finance can mark that payout paid or failed. None of these controls moves money or changes a real account.

Use **Reset demo data** to return to the first-launch state. State is stored only in this browser's local storage. All names, vendors, prices, ratings, balances, eligibility, status transitions, and transactions are illustrative.

## Review documents

- [Screen inventory](docs/SCREEN_INVENTORY.md): routes, states, and honest implementation status.
- [User flows](docs/USER_FLOWS.md): buyer, runner, vendor, and admin journeys.
- [Design system](docs/DESIGN_SYSTEM.md): mockup colors, type, spacing, layout, and component behavior.
- [Mockup limitations](docs/MOCKUP_LIMITATIONS.md): simulation boundaries and decisions still open.

The production QuickErrand application must not be inferred from this prototype. The current project planning documents outside this folder remain the authoritative product and architecture source.
