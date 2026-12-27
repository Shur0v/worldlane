import { pageMetadata } from '@/src/data/previewSite';
import { WeddingsPage } from "@/src/sections/WeddingsPage";
export function generateMetadata() { return pageMetadata('/weddings'); }
export default function Page() { return <WeddingsPage />; }
