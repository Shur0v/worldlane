import { pageMetadata } from '@/src/data/previewSite';
import { CareerPage } from '@/src/sections/CareerPage';
export function generateMetadata() { return pageMetadata('/career'); }
export default function Page() { return <CareerPage />; }
