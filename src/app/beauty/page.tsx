import { pageMetadata } from '@/src/data/previewSite';
import { EditorialCategoryPage } from "@/src/sections/EditorialCategoryPage";
export function generateMetadata() { return pageMetadata('/beauty'); }
export default function Page() {
  return <EditorialCategoryPage category="beauty" />;
}
