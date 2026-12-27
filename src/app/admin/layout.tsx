import type { Metadata } from "next";
import "@/src/styles/admin-pages.css";
import "@/src/styles/admin-workspace.css";
import "@/src/styles/admin-documentation.css";
import "@/src/styles/admin-workflows.css";

export const metadata: Metadata = {
  title: "Admin | WORLDLANE",
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="admin-root">{children}</div>;
}
