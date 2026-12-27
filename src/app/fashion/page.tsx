import { pageMetadata } from '@/src/data/previewSite';
import { FashionPage } from "@/src/sections/FashionPage";
export function generateMetadata() { return pageMetadata('/fashion'); }
export default function Page() { return <FashionPage />; }
