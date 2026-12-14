import {Card,Section} from '@/components/ui/primitives';
import {CoverageIcon,type CoverageIconName} from '@/components/ui/CoverageIcon';
const documents=[
 {title:'Invoices',description:'Header fields and line items.',icon:'receipt-text'},
 {title:'Supplier statements',description:'Balances and transaction rows.',icon:'clipboard-list'},
 {title:'Bank statements',description:'Account, period and transaction data.',icon:'landmark'}
] satisfies readonly {title:string;description:string;icon:CoverageIconName}[];
export function SupportedDocuments(){
 return <Section id="L04" anchor="document-types" title="Document coverage: current and planned" description="The current backend MVP covers invoices, supplier statements and bank statements. Additional document types are planned. File format recognition and semantic classification are separate capabilities." alt>
  <div className="grid three coverage-documents">{documents.map(({title,description,icon})=><Card title={title} key={title} appearance="plain" tag={<CoverageIcon name={icon}/> }><p>{description}</p></Card>)}</div>
  <div className="coverage-strip">
   <div className="coverage-input"><CoverageIcon name="files"/><div><strong>Existing input foundation</strong><p>PDF and images; specific format behavior still needs representative testing.</p></div></div>
   <div className="coverage-input"><CoverageIcon name="file-plus-2"/><div><strong>Planned expansion</strong><p>DOCX, XLSX, CSV, TXT, JSON, TIFF, XML, HTML, EML; receipts, purchase orders, contracts and more.</p></div></div>
  </div>
 </Section>
}
