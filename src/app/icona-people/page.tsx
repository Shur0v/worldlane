import { pageMetadata } from '@/src/data/previewSite';
import { PeoplePage } from "@/src/sections/PeoplePage";
export function generateMetadata() { return pageMetadata('/icona-people'); }
export default function Page() { return <PeoplePage />; }
