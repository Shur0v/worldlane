import { pageMetadata } from '@/src/data/previewSite';
import { EditorialCategoryPage } from "@/src/sections/EditorialCategoryPage";
export function generateMetadata() { return pageMetadata('/culture'); }
export default function Page() {
  return <EditorialCategoryPage category="culture" />;
}
