# Broker prospects — Scotland & England (first pass, 16 Dec 2026)

**Goal:** get waste brokers onto **Broker Free** (`https://fleetlix.app/broker/sign-up`), so that every broker
brings its carrier panel with it. Each broker who joins can lead to 10–150+ carriers, because
the referral mechanic (two months of Pro for each carrier who completes 10 jobs in 30 days) gives
them a reason to bring their hauliers onto Fleetlix.

> **What's here:** (1) a hand-picked shortlist of named brokers, found by web search, below; and
> (2) **full prospect lists pulled from the official registers on 16 Dec 2026**, in
> [`broker-prospects/`](broker-prospects/). The registers give name, address and registration number,
> but **no emails or phone numbers**: get those from each firm's website or LinkedIn.

## The register data (the main list)

| File | Source | Rows | What it is |
|---|---|---|---|
| `broker-prospects/england-waste-brokers-priority.csv` | Environment Agency register (upper tier) | **413** | Live **broker-only** registrations (no carrier licence) whose name sounds like a waste business. **Start here.** Priority A (6) = "broker" in the name, B (290) = waste/skip/recycling name with Ltd, C = the rest |
| `broker-prospects/england-all-broker-only-registrations.csv` | same | 3,123 | Every live broker-only registration in England, including non-waste firms (logistics, construction, traders). Mine it later |
| `broker-prospects/scotland-waste-brokers-sepa.csv` | SEPA public register | **651** | Live Scottish broker authorisations. A (33) = broker-only and waste-named, B (173) = other broker-only, C (445) = also licensed to carry (may own a fleet, so check eligibility) |

**What the numbers show.** Of 152,491 upper-tier registrations in England, only 3,123 are broker-only, and
Scotland has about 250 broker-only firms. It is a small, findable market: you could
reach every waste broker in Scotland in a few weeks.

**Spread across England (waste-named broker-only):** London 69 · South East 55 · North West 52 · East of England 49 ·
West Midlands 46 · Yorkshire 41 · South West 28 · East Midlands 26 · North East 20.

**Register checks on the shortlist:** Waste Managed (Newcastle) and Direct365online (Wigan) are **broker-only**.
Waste Cloud Ltd (Dalkeith, EH22) is a SEPA broker. BusinessWaste, 1st Waste, UKWR, NRC, Reconomy and Powerday hold
*carrier + broker* registrations. Many brokers register as carriers to be safe, so that alone doesn't
make them ineligible; ask whether they run their own fleet. Wastesource wasn't found under that name
(it is probably registered under a different legal name).

**Caveats:** the register lists the *registered* address, which is often an accountant's office. A few rows in the SEPA file are
overseas or Northern Ireland (BT) firms that hold Scottish broker authorisations; they are still prospects, but
not local ones. "Entity" in the Scotland file is guessed from the name (Ltd/Limited = company).

---

## How the outreach fits together

```mermaid
mindmap
  root((Broker network push))
    Who to target
      Tier A: independent national brokers
        Wastesource, Waste Managed, BusinessWaste.co.uk
        1st Waste, UK WSL, UKWR, NRC, Direct365
      Tier B: Scottish brokers and hybrids
        WRC Recycling, Frasers, Waste Cloud
        Scotland DWT Phase 1 on 1 Jan 2027 is the hook
      Tier C: online skip marketplaces
        Hippo, Skip Hire Network
      Tier D: operators that also broker
        Reconomy, Powerday, Mick George
        May fail the Broker Free eligibility rule
    Where to find more
      EA public register, upper tier brokers
      SEPA register of brokers and dealers
      letsrecycle Waste Broker directory
      Hub-4 Waste Brokers directory
      WMBA, the brokers' trade body
    The pitch
      Free forever, no card
      5 carriers, 2 users, 150 jobs a month
      Earn Pro by introducing carriers
      DWTS Phase 2 makes tracking a broker problem
      Margin visibility
    Rules
      PECR: B2B corporate email OK with opt out
      Sole traders and partnerships need consent
      No cash bounties
      Never say approved, certified or partner
    Measure it
      UTM tag per tier
      Signups per tier
      Carriers per broker
```

---

## Tier A: independent national brokers (best fit, start here)

These are brokers with no fleet of their own, matching the eligibility line, and each has a large network of hauliers.

