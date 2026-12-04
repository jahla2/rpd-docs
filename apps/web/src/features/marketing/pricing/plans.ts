export const plans=[
 {id:'sandbox',name:'Free sandbox',audience:'Explore the product',price:'$0',suffix:'concept',description:'Evaluate the experience with built-in samples before choosing a plan.',features:['Synthetic sample playground','Explore structured JSON','Inspect source evidence'],cta:'Try a sample',href:'/#playground'},
 {id:'developer',name:'Developer',audience:'Build an integration',price:'TBD',suffix:'pricing pending',description:'Proposed API-focused tier for teams building document pipelines.',features:['API access (planned product)','Custom schemas (planned)','Batch processing and webhooks (planned)'],cta:'Explore API',href:'/#developers'},
 {id:'business',name:'Business',audience:'Operate at scale',price:'TBD',suffix:'pricing pending',description:'Proposed workspace for document operations and financial review.',features:['Adaptive extraction (planned)','Review and workflow tools (planned)','ERP reconciliation foundation'],cta:'Explore workflows',href:'/product/workflows'},
 {id:'enterprise',name:'Enterprise',audience:'Deploy on your terms',price:'Custom',suffix:'concept',description:'Proposed private deployment and organization-specific requirements.',features:['Self-hosted deployment foundation','Private model options (planned)','Advanced access controls (planned)'],cta:'View contact preview',href:'/contact'}
] as const;
export const comparison=[
 {name:'Synthetic playground',values:['Available in preview','Available in preview','Available in preview','Available in preview']},
 {name:'Custom schema builder',values:['Concept','Planned','Planned','Planned']},
 {name:'API and batch automation',values:['Not specified','Planned','Planned','Planned']},
 {name:'Review and workflows',values:['Not specified','Not specified','Planned','Planned']},
 {name:'ERP reconciliation',values:['Not specified','Not specified','MVP foundation','MVP foundation']},
 {name:'Private deployment',values:['Not specified','Not specified','Not specified','Proposed option']},
 {name:'Monthly units and overage',values:['TBD','TBD','TBD','Custom / TBD']}
] as const;
export const pricingFAQs=[
 ['Are these final prices?','No. These are product plan concepts. Paid prices, included units and commercial terms require approval. No purchase or subscription is offered here.'],
 ['How does the usage estimator work?','It multiplies a page count by example operation units. These illustrative units are not a finalized metering policy and cannot calculate a dollar charge.'],
 ['What happens if a document requires review?','Review and failure billing policy is not finalized. The eventual ledger must distinguish logical billable operations from retries and avoid duplicate charges.'],
 ['Can I purchase extra units?','Not yet. Quotas, overage pricing and payment handling will be designed and approved before hosted subscriptions are enabled.'],
 ['Is self-hosting included?','A Docker-based backend foundation exists. The Enterprise concept includes private deployment; licensing and support terms are separate and not finalized.'],
 ['Can I try extraction now?','Use the built-in sample playground. It uses synthetic documents and prewritten output, not real OCR or AI inference.']
] as const;
