export const workspaceGroups=[
 {label:'Main',items:[{path:'/app',label:'Overview',mark:'OV',description:'Workspace overview and processing activity.'}]},
 {label:'Intelligence',items:[
  {path:'/app/documents',label:'Documents',mark:'DO',description:'Document list and upload preview.'},
  {path:'/app/extractions',label:'Extraction Runs',mark:'EX',description:'Schema-driven extraction runs and results.'},
  {path:'/app/schemas',label:'Schema Studio',mark:'SC',description:'Structured schema design and testing.'},
  {path:'/app/classes',label:'Classification',mark:'CL',description:'Document classes and unknown outcomes.'},
  {path:'/app/split-merge',label:'Split & Merge',mark:'SM',description:'Page grouping and document lineage.'}
 ]},
 {label:'Automation',items:[
  {path:'/app/workflows',label:'Workflows',mark:'WF',description:'Workflow configuration and routing.'},
  {path:'/app/reviews',label:'Review Inbox',mark:'RI',description:'Evidence and exceptions requiring review.'}
 ]},
 {label:'Finance',items:[
  {path:'/app/datasets',label:'ERP Datasets',mark:'DS',description:'Import mapping and dataset validation.'},
  {path:'/app/reconciliation',label:'Reconciliation',mark:'RC',description:'Compare source and ERP records.'},
  {path:'/app/exports',label:'Exports',mark:'XP',description:'Approved output versions and formats.'}
 ]},
 {label:'Developers',items:[
  {path:'/app/api-keys',label:'API Keys',mark:'AK',description:'Credential lifecycle and scopes preview.'},
  {path:'/app/webhooks',label:'Webhooks',mark:'WH',description:'Endpoint and delivery configuration.'},
  {path:'/app/jobs',label:'Activity & Jobs',mark:'JB',description:'Job stages, attempts and processing events.'},
  {path:'/docs',label:'API Documentation',mark:'AP',description:'Source-audited public API documentation.'}
 ]},
 {label:'Workspace',items:[
  {path:'/app/billing',label:'Usage & Billing',mark:'UB',description:'Usage and quota preview.'},
  {path:'/app/members',label:'Members & Roles',mark:'MR',description:'Membership and role configuration.'},
  {path:'/app/settings',label:'Settings & Audit',mark:'ST',description:'Workspace configuration and audit history.'}
 ]}
] as const;
export const workspaceDestinations=workspaceGroups.flatMap(group=>group.items.map(item=>({...item,group:group.label})));
export function findWorkspaceDestination(path:string){return workspaceDestinations.find(item=>item.path===path)}
export function isWorkspacePreviewPath(path:string){return path.startsWith('/app')&&workspaceDestinations.some(item=>item.path===path)}
export function searchWorkspace(query:string){const term=query.trim().toLowerCase();return term?workspaceDestinations.filter(item=>(item.label+' '+item.group+' '+item.description).toLowerCase().includes(term)):[]}
