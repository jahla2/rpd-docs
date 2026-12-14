export const navGroups = [
 {label:'Product',links:[['Extraction','/product/extraction'],['Classification','/product/classification'],['Split & merge','/product/splitting'],['Visual review','/product/review'],['Workflows','/product/workflows'],['Reconciliation','/product/reconciliation']]},
 {label:'Solutions',links:[['Finance & AP','/solutions/finance'],['Procurement','/solutions/procurement'],['Logistics','/solutions/logistics'],['Contracts','/solutions/contracts']]},
 {label:'Developers',links:[['API documentation','/docs'],['API example','/#developers']]},
 {label:'Resources',links:[['Benchmarks','/benchmarks'],['Blog','/blog'],['Changelog','/changelog'],['Status','/status']]},
 {label:'Company',links:[['About us','/about'],['Contact','/contact'],['Trust center','/security']]},
] as const;
export const previewRoutes = {
 '/playground':'Extraction sample','/pricing':'Pricing','/about':'About us','/contact':'Contact','/security':'Trust center','/docs':'Developer documentation','/benchmarks':'Benchmarks','/blog':'Blog','/changelog':'Changelog','/status':'Service status','/privacy':'Privacy policy','/terms':'Terms and conditions','/login':'Sign in','/signup':'Create your account','/forgot-password':'Reset password',
 '/product/extraction':'Extraction','/product/classification':'Classification','/product/splitting':'Split & merge','/product/review':'Visual review','/product/workflows':'Workflows','/product/reconciliation':'Reconciliation','/solutions/finance':'Finance & AP','/solutions/procurement':'Procurement','/solutions/logistics':'Logistics','/solutions/contracts':'Contracts',
} as const;
export type PreviewPath = keyof typeof previewRoutes;
export function isPreviewPath(path:string):path is PreviewPath{return Object.hasOwn(previewRoutes,path)}
 
// One registry separates completed public pages from navigation-only previews.
export const implementedPublicPaths = ['/','/playground','/pricing','/about','/contact','/product/extraction','/product/classification','/product/splitting','/product/review','/product/workflows','/product/reconciliation','/solutions/finance','/solutions/procurement','/solutions/logistics','/solutions/contracts','/docs','/benchmarks','/security','/blog','/changelog','/status','/privacy','/terms','/login','/signup','/forgot-password'] as const;
export function isImplementedPublicPath(path:string){return implementedPublicPaths.some(p=>p===path)}
export function isPlaceholderPath(path:string):path is PreviewPath{return isPreviewPath(path)&&!isImplementedPublicPath(path)}
export function navigationStatus(path:string){return path.startsWith('/#')?'Landing page':isImplementedPublicPath(path)?'Product preview':'Coming soon'}
export function destinationHeading(path:PreviewPath){return path==='/about'?'About RPD Docs':path==='/contact'?'Contact RPD Docs':path==='/product/extraction'?'Document Extraction':path==='/product/classification'?'Document Classification':path==='/product/splitting'?'Document Split & Merge':path==='/product/review'?'Visual Review':path==='/product/workflows'?'Document Workflows':path==='/product/reconciliation'?'ERP Reconciliation':path==='/solutions/finance'?'Finance & Accounts Payable':previewRoutes[path]}

// Auth previews have dedicated routes, not the marketing catch-all.
export const authPreviewPaths=['/login','/signup','/forgot-password'] as const;
export type AuthPreviewPath=typeof authPreviewPaths[number];
export function isAuthPreviewPath(path:string):path is AuthPreviewPath{return authPreviewPaths.some(value=>value===path)}
export function isMarketingPlaceholderPath(path:string):path is PreviewPath{return isPlaceholderPath(path)&&!isAuthPreviewPath(path)}
