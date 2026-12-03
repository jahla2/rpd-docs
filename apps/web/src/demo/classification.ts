import {freezeFixture} from './freeze-fixture.ts';
// Fixed synthetic page snippets; rules below are illustrative, not the production classifier.
export type ClassId='invoice'|'supplier_statement'|'bank_statement'|'custom_purchase_order'|'unknown';
export type SampleId='invoice'|'statement'|'bank'|'purchase-order'|'ambiguous'|'unknown';
type SourceLine={id:string;text:string};
export type ClassificationSample={id:SampleId;name:string;filename:string;lines:readonly SourceLine[]};
export const classificationSamples:readonly ClassificationSample[]=[
 {id:'invoice',name:'Invoice',filename:'sample-invoice.pdf',lines:[{id:'l1',text:'TAX INVOICE'},{id:'l2',text:'Invoice number: INV-001'},{id:'l3',text:'Amount due: USD 1,250.00'}]},
 {id:'statement',name:'Supplier statement',filename:'sample-statement.pdf',lines:[{id:'l1',text:'STATEMENT OF ACCOUNT'},{id:'l2',text:'Supplier account: AC-001'},{id:'l3',text:'Closing balance: NZD 513.35'}]},
 {id:'bank',name:'Bank statement',filename:'sample-bank.pdf',lines:[{id:'l1',text:'BANK STATEMENT'},{id:'l2',text:'Bank account: DEMO-01'},{id:'l3',text:'Closing balance: USD 2,400.00'}]},
 {id:'purchase-order',name:'Purchase order (custom example)',filename:'sample-po.pdf',lines:[{id:'l1',text:'PURCHASE ORDER'},{id:'l2',text:'PO number: PO-100'},{id:'l3',text:'Requested delivery: 2026-12-15'}]},
 {id:'ambiguous',name:'Conflicting document',filename:'sample-conflict.pdf',lines:[{id:'l1',text:'TAX INVOICE'},{id:'l2',text:'Invoice number: INV-002'},{id:'l3',text:'BANK STATEMENT'},{id:'l4',text:'Bank account: DEMO-02'}]},
 {id:'unknown',name:'Unrecognized document',filename:'sample-unknown.pdf',lines:[{id:'l1',text:'GENERAL CORRESPONDENCE'},{id:'l2',text:'Reference: EXAMPLE-12'},{id:'l3',text:'Thank you for your inquiry.'}]}
];
export const classLabels:Record<ClassId,string>={invoice:'Invoice',supplier_statement:'Supplier statement',bank_statement:'Bank statement',custom_purchase_order:'Purchase order (custom)',unknown:'Unknown document'};
type Rule={id:Exclude<ClassId,'unknown'>;markers:readonly string[]};
const knownRules:readonly Rule[]=[
 {id:'invoice',markers:['TAX INVOICE','Invoice number:']},
 {id:'supplier_statement',markers:['STATEMENT OF ACCOUNT','Supplier account:']},
 {id:'bank_statement',markers:['BANK STATEMENT','Bank account:']}
];
const customRule:Rule={id:'custom_purchase_order',markers:['PURCHASE ORDER','PO number:']};
export type ClassificationResult={classId:ClassId;reason:string;route:'extraction_preview'|'manual_review';evidence:readonly SourceLine[];matchedClasses:readonly ClassId[]};
export function getClassificationSample(id:string){return classificationSamples.find(sample=>sample.id===id)??classificationSamples[0]}
export function classifyPreview(sample:ClassificationSample,customEnabled=false):ClassificationResult{
 const rules=customEnabled?[...knownRules,customRule]:knownRules;
 const matches=rules.map(rule=>({id:rule.id,lines:sample.lines.filter(line=>rule.markers.some(marker=>line.text.startsWith(marker)))})).filter(match=>match.lines.length>=2);
 const matchedClasses=matches.map(match=>match.id);
 if(matches.length!==1)return {classId:'unknown',route:'manual_review',reason:matches.length?'Conflicting class indicators. Keep for review.':'No complete class rule matched. Keep for review.',evidence:sample.lines.filter(line=>matches.some(match=>match.lines.some(e=>e.id===line.id))),matchedClasses};
 const match=matches[0];return {classId:match.id,route:match.id==='custom_purchase_order'?'manual_review':'extraction_preview',reason:match.id==='custom_purchase_order'?'Example custom rule matched; extraction schema is not configured.':'Two illustrative class markers matched.',evidence:match.lines,matchedClasses};
}

freezeFixture(classificationSamples);
freezeFixture(classLabels);
