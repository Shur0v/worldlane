import { pageMetadata } from '@/src/data/previewSite';
import { MagazinePage } from '@/src/sections/MagazinePage';
export function generateMetadata() { return pageMetadata('/magazine'); }
export default function Page() { return <MagazinePage />; }
