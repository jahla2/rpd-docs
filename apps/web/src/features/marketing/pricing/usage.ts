// Illustrative metering model for UI evaluation only. Not approved commercial rates.
export const operations=[
 {id:'parse',label:'Parse only',units:1,description:'Example: one unit per page.'},
 {id:'standard',label:'Parse + standard extraction',units:3,description:'Example: one parse unit and two extraction units per page.'},
 {id:'high',label:'Parse + high effort extraction',units:5,description:'Example: one parse unit and four extraction units per page.'}
] as const;
export type OperationId=typeof operations[number]['id'];
export const MAX_PAGES=1000000;
export function estimateUsage(raw:string,operation:OperationId):{pages:number;units:number;unitsPerPage:number}|null{
 if(!/^\d+$/.test(raw.trim()))return null;
 const pages=Number(raw);
 if(!Number.isSafeInteger(pages)||pages<1||pages>MAX_PAGES)return null;
 const selected=operations.find(item=>item.id===operation);
 if(!selected)return null;
 return {pages,units:pages*selected.units,unitsPerPage:selected.units};
}
