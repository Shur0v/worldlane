import { pageMetadata } from '@/src/data/previewSite';
import { EditorialCategoryPage } from "@/src/sections/EditorialCategoryPage";
export function generateMetadata() { return pageMetadata('/lifestyle'); }
export default function Page() {
  return <EditorialCategoryPage category="lifestyle" />;
}
