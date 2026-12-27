import { SiteProvider } from '@/src/components/SiteProvider';
import { previewSite } from '@/src/data/previewSite';

export default function Template({ children }: { children: React.ReactNode }) {
  return <SiteProvider initial={previewSite}>{children}</SiteProvider>;
}
