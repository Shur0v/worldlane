import { pageMetadata } from '@/src/data/previewSite';
import { ContactPage } from '@/src/sections/ContactPage';

export const metadata = pageMetadata('/contact');
export default function Page() { return <ContactPage />; }
