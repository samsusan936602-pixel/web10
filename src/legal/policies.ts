import { siteConfig } from "@/src/config/site-config";

export interface PolicySection {
  heading: string;
  paragraphs: readonly string[];
}

export interface Policy {
  slug: PolicySlug;
  title: string;
  summary: string;
  effectiveDate: string;
  sections: readonly PolicySection[];
}

export const policySlugs = [
  "privacy",
  "cookies",
  "terms",
  "shipping",
  "returns",
  "accessibility",
  "warranty-care",
  "intellectual-property",
  "orders-cancellations",
  "payment-security",
] as const;

export type PolicySlug = (typeof policySlugs)[number];

export const policies: Record<PolicySlug, Policy> = {
  privacy: {
    slug: "privacy",
    title: "Privacy Policy",
    summary: "How VAULTED collects, uses, shares and protects personal information.",
    effectiveDate: siteConfig.policyEffectiveDate,
    sections: [
      {
        heading: "Scope",
        paragraphs: [
          `This Privacy Policy applies to information processed by ${siteConfig.legalEntity}, operating the VAULTED storefront, customer-care channels and related services. It does not cover third-party sites or services that publish their own privacy notices.`,
        ],
      },
      {
        heading: "Categories of information",
        paragraphs: [
          "Depending on how you use the store, we may process identifiers and contact details; account credentials; billing, delivery and transaction information; products viewed or purchased; support communications; device, browser and network information; and privacy or communication preferences.",
          "Payment providers process payment credentials under their own terms. VAULTED does not require full payment-card numbers to be stored in the storefront.",
        ],
      },
      {
        heading: "Sources and purposes",
        paragraphs: [
          "We receive information directly from you, automatically from your browser or device, and from service providers involved in payment, fraud prevention, fulfillment and customer support.",
          "We use information to provide accounts and carts, process and deliver orders, communicate about purchases, respond to requests, prevent fraud, maintain security, comply with law and improve store performance. Optional analytics or advertising uses depend on your applicable choices and consent.",
        ],
      },
      {
        heading: "How information is disclosed",
        paragraphs: [
          "Information may be disclosed to contracted providers that support hosting, payments, fraud prevention, fulfillment, communications and professional services; to authorities when legally required; or as part of a merger, financing, reorganization or sale of business assets.",
          "VAULTED does not sell personal information for money. If an activity is treated as a sale, sharing or targeted advertising under applicable law, you may opt out through Your Privacy Choices.",
        ],
      },
      {
        heading: "Retention and security",
        paragraphs: [
          "We retain information for the period reasonably necessary for the purpose collected, including order fulfillment, customer support, accounting, fraud prevention, dispute resolution and legal obligations. Retention depends on the type of record, sensitivity, operational need and applicable limitation periods.",
          "We use administrative, technical and organizational safeguards appropriate to the nature of the information. No transmission or storage system can be guaranteed completely secure.",
        ],
      },
      {
        heading: "U.S. state privacy rights",
        paragraphs: [
          "Depending on your state and whether legal thresholds apply, you may have rights to request access, correction, deletion or portability; to opt out of sale, sharing or targeted advertising; to limit certain sensitive-information uses; and to appeal a denied request. VAULTED may verify your identity and may retain information where an exception applies.",
          "Use Your Privacy Choices to manage optional technologies. A recognized Global Privacy Control signal is treated as an opt-out request for the browser or device where required by applicable law.",
        ],
      },
      {
        heading: "Children’s privacy",
        paragraphs: [
          "The store is intended for a general audience and is not directed to children under 13. VAULTED does not knowingly collect personal information from a child under 13 without legally required parental authorization. Contact us if you believe a child has provided personal information.",
        ],
      },
      {
        heading: "Changes and contact",
        paragraphs: [
          `We may update this policy to reflect changes in our services, practices or legal obligations. The effective date identifies the latest revision. Use the Contact page, email ${siteConfig.supportEmail}, or write to ${siteConfig.legalEntity}, ${siteConfig.businessAddress}.`,
        ],
      },
    ],
  },
  cookies: {
    slug: "cookies",
    title: "Cookie Preferences",
    summary: "How browser storage and similar technologies support the storefront.",
    effectiveDate: siteConfig.policyEffectiveDate,
    sections: [
      {
        heading: "Necessary technologies",
        paragraphs: [
          "Necessary cookies or browser storage support security, cart contents, sign-in state, privacy selections and other services you request. These technologies are required for core store functions and cannot be disabled through the preference center.",
        ],
      },
      {
        heading: "Preferences and analytics",
        paragraphs: [
          "Preference technologies remember choices such as privacy settings. Optional analytics may help measure traffic and performance only when enabled under the applicable consent setting.",
        ],
      },
      {
        heading: "Advertising and controls",
        paragraphs: [
          "Advertising or targeted-advertising technologies remain off unless enabled through the applicable choice. You can change optional settings through Your Privacy Choices. Browser controls may also remove stored data, but doing so can reset carts, sessions or saved preferences.",
          "A recognized Global Privacy Control signal overrides conflicting sale, sharing or targeted-advertising preferences where required by applicable law.",
        ],
      },
    ],
  },
  terms: {
    slug: "terms",
    title: "Terms of Use",
    summary: "The terms governing access to VAULTED and purchases from the store.",
    effectiveDate: siteConfig.policyEffectiveDate,
    sections: [
      {
        heading: "Acceptance and eligibility",
        paragraphs: [
          `VAULTED is operated by ${siteConfig.legalEntity}. By using the store, you agree to these Terms and the policies incorporated by reference. You must have legal capacity to enter a binding contract and provide accurate information when creating an account or placing an order.`,
        ],
      },
      {
        heading: "Accounts",
        paragraphs: [
          "You are responsible for safeguarding account credentials and for activity conducted through your account. Notify VAULTED promptly of suspected unauthorized access. We may restrict or close accounts used fraudulently or in violation of these Terms.",
        ],
      },
      {
        heading: "Products, pricing and orders",
        paragraphs: [
          "We aim to present product descriptions, compatibility, images, prices and availability accurately. Minor color or packaging differences may occur. We may correct errors, update information, limit quantities or cancel an affected order and issue any required refund.",
          "Submitting an order is an offer to purchase. An automated acknowledgment confirms receipt, not acceptance. Acceptance occurs when VAULTED confirms fulfillment or ships the order.",
        ],
      },
      {
        heading: "Payments and taxes",
        paragraphs: [
          "Prices are shown in U.S. dollars unless stated otherwise. Shipping charges, taxes and other required amounts are displayed before order submission. You authorize the selected payment provider to charge the final order total.",
        ],
      },
      {
        heading: "Acceptable use",
        paragraphs: [
          "You may not violate law, infringe rights, submit false information, interfere with store operation, introduce malicious code, scrape the service in a manner that burdens it, bypass security or use the store for fraudulent resale or payment activity.",
        ],
      },
      {
        heading: "Disclaimers and liability",
        paragraphs: [
          "Product compatibility depends on the dimensions, condition and handling of the protected item. Follow listing specifications and care warnings. Except for express written terms and rights that cannot legally be excluded, the store and its content are provided without additional warranties.",
          "To the maximum extent permitted by law, VAULTED is not liable for indirect, incidental, special or consequential loss. Nothing in these Terms limits liability or consumer rights that applicable law does not allow to be limited.",
        ],
      },
      {
        heading: "General terms",
        paragraphs: [
          "These Terms are governed by applicable law without depriving consumers of mandatory protections in their place of residence. If any provision is unenforceable, the remaining provisions continue in effect. Failure to enforce a provision is not a waiver.",
          `We may update these Terms prospectively. Material changes will be identified by a revised effective date. Use the Contact page or email ${siteConfig.supportEmail} with questions.`,
        ],
      },
    ],
  },
  shipping: {
    slug: "shipping",
    title: "Shipping & Delivery",
    summary: "Processing, delivery estimates, charges and delay handling.",
    effectiveDate: siteConfig.policyEffectiveDate,
    sections: [
      {
        heading: "Processing and delivery",
        paragraphs: [
          `Orders are normally prepared within ${siteConfig.processingTime}. Estimated carrier transit is ${siteConfig.deliveryEstimate}. Business days exclude weekends and U.S. federal holidays.`,
          "Delivery estimates begin after carrier acceptance and are not guaranteed arrival dates. Available destinations and delivery services are shown at checkout.",
        ],
      },
      {
        heading: "Charges and addresses",
        paragraphs: [
          "Shipping charges, taxes and other required fees are displayed before an order is submitted. Customers are responsible for providing a complete, accurate and deliverable address. Contact VAULTED promptly if an address needs correction; changes cannot be guaranteed after fulfillment begins.",
        ],
      },
      {
        heading: "Delays and cancellations",
        paragraphs: [
          "If VAULTED cannot ship within the promised time, we will provide a revised estimate and any cancellation or refund option required by law. If an order is cancelled because it cannot be shipped, the applicable amount, including required shipping charges, will be refunded to the original payment method.",
        ],
      },
      {
        heading: "Loss or damage",
        paragraphs: [
          "Inspect the package after delivery. Report a missing, damaged or incorrect shipment through the Contact page with the order reference and supporting photographs where available. Keep the packaging until the claim is resolved.",
        ],
      },
    ],
  },
  returns: {
    slug: "returns",
    title: "Returns & Refunds",
    summary: "Eligibility, return shipping and refund timing.",
    effectiveDate: siteConfig.policyEffectiveDate,
    sections: [
      {
        heading: "Eligibility",
        paragraphs: [
          `Return requests must be submitted within ${siteConfig.returnWindow}. Eligible products must be unused, undamaged, complete and in their original packaging, with proof of purchase.`,
          "Items marked final sale and products that cannot be resold for health, safety or integrity reasons are not returnable when that restriction is clearly disclosed before purchase. Statutory rights for defective or misdescribed products are not limited.",
        ],
      },
      {
        heading: "Starting a return",
        paragraphs: [
          "Submit a request through the Contact page before sending an item. Include the order reference, item, reason and photographs for damage or defects. Approved instructions and the correct return destination will be provided with the authorization.",
          "Do not send returns to an address shown on a parcel label unless VAULTED has confirmed that address for the return.",
        ],
      },
      {
        heading: "Return shipping",
        paragraphs: [
          "VAULTED pays reasonable return shipping for damaged, defective or incorrect items. For preference, fit or compatibility returns, the customer is responsible for return shipping. Use protective packaging and a trackable service; VAULTED is not responsible for customer-arranged returns lost in transit.",
        ],
      },
      {
        heading: "Inspection and refunds",
        paragraphs: [
          `After the return is received and inspected, an approved refund is issued to the original payment method within ${siteConfig.refundTiming}. Financial institutions may require additional posting time.`,
          "Original shipping charges are refunded only where required by law or when the return results from a VAULTED error, defect or misdescription. Unauthorized, used, incomplete or damaged returns may be declined to the extent permitted by law.",
        ],
      },
    ],
  },
  accessibility: {
    slug: "accessibility",
    title: "Accessibility Statement",
    summary: "VAULTED’s approach to accessible shopping and customer support.",
    effectiveDate: siteConfig.policyEffectiveDate,
    sections: [
      {
        heading: "Our approach",
        paragraphs: [
          "VAULTED targets WCAG 2.2 Level AA and tests keyboard navigation, focus visibility, reflow, reduced motion and assistive-technology semantics.",
        ],
      },
      {
        heading: "Feedback",
        paragraphs: [
          "If you encounter an accessibility barrier, use the Contact page and select Accessibility feedback. Describe the page, feature, assistive technology and problem so the issue can be investigated.",
        ],
      },
      {
        heading: "Ongoing work",
        paragraphs: [
          "Accessibility is an ongoing practice. Automated checks are combined with keyboard, reflow and semantic reviews, and known barriers are prioritized according to customer impact.",
        ],
      },
    ],
  },
  "warranty-care": {
    slug: "warranty-care",
    title: "Warranty & Product Care",
    summary: "Product care, manufacturer coverage and statutory rights.",
    effectiveDate: siteConfig.policyEffectiveDate,
    sections: [
      {
        heading: "Product care",
        paragraphs: [
          "Follow the material-specific care instructions, compatibility details and warnings shown on each published product page.",
        ],
      },
      {
        heading: "Warranty coverage",
        paragraphs: [
          "Unless a product listing expressly states otherwise, VAULTED does not provide a separate written seller warranty. A manufacturer warranty, when offered, is governed by the manufacturer’s published terms and is made available with the product information or upon request before purchase.",
          "This policy does not exclude implied warranties or other consumer rights that cannot be limited under applicable law.",
        ],
      },
      {
        heading: "Claims",
        paragraphs: [
          "Use the Contact page with the order reference, product details, description of the issue and supporting photographs. Do not discard the product or packaging while a claim is under review.",
        ],
      },
    ],
  },
  "intellectual-property": {
    slug: "intellectual-property",
    title: "Intellectual Property & Takedown",
    summary: "Ownership, licensed materials and rights-reporting procedures.",
    effectiveDate: siteConfig.policyEffectiveDate,
    sections: [
      {
        heading: "Site materials",
        paragraphs: [
          "The store’s original text, layout, graphics and other materials are owned by or licensed to VAULTED and are protected by applicable intellectual-property laws. Product names, logos and trademarks belong to their respective owners and are used to identify compatible or offered products.",
          "The catalog uses source-authorized product information and approved localized media. No ownership is claimed over third-party marks beyond applicable rights or permissions.",
        ],
      },
      {
        heading: "Report a concern",
        paragraphs: [
          "Use the Contact page and select Rights or takedown concern. Identify the protected work or right, the material at issue and its location, your contact information, the basis of your authority, and a good-faith statement explaining the concern. Reports may be shared with the affected content provider where appropriate.",
        ],
      },
      {
        heading: "Permitted use",
        paragraphs: [
          "You may view and use the store for personal shopping. No license is granted to reproduce, distribute, modify or commercially exploit store materials except as permitted by law or written authorization.",
        ],
      },
    ],
  },
  "orders-cancellations": {
    slug: "orders-cancellations",
    title: "Orders & Cancellations",
    summary: "Order acceptance, changes, quantity limits and cancellations.",
    effectiveDate: siteConfig.policyEffectiveDate,
    sections: [
      {
        heading: "Order acceptance",
        paragraphs: [
          "Adding an item to a cart does not reserve inventory. Submitting an order is an offer to purchase. An order acknowledgment confirms receipt; acceptance occurs when fulfillment is confirmed or the order ships.",
        ],
      },
      {
        heading: "Order changes and cancellations",
        paragraphs: [
          "Contact VAULTED promptly to request a change or cancellation. Requests cannot be guaranteed after processing begins. If cancellation is confirmed before shipment, the cancelled amount is returned to the original payment method.",
        ],
      },
      {
        heading: "Availability and verification",
        paragraphs: [
          "VAULTED may limit quantities, request verification or cancel an order affected by inventory error, pricing error, suspected fraud, payment failure, destination restriction or other lawful reason. Any captured amount for a cancelled item will be refunded.",
        ],
      },
      {
        heading: "Shipping delays",
        paragraphs: [
          "When a shipment is delayed beyond the promised time, VAULTED will provide the notice, revised estimate, consent option, cancellation option and prompt refund required by applicable law.",
        ],
      },
    ],
  },
  "payment-security": {
    slug: "payment-security",
    title: "Payment & Security",
    summary: "Accepted payment methods, authorization and transaction safeguards.",
    effectiveDate: siteConfig.policyEffectiveDate,
    sections: [
      {
        heading: "Accepted methods",
        paragraphs: [
          "VAULTED accepts Visa, Mastercard, American Express, PayPal and Apple Pay where shown at checkout. Availability can depend on device, location, currency and payment-provider eligibility.",
        ],
      },
      {
        heading: "Payment authorization",
        paragraphs: [
          "You authorize the selected payment provider to validate the payment method and charge the amount displayed at order submission. A temporary authorization may appear before final capture. Orders may be held or cancelled if authorization fails or fraud screening cannot be completed.",
        ],
      },
      {
        heading: "Payment security",
        paragraphs: [
          "Payment credentials are processed by payment providers using their security controls. VAULTED does not require full payment-card numbers to be stored in the storefront. No online system can guarantee absolute security, and customers should protect account and device access.",
        ],
      },
      {
        heading: "Refunds and disputes",
        paragraphs: [
          "Approved refunds are sent to the original payment method. Contact VAULTED first if a charge appears incorrect so the order can be reviewed. This does not limit rights provided by the payment provider or applicable law.",
        ],
      },
    ],
  },
};
