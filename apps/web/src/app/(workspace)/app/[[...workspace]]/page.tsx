import {notFound} from 'next/navigation';
// Fail closed until the workspace and real authentication gates are implemented.
// This is not an authorization mechanism and exposes no tenant data.
export default function WorkspaceUnavailable(){notFound()}
