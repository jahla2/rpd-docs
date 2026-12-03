export const navGroups = [
 {label:'Product',links:[['Extraction','/product/extraction'],['Classification','/product/classification'],['Split & merge','/product/splitting'],['Visual review','/product/review'],['Workflows','/product/workflows'],['Reconciliation','/product/reconciliation']]},
 {label:'Solutions',links:[['Finance & AP','/solutions/finance'],['Procurement','/solutions/procurement'],['Logistics','/solutions/logistics'],['Contracts','/solutions/contracts']]},
 {label:'Developers',links:[['API documentation','/docs'],['API example','/#developers']]},
 {label:'Resources',links:[['Benchmarks','/benchmarks'],['Blog','/blog'],['Changelog','/changelog'],['Status','/status']]},
 {label:'Company',links:[['About us','/about'],['Contact','/contact'],['Trust center','/security']]},
] as const;
export const previewRoutes = {
 '/pricing':'Pricing','/about':'About us','/contact':'Contact','/security':'Trust center','/docs':'Developer documentation','/benchmarks':'Benchmarks','/blog':'Blog','/changelog':'Changelog','/status':'Service status','/privacy':'Privacy policy','/terms':'Terms and conditions','/login':'Sign in','/signup':'Get started','/forgot-password':'Reset password',
 '/product/extraction':'Extraction','/product/classification':'Classification','/product/splitting':'Split & merge','/product/review':'Visual review','/product/workflows':'Workflows','/product/reconciliation':'Reconciliation','/solutions/finance':'Finance & AP','/solutions/procurement':'Procurement','/solutions/logistics':'Logistics','/solutions/contracts':'Contracts',
} as const;
export type PreviewPath = keyof typeof previewRoutes;
export function isPreviewPath(path:string):path is PreviewPath{return Object.hasOwn(previewRoutes,path)}