| # | Company | Base / coverage | Why they fit | Website |
|---|---|---|---|---|
| 1 | **Wastesource** | Bristol; nationwide | Independent broker; says it has 150+ accredited suppliers; retail, hospitality and construction | wastesource.co.uk |
| 2 | **Waste Managed** | Newcastle office; UK-wide | Broker since 2011; says it has 36,000 customers | wastemanaged.co.uk |
| 3 | **BusinessWaste.co.uk** | York; UK-wide, Scotland via SEPA carriers | Upper-tier broker; says it has 30,000+ customers; has a Glasgow page | businesswaste.co.uk |
| 4 | **1st Waste Management** | National | Calls itself the UK's largest independent waste broker (25+ years) | — (search "1st Waste Management") |
| 5 | **UK Waste Solutions (UK WSL)** | National | Pure brokerage model using regional firms; founding member of WMBA | — |
| 6 | **UK Waste & Recycling (UKWR)** | Knowsley, Liverpool | Describes itself as a broker and resource management company | — |
| 7 | **National Resource Consortium (NRC)** | National | Listed as a broker on letsrecycle; says it serves 20,000+ businesses | — |
| 8 | **Direct365** | National, including a Scotland page | Broker for SMEs | direct365.co.uk |
| 9 | **Advantage Waste Brokers Ltd** | Preston | Listed on Hub-4 under waste brokers | — |
| 10 | **Waste Experts** | National, including Inverness, Aberdeen, Dundee | Specialist and hazardous waste (WEEE, batteries); check whether it is registered as a broker | wasteexperts.co.uk |

## Tier B: Scotland (the hook is DWT Phase 1 on 1 Jan 2027)

