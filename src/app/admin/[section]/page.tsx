import { notFound } from 'next/navigation';
import { ADMIN_NAV, adminViewForSlug } from '@/src/data/adminWorkspace';
import { AdminDashboard } from '@/src/sections/AdminDashboard';

export function generateStaticParams() {
  return ADMIN_NAV.map(([, section]) => ({ section }));
}

export default async function AdminSection({ params }: { params: Promise<{ section: string }> }) {
  const view = adminViewForSlug((await params).section);
  if (!view) notFound();
  return <AdminDashboard initialView={view} canManageAds />;
}
