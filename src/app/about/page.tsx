import { pageMetadata } from '@/src/data/previewSite';
import { AboutPage } from "@/src/sections/AboutPage";
export function generateMetadata() { return pageMetadata('/about'); }
export default function Page() { return <AboutPage />; }
