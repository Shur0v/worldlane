import { HomePage } from '@/src/sections/HomePage';
import { pageMetadata } from '@/src/data/previewSite';

export const metadata = pageMetadata('/');
export default function Page() { return <HomePage />; }