| # | Company | Base | Notes | Website |
|---|---|---|---|---|
| 11 | **WRC Recycling** | Glasgow | Explicitly offers "waste brokerage" across Scotland, plus skip hire | wrcrecycling.co.uk |
| 12 | **Frasers Waste Management** | Glasgow; Central Belt | Says it is registered as a carrier **and broker** | fraserswastemanagement.co.uk |
| 13 | **Waste Cloud Ltd** | Scotland, England, Wales | Licensed skip and rubbish-removal **broker** | — |
| 14 | **Waste Management Scotland** | Glasgow / Edinburgh | Check whether it brokers | wastemanagementscotland.com |
| 15 | **J & M Murdoch** | Neilston, Glasgow | Mostly an operator; a carrier prospect rather than a broker | jmmurdoch.com |
| 16 | **Hamilton Waste & Recycling** | Glasgow, Lothians, Borders | Operator; a **carrier** prospect (good for a broker's panel) | hamiltonwaste.com |

Scotland gave a thin result: most Scottish firms that came up are carriers, not brokers. The SEPA
register (filtered to "broker or dealer") is the way to get a proper Scottish list. See *Next steps*.

## Tier C: online skip marketplaces (each brings very many carriers, but slower to win)

| # | Company | Notes |
|---|---|---|
| 17 | **Skip Hire Network** | UK-wide skip broker linked to Recycling Lives; Trustpilot 2.5/5 shows a problem with carrier reliability that Fleetlix addresses |
| 18 | **HIPPO** | Bags and skips delivered by local partners; also sold through Wickes. Part of Reconomy (see Tier D) |

## Tier D: operators that also broker (check eligibility first)

**Reconomy**, **Powerday** (national brokerage launched outside London), **Mick George**, **B&M Waste Services**.
These own fleets, so they **fail the Broker Free eligibility rule** ("no owned containers, no owned fleet").
Approach them about the operator tiers, or as partners, not with the free broker link.

## Directories for more names

- letsrecycle **Waste Broker** category — letsrecycle.com/suppliers/waste-broker
- Hub-4 **Waste Brokers** directory — hub-4.com/directory/category/waste-brokers
- **WMBA** (Waste Management Brokers Association) — the brokers' trade body. Founders were UK WSL, Specialist Waste Recycling and Newstar Environmental. Selling to the association could reach all its members at once.
- **EA public register** — filter on "Broker" + "Upper Tier", searchable by town.

---

## Outreach link

Send them to the **/brokers page** with UTM tags rather than straight to the app, so attribution
is kept (the marketing site saves UTMs):

```
https://fleetlix.com/brokers?utm_source=outreach&utm_medium=email&utm_campaign=broker-tierA
```

Use `broker-tierB-scotland` etc. per tier so you can see which group converts. Use the direct app link
(`https://fleetlix.app/broker/sign-up`) only for warm contacts who have already said yes.

## Draft first email (short)

> **Subject:** Free broker desk for your carrier panel, before DWTS lands
>
> Hi {name},
>
> {Company} arranges waste for clients through a network of carriers. Fleetlix gives brokers a free
> desk to run that panel: jobs, carrier documents and margins in one place, all ready for digital
> waste tracking.
>
> Broker Free is free for good, with no card: 5 carriers, 2 users and 150 jobs a month. When you bring your carriers on,
> you earn months of Broker Pro (unlimited).
>
> Sign up in two minutes: {link}
>
> Happy to show you around in 15 minutes if that's easier.
>
> {signature}
> *Not interested? Reply "no thanks" and I won't contact you again.*

## Compliance checklist (UK PECR / GDPR)

- Unsolicited marketing email to **limited companies and LLPs** is allowed, but you must say who you are and **offer an opt-out** every time.
- **Sole traders and partnerships** count as individuals: you need consent first. Phone or LinkedIn them instead.
- Use generic or role addresses (info@, sales@) where you can. Record your legitimate interest and keep a suppression list.
- Follow the copy rules: never "approved / certified / partner". Only "Listed on Defra's compatible software list".
- No cash incentives for sign-ups (see the runbook's referral rule).

## Next steps

1. ~~Pull the official registers.~~ Done: see the CSVs. Re-pull each quarter to catch new brokers (a new
   registration is the best moment to reach them, because they are choosing their tools).
2. Work the Scotland A list (33) first, while the 1 Jan 2027 DWT Phase 1 deadline is in the news, then the England A/B list.
3. Find a named ops or partnerships contact for each A/B firm (website or LinkedIn).
4. Send Tier A + B in week 1 and follow up on day 4 and day 10. Start Tier C after 5+ brokers are live, to use as social proof.
5. Track **carriers per broker**, the number that drives the network effect.

## Sources

- [NetRegs — broker registration](https://www.netregs.org.uk/environmental-topics/waste/waste-carriers-brokers-and-dealers/waste-brokers-or-dealers-who-needs-to-register/)
- [SEPA — acting as a broker or dealer (EASR, from 1 Apr 2026)](https://beta.sepa.scot/regulation/authorisations-and-compliance/easr-authorisations/waste-activities/acting-as-a-broker-or-dealer-of-waste-easr-sc-036/)
- [EA public register](https://environment.data.gov.uk/public-register/waste-carriers-brokers/registration) (data pulled 16 Dec 2026)
- [SEPA public register search](https://search-the-register.sepa.org.uk/find-waste-transporters-brokers) (data pulled 16 Dec 2026)
- [letsrecycle — Waste Broker directory](https://letsrecycle.com/suppliers/waste-broker)
- [Hub-4 — Waste Brokers](https://hub-4.com/directory/category/waste-brokers)
- [Wastesource](https://wastesource.co.uk/about) · [Waste Managed](https://www.wastemanaged.co.uk/?p=14915) · [BusinessWaste Glasgow](https://www.businesswaste.co.uk/locations/waste-management-glasgow/)
- [1st Waste (ChemicalUK exhibitor)](https://www.chemicalukexpo.com/exhibitors/1st-waste-management-237754/) · [UK WSL brokerage model](https://www.letsrecycle.com/news/uk-wsl-targets-growth-through-brokerage-model) · [UKWR](https://www.environmental-expert.com/companies/uk-waste-recycling-ltd-ukwr-40160)
- [Expertsure (Direct365)](https://www.expertsure.com/uk/commercial-waste/top-companies/) · [Waste Experts Inverness](https://wasteexperts.co.uk/locations/inverness-waste-disposal)
- [WRC Recycling brokerage](https://wrcrecycling.co.uk/waste-brokerage-2/) · [Frasers Waste Management](https://fraserswastemanagement.co.uk/) · [Waste Management Scotland](https://www.wastemanagementscotland.com/)
- [Skip Hire Network (Trustpilot)](https://www.trustpilot.com/review/www.skiphirenetwork.com) · [HIPPO business skips](https://hippowaste.co.uk/business-skip-hire)
- [Powerday national brokerage](https://letsrecycle.com/news/powerday-expands-beyond-london-with-national-waste-brokerage-service/) · [Reconomy](https://www.reconomy.com/what-we-do/recycle/waste-management/)
- [WMBA founding](https://www.letsrecycle.com/news/outsourcing-firms-establish-waste-management-brokers-association/)
