import { pageMetadata } from '@/src/data/previewSite';
import { StoriesPage } from '@/src/sections/StoriesPage';
export function generateMetadata() { return pageMetadata('/stories'); }
export default function Page() { return <StoriesPage />; }
