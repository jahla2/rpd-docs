export const articles=[
 {slug:'evidence-before-approval',category:'Financial workflows',title:'Why evidence belongs before financial approval',summary:'Connect extracted fields to their source, validate the numbers and route exceptions before exporting.',sections:[
 ['Start with the original','Keep the original document separate from derived text and structured output. A field should carry a source reference so a reviewer can trace a value back to its page or region.'],
 ['Validate before matching','Compare currency, supplier identity, reference and exact decimal amounts. A matching total alone does not establish that two transactions belong together.'],
 ['Route exceptions to review','Missing evidence, conflicting values and ambiguous matches should remain unresolved until a reviewer can inspect the source. A confidence score cannot replace an approval rule.'],
 ['Export the reviewed result','Record the accepted value and provenance, then export only the approved version. The public reconciliation example illustrates these steps using fictional data.']
 ],related:'/product/reconciliation',relatedLabel:'Explore reconciliation'},
 {slug:'measure-document-quality',category:'Evaluation',title:'How to evaluate document extraction quality',summary:'Separate OCR, field accuracy, table structure, coverage and latency rather than relying on one headline score.',sections:[
 ['Build a representative test set','Use authorized documents with verified labels. Include difficult scans, unfamiliar layouts, multi-page tables and searchable PDFs. Hold out suppliers or layouts to reduce leakage.'],
 ['Measure more than one outcome','Score field values and row/cell alignment independently. Record missing and unexpected items, unknown classes, errors and review-required cases.'],
 ['Keep performance reproducible','Record the software revision, model configuration, execution provider, hardware and cold or warm state. Include failed requests in coverage reporting.'],
 ['Be explicit about evidence','Synthetic regression tests help detect code changes but do not establish representative OCR accuracy. Publish measured results and limitations separately from release targets.']
 ],related:'/benchmarks',relatedLabel:'Explore evaluation methodology'},
 {slug:'integrate-async-document-jobs',category:'Developer guides',title:'Designing an asynchronous document integration',summary:'Use readiness, scoped credentials, job identifiers and terminal outcomes to avoid assuming uploads have completed processing.',sections:[
 ['Check readiness first','A process may be running while its storage, database or processing dependencies are unavailable. Use the readiness route of the configured local API before submitting work.'],
 ['Keep credentials off the browser','Use provisioned scoped credentials in a trusted service. Do not place real API keys in public examples or browser storage.'],
 ['Track the job, not just the upload','Keep returned document, job and run identifiers. Poll or resume job events according to the documented contract. An accepted upload does not establish a completed result.'],
 ['Handle review and failures','Treat review-required, failed and cancelled outcomes distinctly. Confirm the canonical artifact is available before consuming it. See the source-audited API guide for the actual routes and boundaries.']
 ],related:'/docs',relatedLabel:'Explore developer documentation'}
] as const;
export type Article=(typeof articles)[number];
export function findArticle(slug:string):Article|undefined{return articles.find(article=>article.slug===slug)}
