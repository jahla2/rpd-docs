// Separate registry: never add these destinations to public or customer navigation.
export const adminDestinations=[
 {path:'/admin',label:'Overview',icon:'overview',group:'Platform'},
 {path:'/admin/tenants',label:'Tenants',icon:'datasets',group:'Platform'},
 {path:'/admin/users',label:'Users & access',icon:'members',group:'Platform'},
 {path:'/admin/jobs',label:'Processing queues',icon:'jobs',group:'Operations'},
 {path:'/admin/health',label:'System health',icon:'jobs',group:'Operations'},
 {path:'/admin/models',label:'OCR & AI models',icon:'extractions',group:'Operations'},
 {path:'/admin/billing',label:'Usage & billing',icon:'billing',group:'Governance'},
 {path:'/admin/security',label:'Security & incidents',icon:'api-keys',group:'Governance'},
 {path:'/admin/audit',label:'Audit logs',icon:'reviews',group:'Governance'},
 {path:'/admin/settings',label:'Platform settings',icon:'settings',group:'Governance'}
] as const;
export type AdminPath=typeof adminDestinations[number]['path'];
export const adminGroups=['Platform','Operations','Governance'] as const;
export function isAdminPath(path:string):path is AdminPath{return adminDestinations.some(item=>item.path===path)}
