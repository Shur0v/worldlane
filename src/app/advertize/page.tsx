import { pageMetadata } from '@/src/data/previewSite';
import { AdvertizePage } from "@/src/sections/AdvertizePage";
export function generateMetadata() { return pageMetadata('/advertize'); }
export default function Page() { return <AdvertizePage />; }
