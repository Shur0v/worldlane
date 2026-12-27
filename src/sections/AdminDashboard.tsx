"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DesignIcon } from "@/src/components/DesignIcon";
import { articleSections, createAdminArticle, listAdminArticles, type AdminArticle } from "@/src/utils/adminArticles";
import { ADMIN_NAV, administratorView, adminPath, adminViewForSlug, type AdminView } from "@/src/data/adminWorkspace";
import { AdminWorkspacePages } from "./AdminWorkspacePages";
import { ArticleStudio } from "./ArticleStudio";

export function AdminDashboard({
  initialView = "Overview",
  canManageAds,
}: {
  initialView?: AdminView;
  canManageAds: boolean;
}) {
  const router = useRouter();
  const [article, setArticle] = useState(createAdminArticle);
  const [baseline, setBaseline] = useState(() => JSON.stringify(article));
  const [view, setView] = useState<string>(initialView);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [issueRequested, setIssueRequested] = useState(false);
  const dirty = view === 'Create Article' && baseline !== JSON.stringify(article);
  const confirmLeave = () => !dirty || window.confirm('সেভ না করা পরিবর্তন রয়েছে। এই পাতা ছেড়ে যাবেন?');
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const [records, setRecords] = useState<AdminArticle[]>([]);
  const dashboardRef = useRef<HTMLElement>(null);
  const editorRequest = useRef(0);
  const menuRef = useRef<HTMLElement>(null);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    dashboardRef.current?.setAttribute("data-ready", "true");
    listAdminArticles()
      .then(setRecords)
      .catch(() => {});
  }, []);
  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    menuRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuTrigger.current?.focus();
      }
      if (event.key !== "Tab") return;
      const elements = [
        ...(menuRef.current?.querySelectorAll<
          HTMLButtonElement | HTMLAnchorElement
        >("button, a[href]") || []),
      ];
      const first = elements[0],
        last = elements.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", handleKey);
    };
  }, [menuOpen]);
  useEffect(() => {
    const restoreView = () => {
      const next = adminViewForSlug(window.location.pathname.split("/").filter(Boolean).at(-1) || "") || "Overview";
      if (next !== view && dirty && !window.confirm('সেভ না করা পরিবর্তন রয়েছে। এই পাতা ছেড়ে যাবেন?')) {
        window.history.pushState(null, '', adminPath(view));
        return;
      }
      editorRequest.current++;
      if (administratorView(next) && !canManageAds) {
        window.history.replaceState(null, "", adminPath("Overview"));
        setView("Overview");
      } else setView(next);
    };
    window.addEventListener("popstate", restoreView);
    return () => window.removeEventListener("popstate", restoreView);
  }, [canManageAds, dirty, view]);

  const chooseView = (next: string) => {
    if (administratorView(next) && !canManageAds) next = "Overview";
    if (next !== view && !confirmLeave()) return false;
    editorRequest.current++;
    setIssueRequested(false);
    window.history.pushState(null, "", adminPath(next));
    setView(next);
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
    return true;
  };
  const openEditor = (record = createAdminArticle()) => {
    if (view === 'Create Article' ? !confirmLeave() : !chooseView('Create Article')) return;
    const sections = articleSections(record);
    const ready: AdminArticle = { ...record, subtitle: record.subtitle || record.excerpt || '', sections: sections.length ? sections : [{ id: 'first-paragraph', kind: 'paragraph', text: '' }] };
    setArticle(ready);
    setBaseline(JSON.stringify(ready));
  };
  const openSavedEditor = async (record: AdminArticle) => {
    const request = ++editorRequest.current;
    try {
      const [latest] = await listAdminArticles(record.id);
      if (request !== editorRequest.current) return;
      if (latest) setRecords(current => [latest, ...current.filter(item => item.id !== latest.id)]);
      openEditor(latest || record);
    } catch (error) {
      if (request === editorRequest.current) setNotice(error instanceof Error ? error.message : 'লেখা খোলা যায়নি।');
    }
  };
  const editor = view === "Create Article";
  return (
    <main ref={dashboardRef} className="admin-dashboard">
      {menuOpen && (
        <button
          className="admin-menu-scrim"
          onClick={() => {
            setMenuOpen(false);
            menuTrigger.current?.focus();
          }}
          aria-label="Close admin navigation"
        />
      )}
      <aside
        ref={menuRef}
        className={`admin-sidebar ${menuOpen ? "admin-sidebar-open" : ""}`}
        aria-label="Admin navigation"
      >
        <div className="admin-sidebar-header">
          <Link href="/" className="admin-logo" aria-label="WORLDLANE home" onClick={event => { if (!confirmLeave()) event.preventDefault(); }} />
          <button
            className="admin-menu-close"
            onClick={() => {
              setMenuOpen(false);
              menuTrigger.current?.focus();
            }}
            aria-label="Close admin menu"
          >
            ×
          </button>
          <span className="admin-sidebar-divider">
            <DesignIcon name="735eb" />
          </span>
        </div>
        <div className="admin-sidebar-content">
          <p className="admin-main-label">Main</p>
          <nav>
            {ADMIN_NAV.filter(([label]) => !administratorView(label) || canManageAds).map(([label, , group], index) => (
              <div key={label} className="studio-nav-entry">
                {index > 0 && group && (
                  <p>{group}</p>
                )}
                <button
                  className={view === label ? "admin-nav-active" : ""}
                  aria-current={view === label ? "page" : undefined}
                  onClick={() => label === 'Create Article' ? openEditor() : chooseView(label)}
                >
                  {label}
                </button>
              </div>
            ))}
            <div className="studio-nav-entry"><button onClick={()=>{if(confirmLeave()) router.push('/admin/opportunities')}}>Opportunity review</button></div>
          </nav>
          <button
            className="admin-logout"
            onClick={() => {
              if (confirmLeave()) router.push("/admin/login");
            }}
          >
            <span>
              <DesignIcon name="2b4a4" />
            </span>
            Exit Studio
          </button>
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-toolbar">
          <div className="admin-breadcrumb">
            <button
              ref={menuTrigger}
              className="admin-menu-button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-label="Open admin menu"
            >
              ☰
            </button>
            <span>
              {editor ? "Content  /  Create Article" : `Content  /  ${view}`}
            </span>
          </div>
          <div className="admin-toolbar-actions">
            {!editor && <button className="admin-button admin-button-red" onClick={() => openEditor()}>Create Article</button>}
          </div>
        </header>
        {notice && (
          <div
            className="admin-notice admin-notice-error"
            role="alert"
          >
            <p>{notice}</p>
            <button onClick={() => setNotice("")} aria-label="Dismiss message">
              ×
            </button>
          </div>
        )}
        {editor ? (
          <ArticleStudio key={article.id} article={article} setArticle={setArticle}
            onIssue={() => { if (chooseView('Magazine')) setIssueRequested(true); }} onSaved={saved => {
            setArticle(saved);
            setBaseline(JSON.stringify(saved));
            setRecords(current => [saved, ...current.filter(record => record.id !== saved.id)]);
          }} />
        ) : (
          <AdminWorkspacePages view={view as AdminView} editorRecords={records} initialIssue={view === 'Magazine' && issueRequested}
            canManageSettings={canManageAds} onVideoSaved={saved => setRecords(current => [saved, ...current.filter(record => record.id !== saved.id)])}
            onIssueClosed={() => setIssueRequested(false)}
            onNavigate={chooseView} onCreate={() => openEditor()} onEdit={openSavedEditor} onArticleDeleted={id => {
              setRecords(current => current.filter(record => record.id !== id));
              if (article.id === id) {
                const next = createAdminArticle();
                setArticle(next);
                setBaseline(JSON.stringify(next));
              }
            }} />
        )}
      </div>
    </main>
  );
}
