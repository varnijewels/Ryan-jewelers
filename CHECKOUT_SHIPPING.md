# Worldwide checkout shipping

- Local development shows a **$10 worldwide shipping preview**, clearly marked as a demo. It does not submit demo prices to payment or change the store's live shipping settings.
- Production excludes the demo price and loads shipping rates from the commerce backend. The order summary and payment use the confirmed backend cart total.
- To enable worldwide purchases, configure a worldwide shipping zone in the commerce backend and attach an active fixed-rate shipping method with the final USD amount. Changing only the local demo amount does not change live prices.
- Currently, the backend offers a free US rate and rejects India with `Country not deliverable`. The country selector now uses the backend's full list of 220 countries. Worldwide backend shipping configuration must be completed before launch.
- Verified against the real API: new address creation, cart reload, saved account address, US shipping-rate selection and total, and payment-method availability. No real order or payment was submitted.
- Regression tests cover a different real backend price ($27) reaching the production total ($127 on a $100 cart) and the normal payment handler; the local $10 preview cannot invoke that handler.
