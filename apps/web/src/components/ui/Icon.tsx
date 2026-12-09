import type {SVGProps} from 'react';

// Original, decorative 24-unit line glyphs. Interactive names belong on their buttons or links.
const paths = {
  "overview": "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  "documents": "M6 3h8l4 4v14H6zM14 3v5h4M9 12h6M9 16h6",
  "extractions": "M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M7 12h10",
  "schemas": "M5 3h14v6H5zM12 9v5M5 14h14M5 14v3M19 14v3M3 17h4v4H3zM17 17h4v4h-4z",
  "classes": "M4 4h6l10 10-6 6L4 10zM7 7h.01",
  "split-merge": "M4 5h5l6 14h5M4 19h5l6-14h5M17 2l3 3-3 3M17 16l3 3-3 3",
  "workflows": "M3 3h6v6H3zM15 15h6v6h-6zM6 9v9h9M15 3h6v6h-6zM9 6h6",
  "reviews": "M5 5h14v16H5zM9 3h6v4H9zM8 13l3 3 5-6",
  "datasets": "M4 6a8 3 0 0 0 16 0 8 3 0 0 0-16 0zM4 6v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0",
  "reconciliation": "M4 7h16M4 17h16M7 4l-3 3 3 3M17 14l3 3-3 3",
  "exports": "M6 3h9l4 4v14H6zM12 9v8M9 14l3 3 3-3",
  "api-keys": "M14 3a5 5 0 1 0 0 10l-9 9-3-3 3-3h3v-3l3-3M17 6h.01",
  "webhooks": "M12 3a3 3 0 1 0 0 6M12 9l-6 8M12 9l6 8M6 17a3 3 0 1 0 0 6M18 17a3 3 0 1 0 0 6M9 20h6",
  "jobs": "M3 12h4l3-7 4 14 3-7h4",
  "docs": "M3 5h7l2 2 2-2h7v15h-7l-2 2-2-2H3zM12 7v15",
  "billing": "M4 5h16v14H4zM4 10h16M7 15h4",
  "members": "M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM2 21v-3a7 7 0 0 1 14 0v3M16 4a4 4 0 0 1 0 7M18 14a5 5 0 0 1 4 5v2",
  "settings": "M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2 2M16.4 16.4l2 2M18.4 5.6l-2 2M7.6 16.4l-2 2M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
  "chevronDown": "m6 9 6 6 6-6",
  "chevronLeft": "m15 6-6 6 6 6",
  "chevronRight": "m9 6 6 6-6 6",
  "menu": "M4 6h16M4 12h16M4 18h16",
  "arrowRight": "M4 12h16m-6-6 6 6-6 6",
  "arrowUpRight": "M7 17 17 7M7 7h10v10",
  "play": "M8 5l12 7-12 7z",
  "pause": "M9 5v14M15 5v14",
  "mail": "M3 5h18v14H3zM3 6l9 7 9-7",
  "lock": "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3",
  "plus": "M12 5v14M5 12h14",
  "document": "M6 3h8l4 4v14H6zM14 3v5h4M9 12h6M9 16h6",
  "classification": "M4 4h6l10 10-6 6L4 10zM7 7h.01",
  "split": "M4 5h5l6 14h5M4 19h5l6-14h5M17 2l3 3-3 3M17 16l3 3-3 3",
  "review": "M5 5h14v16H5zM9 3h6v4H9zM8 13l3 3 5-6",
  "schema": "M5 3h14v6H5zM12 9v5M5 14h14M5 14v3M19 14v3M3 17h4v4H3zM17 17h4v4h-4z",
  "workflow": "M3 3h6v6H3zM15 15h6v6h-6zM6 9v9h9M15 3h6v6h-6zM9 6h6",
  "extraction": "M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M7 12h10"
} as const;
export type IconName = keyof typeof paths;
type IconProps = Pick<SVGProps<SVGSVGElement>,'className'> & {name:IconName;size?:'small'|'default'|'feature'};
export function Icon({name,size='default',className}:IconProps){
 return <svg className={['ui-icon','ui-icon-'+size,className].filter(Boolean).join(' ')} data-icon={name} aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="var(--icon-stroke)" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>;
}
