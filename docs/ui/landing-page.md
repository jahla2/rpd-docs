# Landing page — section-by-section specification

Route /; build complete page before pricing, other public pages or dashboard. Original React components in marketing feature. Working hero: "Turn documents into data you can trust." Subhead: "Extract, validate and reconcile business documents in one intelligent platform." Avoid implying proposed capabilities already work; label roadmap/preview appropriately.

| ID | Section / component | Content & interaction | Mobile behavior |
|---|---|---|---|
| L01 | MarketingHeader | rpd.docs logo; Product, Solutions, Developers, Resources, Company, Pricing, Sign in, Get started. Accessible dropdowns with real destinations or explicit coming-soon labels. | Drawer, no horizontal overflow |
| L02 | Hero | Headline, short benefit, Try a sample + Explore the API links; show document-to-data transformation, not stock illustration. | Stack, full-width CTAs |
| L03 | ExtractionPlayground | Built-in synthetic invoice sample PDF/image, highlighted evidence, Fields/JSON tabs, copy sample JSON, switch sample type; clear demo label; no server upload during UI phase. | Document/results tabs or stack |
| L04 | SupportedDocuments | Invoices, supplier statements, bank statements as existing MVP categories, other types/formats marked planned; separate format/type support. | Two-column or stacked cards |
| L05 | HowItWorks | Upload → Understand → Extract → Verify; explain native text/OCR, schema, evidence, review; optional reconcile/export downstream. | Vertical steps |
| L06 | ProductFeatures | Extraction, classification, splitting, Schema Studio, visual review, workflows; current vs planned labels; link product pages. | 1–2 columns |
| L07 | FinanceSection | Invoice/statement + ERP dataset → match/exception/review/export; concrete synthetic example. | Stacked flow |
| L08 | AdaptiveIntelligence | Fast / Standard / High routing, evidence-based validation, unknown-document path; proposed architecture, no speed claims. | Stacked cards |
| L09 | BenchmarkSection | Actual measured results only; until available explain methodology, synthetic tests and targets clearly as targets. Link /benchmarks. | Readable rows/cards |
| L10 | DevelopersSection | API overview, verified example only after route audit, JSON example, copy and docs links. | Scroll code locally |
| L11 | IntegrationsDeployment | JSON/CSV/XLSX, ERP, API, planned webhooks; self-host and hosted options distinguish availability. | Stack |
| L12 | TrustSection | Actual privacy/security posture and review evidence; no unverified SOC2/GDPR/HIPAA badges. | Stack |
| L13 | PricingPreview | Free sandbox / Developer / Business / Enterprise concept; no invented paid prices or purchase flow. Link pricing. | Stack |
| L14 | FAQ | Formats, schemas, unknown types, extraction accuracy, local/cloud, security, pricing; accessible accordion. | Full width |
| L15 | FinalCTA | Try sample / contact or waitlist only if configured; no dead controls. | Stack |
| L16 | Footer | Product, solutions, developers, company, pricing, privacy, terms, contact, changelog/status when ready; copyright verified owner. | Accordion or columns |

Each section: implement independent React component, verify desktop/tablet/mobile, keyboard/focus and reduced motion, semantic heading order, screenshot at 390 and 1440, review content/links, then check its task. Assemble full page with consistent spacing, metadata/Open Graph, crawlable content, canonical URL configured at deploy, optimized original assets, no layout shift. Test 320–1440 widths and all breakpoints. UI completion requires all L01–L16, no broken links (unbuilt routes can have explicit preview pages during local development), no console errors, design review and tests. Performance targets LCP <=2.5s, INP <=200ms, CLS <=0.1 at p75 in real deployment; lab checks provisional, not guarantees. No public release until claims, legal and security gates.
