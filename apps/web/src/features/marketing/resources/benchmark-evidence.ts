// Synthetic quality job evidence, not real-document OCR performance.
export const smokeEvidence={
 revision:'a1712da1df8195497ae7e7def1d08fbeb33f8e50',run:'47090859851',job:'144199098318',
 documentCount:2,classificationCount:13,fields:{correct:10,total:10},cells:{correct:4,total:4},reconciliationF1:1,classificationAccuracy:1
} as const;
export const targets=[
 ['General field accuracy','≥97%'],['Critical financial field accuracy','≥99%'],['Transaction row recall','≥99%'],['Column mapping / table cell accuracy','≥98%'],['Evidence coverage of accepted observed fields/cells','100%'],['Reconciliation auto-approval precision','≥99.9%']
] as const;
export const evaluationMetrics=[
 ['Extraction quality','Field precision and recall, normalized and decimal-exact values, document exact match, missing and extra rows.'],
 ['Financial safety','Transaction row recall, false auto-matches, unsupported changes, evidence coverage and review-required rate.'],
 ['Latency and throughput','Cold and warm p50/p95/p99, queue wait, service time, failures and concurrent load, separated by route and hardware.']
] as const;
