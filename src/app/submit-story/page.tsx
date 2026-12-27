import { pageMetadata } from '@/src/data/previewSite';
import { SubmitStoryPage } from "@/src/sections/SubmitStoryPage";
export function generateMetadata() { return pageMetadata('/submit-story'); }
export default function Page() { return <SubmitStoryPage />; }
