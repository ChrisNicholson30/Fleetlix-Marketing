// Single source of truth for the homepage FAQ.
//
// Consumed twice:
//   1. src/components/Faq.astro renders the visible <details> accordion.
//   2. src/pages/index.astro emits the FAQPage JSON-LD from the same array.
//
// Google requires FAQ rich-result content to be VISIBLE on the page and to
// match the structured data. Keeping one array feeds both, so the schema can
// never drift from what the visitor reads. Answers are plain text — no markup —
// so they serialise cleanly into the JSON-LD `acceptedAnswer.text`.

import { COMPLIANCE } from "./compliance";
import { ENTRY_MONTHLY, TOP_MONTHLY } from "./pricing";
import { SHOW_TERM_CONTRACTS } from "./featureFlags";
import { termDiscountPercent } from "./contractTerms";

export interface FaqItem {
  question: string;
  answer: string;
}

export const faqItems: FaqItem[] = [
  {
    question: "What is Fleetlix?",
    answer:
      "Fleetlix is UK-built software for managing jobs, vehicles and customer accounts. Take bookings through your website, assign work to drivers, keep track of repairs and invoice customers from the same app.",
  },
  {
    question: "Who is Fleetlix for?",
    answer:
      "Fleetlix is for people who organise work on the road, from an owner-driver managing their own bookings to teams running several depots. Dispatchers, drivers, yard staff, mechanics and office staff each see the tools they need for their part of the job.",
  },
  {
    question: "Can customers book and track jobs online?",
    answer:
      "Every operations plan lets you take booking requests through your website and share a job tracking link. From Workshop, customers can accept quotes online and view their own jobs and documents in the portal. Haulier and Network also let customers book directly through the portal.",
  },
  {
    question: "Can I schedule regular work and plan routes?",
    answer:
      "Yes. Every operations plan has a dispatch board for assigning jobs and changing runs. From Depot, you can schedule recurring jobs and see route distances and driving times. Haulier adds route optimisation from your depot. Network supports routing across multiple depots.",
  },
  {
    question: "How does Fleetlix help with sales and accounts?",
    answer:
      "You can send invoices, record payments and export data for Xero, QuickBooks or Sage 50 on every operations plan. From Depot, you can also manage credit limits, follow up on sales opportunities and track renewals. Haulier and Network offer one-way sync with Xero and QuickBooks.",
  },
  {
    question: "How much does Fleetlix cost?",
    // While the pricing cards sell term contracts, annual billing is not on
    // offer and Compliance is never term-discounted (the app's migration 343).
    answer: SHOW_TERM_CONTRACTS
      ? `The five operations plans range from £${ENTRY_MONTHLY} to £${TOP_MONTHLY} a month plus VAT on a 24-month contract. The monthly discount is ${termDiscountPercent(36)}% for 36 months, ${termDiscountPercent(48)}% for 48 months and ${termDiscountPercent(60)}% for 60 months. If you only need digital waste tracking, Fleetlix Compliance costs £${COMPLIANCE.monthly} a month plus VAT on any of those terms. Sign online and pay monthly by bank transfer.`
      : `The five operations plans cost £${ENTRY_MONTHLY} to £${TOP_MONTHLY} a month plus VAT. Annual billing costs the equivalent of ten monthly payments. Fleetlix Compliance is a separate digital waste tracking portal at £${COMPLIANCE.monthly} a month plus VAT, billed monthly with no free trial.`,
  },
  {
    question: "Do the prices include VAT?",
    answer: SHOW_TERM_CONTRACTS
      ? "No. Every price shown on the site excludes VAT. FLEETLIX LTD is VAT registered, so a UK business pays the listed price plus VAT at 20%, which most can then reclaim on their own return. VAT is added to each invoice."
      : "No. Every price shown on the site excludes VAT. FLEETLIX LTD is VAT registered, so a UK business pays the listed price plus VAT at 20%, which most can then reclaim on their own return. VAT is worked out and added at checkout. A business outside the UK can enter its VAT number at checkout and is handled under the reverse charge.",
  },
  {
    question: "How are user seats counted?",
    answer:
      `Each operations plan lists the seats available for drivers, yard staff, mechanics and office staff. One owner login is included outside the staff total. From Workshop, customer portal users are unlimited and don’t use staff seats. The standalone Fleetlix Compliance portal includes ${COMPLIANCE.users} users for digital waste records only.`,
  },
  {
    question: "Does Fleetlix support haulage operators?",
    answer:
      "Dedicated haulage support is expected in May 2027. The Haulier plan already includes multi-site customer accounts, portal bookings and route optimisation. If you have a particular type of haulage work in mind, ask us what’s available before choosing a plan.",
  },
  {
    question: "Do drivers need to install an app?",
    answer:
      "No. Open Fleetlix in a browser on a phone, tablet or computer. Drivers can also add it to their home screen for quick access to their runs and vehicle checks.",
  },
  {
    question: "Does Fleetlix handle DVSA walk-around checks?",
    answer:
      "Yes. Drivers can record checks with timestamps, photos and signatures. A failed check can flag the vehicle as off the road and become a work order. From Workshop, mechanics can also manage inspections, job cards, parts and reports.",
  },
  {
    question: "Can Fleetlix produce Waste Transfer Notes?",
    answer:
      "Yes. For skip hire and waste collections, Fleetlix creates Waste Transfer Notes and weighbridge tickets as PDFs using the details already on the job. The office can review and sign notes and retrieve them later.",
  },
  {
    question: "Does Fleetlix work offline?",
    answer:
      "Yes. Drivers can use run sheets, complete checks and capture proof of delivery without a signal. Fleetlix syncs the records with the office when the connection returns.",
  },
  {
    question: "Can I manage staff training and timesheets too?",
    answer:
      "Marshal is our separate HR and quality app. It covers sign-ins, timesheets, leave, training records, fit-to-drive checks and audit packs. Fleetlix customers get a 15% discount on Marshal.",
  },
  {
    question: "What help is available for my team?",
    answer:
      "Start with the five-minute walkthrough or arrange a live training session with us. If your organisation enables LIX, the in-app guide, you can also ask how to use the screen you’re on.",
  },
  {
    question: "Where is Fleetlix based?",
    answer:
      "FLEETLIX LTD builds Fleetlix in Glasgow for businesses across the UK.",
  },
];
