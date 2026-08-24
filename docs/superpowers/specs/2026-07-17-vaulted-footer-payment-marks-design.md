# VAULTED Footer Payment Marks Design

## Goal

Add Visa, Mastercard, American Express, PayPal and Apple Pay marks to the lowest
footer information row without implying that the demo storefront has an active
payment connection.

## Selected direction

Use a compact `PaymentMethods` component between the storefront status and the
back-to-top link. Each mark sits on a small white badge with consistent height and
spacing. Desktop uses a horizontal row; narrow screens wrap the badges beneath the
`Planned payment methods` label.

The component uses brand icons from a maintained icon library. It does not redraw
logos with CSS, plain text, inline SVG or generated imagery.

## Content and compliance

- Label the group `Planned payment methods`.
- Give the group an accessible name.
- Preserve the statement that payment connections are not active in the demo.
- Do not call the methods accepted, supported or available until checkout is connected.

## Verification

- Unit test the five methods, compliance copy and accessible group label.
- Run lint, typecheck and the focused unit test.
- Capture the rendered footer at desktop and mobile widths.
- Compare the supplied reference and focused implementation capture together.

