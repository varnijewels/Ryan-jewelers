# Courier tracking setup

The local tracking page supports account order numbers, courier tracking numbers/AWBs belonging to the signed-in account, and existing guest email + confirmation-code links. An AWB must be saved on the order fulfillment by the store before customers can find that order by AWB. Product names come from the authorized order; couriers do not supply the store’s product catalogue.

## Live courier connection

The server uses [AfterShip Tracking API 2026-07](https://www.aftership.com/docs/tracking/fcd9acb5f448a-api-overview) so the store can use different couriers. When an authorized shipment is not already registered, its tracking number is registered with carrier auto-detection. The response is polled on page load/Refresh status, with a one-minute cache. AfterShip collects carrier scans asynchronously; an initial lookup can be pending, and an AWB that cannot be identified needs a supported courier slug/additional carrier fields in AfterShip. This is not GPS tracking.

1. Create/choose the store’s AfterShip Tracking account and an API key with Tracking read and create access. See [authentication](https://www.aftership.com/docs/tracking/quickstart/authentication). Check the account’s supported couriers and API plan/quota before enabling it. No account or plan has been created by this change.
2. Set private `AFTERSHIP_API_KEY` in local `.env`, then restart the local server. Set the same private variable on the live server when deployment is authorized. Never use a `PUBLIC_` prefix.
3. Save a real courier AWB on a test order’s fulfillment. Its `courierName` is displayed when supplied. `courierSlug` can disambiguate a known AfterShip carrier; otherwise auto-detection is used. For carriers requiring ship dates, account numbers or other tracking fields, configure that tracking in AfterShip before testing the storefront.
4. Sign in as the order owner, choose **Courier tracking number / AWB**, and search. Confirm product name, carrier, delivery status and scan history against the carrier’s official tracking page. Test a second courier before calling multi-courier tracking verified.
5. Repeat using the order number and a valid guest confirmation link. Test another account cannot retrieve that order, missing/invalid AWBs, pending scans and temporary provider failures.
6. Run `bun run test:unit --run tests/ryans-courier-tracking.test.ts tests/ryans-shipment-tracking.test.ts tests/ryans-order-tracking.test.ts tests/ryans-order-tracking-ui.test.ts` and `bun run build`.
7. Push/deploy only when the user requests it, then repeat the real-order checks on the live domain. Key configuration and real-order checks are still pending until valid credentials and shipments are available.

Only tracking number, an optional courier slug and a deterministic store-scoped tracking ID are sent when registering a shipment. Customer names, addresses, email and phone are not sent. Display data is restricted to carrier status, carrier name, safe HTTPS tracking link, estimate and scan city/state/country; provider contacts and signed-by data are not returned. Guest order access remains protected by the existing email/code API, and account AWB search uses the authenticated customer order API. No public endpoint exposes the provider credential or performs arbitrary paid tracking registrations.

If no key is configured, the saved shipment information remains visible and the page explicitly says live updates are unavailable. Failures preserve saved details, never mark an order delivered, and can be retried. No success response is fabricated.

The bounded process cache deduplicates refreshes for one minute. Multiple server processes use separate caches; deterministic registration IDs and duplicate-response handling reduce duplicate registrations. Share this cache if the deployment needs a centralized quota across instances.

AWB lookup currently scans the authenticated account-order pages and reads order details only when list records omit fulfillment relations. It stops after a 15-second request deadline or invalid pagination. Very large accounts should use order-number lookup until the backend provides an indexed AWB endpoint.
