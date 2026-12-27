import { pageMetadata } from '@/src/data/previewSite';
import { SubscriptionPage } from '@/src/sections/SubscriptionPage';
export function generateMetadata() { return pageMetadata('/subscription'); }
export default function Page() { return <SubscriptionPage />; }
