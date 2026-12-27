import { pageMetadata } from '@/src/data/previewSite';
import { VideoPage } from '@/src/sections/VideoPage';
export function generateMetadata() { return pageMetadata('/video'); }
export default function Page() { return <VideoPage />; }
