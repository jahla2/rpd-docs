import {useId,type ReactNode} from 'react';
import {Button} from './controls';
export type Column<Row>={id:string;label:string;numeric?:boolean;cell:(row:Row)=>ReactNode};
export function DataTable<Row>({caption,columns,rows,rowKey}:{caption:string;columns:readonly Column<Row>[];rows:readonly Row[];rowKey:(row:Row)=>string}){
 const hintId=useId();
 return <div className="ui-table-wrap"><p id={hintId} className="ui-table-hint">Scroll horizontally to see all columns when needed.</p><div className="ui-table-scroll" role="region" aria-label={caption} aria-describedby={hintId} tabIndex={0}><table className="ui-table"><caption>{caption}</caption><thead><tr>{columns.map(column=><th key={column.id} scope="col" className={column.numeric?'ui-table-numeric':undefined}>{column.label}</th>)}</tr></thead><tbody>{rows.length?rows.map(row=><tr key={rowKey(row)}>{columns.map(column=><td key={column.id} className={column.numeric?'ui-table-numeric':undefined}>{column.cell(row)}</td>)}</tr>):<tr><td colSpan={columns.length}>No records available.</td></tr>}</tbody></table></div></div>
}
export function Pagination({page,pageCount,onChange}:{page:number;pageCount:number;onChange:(page:number)=>void}){
 const last=Math.max(1,pageCount);
 return <nav className="ui-pagination" aria-label="Table pagination"><Button variant="secondary" disabled={page<=1} onClick={()=>onChange(page-1)}>Previous</Button><span role="status">Page {page} of {last}</span><Button variant="secondary" disabled={page>=last} onClick={()=>onChange(page+1)}>Next</Button></nav>
}
