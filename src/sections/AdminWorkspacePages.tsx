"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AdminActivityPreview } from "@/src/components/AdminActivityPreview";
import { AdminDocumentation } from "./AdminDocumentation";
import { findArticle } from '@/src/data/articleCatalog';
import { detailContent, editableLegacyBody } from '@/src/data/articleDetails';
import { ImageCard } from "@/src/components/ImageCard";
import { AdminField } from "@/src/components/AdminEditorFields";
import {
  AdminPageHeading,
  AdminPanel,
  AdminStatus,
  AdminEmpty,
  AdminStat,
  AdminDialog,
} from "@/src/components/AdminWorkspaceUI";
import {
  AdminRecordCollection,
  AdminRecordDialog,
} from "@/src/components/AdminRecordCollection";
import {
  seedAdminWorkspace,
  recordFromEditor,
  type AdminWorkspace,
  type WorkspaceRecord,
  type RecordKind,
  type AdminView,
  type WorkspacePage,
} from "@/src/data/adminWorkspace";
import {
  loadWorkspace,
  persistWorkspace,
  downloadFile,
} from "@/src/utils/adminWorkspaceStorage";
import {
  createAdminArticle,
  type AdminArticle,
} from "@/src/utils/adminArticles";
import { previewImages } from "@/src/utils/localMedia";
import { AdminImageSizes } from './AdminImageSizes';
import { ArticleSharingDialog } from './ArticleSharingDialog';
import { AdminVideoDialog } from './AdminVideoDialog';
import { validateImages } from "@/src/utils/submissionValidation";
import { advertisementsEnabled } from "@/src/utils/advertising";
import { DesignIcon } from "@/src/components/DesignIcon";
import { HOME_SECTIONS, HOME_SECTION_ORDER, type HomeSection } from "@/src/data/homeSections";
import { visibleHomeSections } from "@/src/utils/homepage";
import { useSite } from "@/src/components/SiteProvider";

type Props = {
  view: AdminView;
  editorRecords: AdminArticle[];
  onNavigate: (view: string) => void;
  onEdit: (article: AdminArticle) => void;
  onArticleDeleted: (id: string) => void;
  onCreate: () => void;
  initialIssue?: boolean;
  onIssueClosed: () => void;
  canManageSettings: boolean;
  onVideoSaved: (article: AdminArticle) => void;
};
const configurations: Partial<
  Record<AdminView, { kind: RecordKind; description: string; action?: string }>
> = {
  "All Articles": {
    kind: "article",
    description:
      "The complete editorial inventory, with website snapshots and articles saved in the studio.",
  },
  Drafts: {
    kind: "article",
    description:
      "Work in progress. Review, refine and continue your next WORLDLANE story.",
  },
  Categories: {
    kind: "category",
    description:
      "Keep a clear editorial taxonomy across every section of WORLDLANE.",
    action: "Add Category",
  },
  Magazine: {
    kind: "issue",
    description: "Curate the current edition, issue archive and cover stories.",
    action: "New Issue",
  },
  Video: {
    kind: "article",
    description:
      "Manage films, creative conversations and visual storytelling.",
  },
  Story: {
    kind: "story",
    description:
      "An editorial review queue for original stories and contributor perspectives.",
  },
  "Advertise request": {
    kind: "advertise",
    description:
      "Review brand briefs and move partnerships from inquiry to a considered campaign.",
  },
  Campaigns: {
    kind: "campaign",
    description:
      "Plan placement, timing and creative destinations for advertising campaigns.",
    action: "New Campaign",
  },
  Subscribe: {
    kind: "subscriber",
    description:
      "Review audience preferences, consent sources and newsletter membership.",
    action: "Add Subscriber",
  },
  Career: {
    kind: "application",
    description:
      "Review creative talent and manage contributor opportunities.",
  },
  Contact: {
    kind: "contact",
    description:
      "Keep editorial, magazine and business conversations organized.",
  },
  Team: {
    kind: "team",
    description:
      "The people behind WORLDLANE: contributors, editorial roles and account access.",
    action: "Add Contributor",
  },
  "Media Library": {
    kind: "media",
    description:
      "A searchable visual archive for covers, article blocks and editorial assets.",
  },
};
function toEditor(record: WorkspaceRecord, existing: AdminArticle[]) {
  const id = record.kind === 'story' ? `submission-${record.id}` : record.id;
  const saved = existing.find((article) => article.id === id);
  if (saved) return saved;
  const article = createAdminArticle();
  if (record.kind === 'story') return {
    ...article, id, title: record.fields.title || record.title, writer: record.fields.name || '',
    description: record.description, sections: undefined, categories: record.fields.category ? [record.fields.category] : [],
  };
  const sourceArticle = findArticle(record.fields.slug || '');
  const sourceDetail = sourceArticle ? detailContent(sourceArticle) : undefined;
  const originalSource = sourceArticle && sourceDetail && !record.fields.managed && !record.fields.updatedAt;
  return {
    ...article,
    id: record.id,
    title: record.title,
    writer: record.fields.author || record.fields.name || "",
    subtitle: record.fields.excerpt || '',
    excerpt: record.fields.excerpt || '',
    description: originalSource ? '' : record.description,
    categories: [
      record.fields.category === "Worldlane People"
        ? "People & Voices"
        : record.fields.category || "Culture",
    ],
    cover: record.image ? { src: record.image, name: record.title } : null,
    status: "Draft" as const,
    sections: originalSource ? editableLegacyBody(sourceArticle, sourceDetail) : undefined,
    categoryId: record.fields.categoryId,
    publishDate: record.fields.publishDate || (record.status === 'Published' ? record.date : ''),
    editorialDate: record.fields.editorialDate,
    publicPath: record.status === 'Published' && record.fields.visibility !== 'Private' ? `/articles/${encodeURIComponent(record.fields.slug || record.id)}` : undefined,
  };
}
function freshRecord(kind: RecordKind): WorkspaceRecord {
  const fields: Partial<Record<RecordKind, Record<string, string>>> = {
    category: { slug: "", count: "0", subcategories: "" },
    issue: { number: "", season: "", pages: "", featuredStory: "" },
    campaign: {
      placement: "Homepage banner",
      start: "",
      end: "",
      destination: "",
      budget: "",
    },
    subscriber: {
      email: "",
      interests: "",
      frequency: "Weekly",
      consent: "Admin-created subscriber",
    },
    team: { role: "Contributor", email: "", access: "Editor", password: "" },
    job: { location: "", type: "Contributor", deadline: "" },
  };
  return {
    id: crypto.randomUUID(),
    kind,
    title: "",
    status:
      {
        category: "Active",
        issue: "Draft",
        campaign: "Draft",
        subscriber: "Subscribed",
        team: "Active",
        job: "Draft",
      }[kind as "category"] || "Draft",
    date: new Date().toISOString().slice(0, 10),
    description: "",
    fields: fields[kind] || {},
    sample: false,
  };
}

export function AdminWorkspacePages({
  view,
  editorRecords,
  onNavigate,
  onEdit,
  onArticleDeleted,
  onCreate,
  initialIssue,
  onIssueClosed,
  canManageSettings,
  onVideoSaved,
}: Props) {
  const [workspace, setWorkspace] = useState(seedAdminWorkspace);
  const current = useRef(workspace);
  const pending = useRef(false);
  const [ready, setReady] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [savingAds, setSavingAds] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);
  const [articleSelection, setArticleSelection] = useState<string[]>([]);
  const [shareSelection, setShareSelection] = useState<string[]>();
  const [videoEdit, setVideoEdit] = useState<{ record?: WorkspaceRecord }>();
  const [notice, setNotice] = useState("");
  const [error, setError] = useState(false);
  const [creating, setCreating] = useState<WorkspaceRecord | null>(() => initialIssue ? freshRecord('issue') : null);
  const [careerTab, setCareerTab] = useState("Applications");
  const [pageEdit, setPageEdit] = useState<WorkspacePage | null>(null);
  const [activityQuery, setActivityQuery] = useState("");
  const [activityArea, setActivityArea] = useState("All areas");
  const upload = useRef<HTMLInputElement>(null);
  useEffect(() => {
    let active = true;
    loadWorkspace()
      .then((saved) => {
        if (!active) return;
        if (saved) {
          current.current = saved;
          setWorkspace(saved);
        }
        setReady(true);
      })
      .catch((err) => {
        if (active) {
          setNotice(err.message);
          setError(true);
        }
      });
    return () => {
      active = false;
    };
  }, []);
  const reportError = (message: string) => {
    setNotice(message);
    setError(true);
  };
  const refreshWorkspace = async () => {
    if (pending.current) return;
    pending.current = true;
    setRefreshing(true);
    try {
      const saved = await loadWorkspace();
      current.current = saved;
      setWorkspace(saved);
      setReady(true);
      setNotice('Studio preview refreshed.');
      setError(false);
    } catch (err) {
      reportError(err instanceof Error ? err.message : 'Could not refresh the workspace.');
    } finally {
      pending.current = false;
      setRefreshing(false);
    }
  };
  const commit = async (
    update: (workspace: AdminWorkspace) => AdminWorkspace,
    title: string,
    area = view,
  ) => {
    if (!ready)
      throw Error("The workspace is still loading. Please try again.");
    if (pending.current)
      throw Error("Please wait for the current change to finish saving.");
    pending.current = true;
    setNotice("");
    const previous = current.current;
    try {
      const next = update(current.current);
      next.activity = [
        {
          id: crypto.randomUUID(),
          title,
          area,
          date: new Date().toISOString(),
        },
        ...current.current.activity,
      ].slice(0, 500);
      current.current = next;
      setWorkspace(next);
      await persistWorkspace(next);
      setWorkspace({ ...next });
      setNotice(`${title}. Saved in your admin workspace.`);
      setError(false);
    } catch (err) {
      current.current = previous;
      setWorkspace(previous);
      throw err;
    } finally {
      pending.current = false;
    }
  };
  const rowsMap = new Map(
    workspace.records.map((record) => [record.id, record]),
  );
  if (view === 'Drafts') for (const article of editorRecords) {
    const stored = rowsMap.get(article.id);
    if (article.status === 'Draft' && stored && (stored.status !== 'Archived' || (article.updatedAt || '') > (stored.fields.updatedAt || ''))) {
      const draft = recordFromEditor(article);
      draft.fields.slug = stored.fields.slug || article.id;
      rowsMap.set(article.id, draft);
    }
  }
  if (view === 'Publishing Calendar') for (const record of workspace.records) {
    const scheduled = record.kind === 'article' && record.fields.scheduledUpdateAt;
    if (scheduled && record.status !== 'Archived') rowsMap.set(record.id, { ...record, status: 'Scheduled', date: scheduled.slice(0, 10) });
  }
  const rows = [...rowsMap.values()];
  const saveRecords = async (records: WorkspaceRecord[], title: string) => {
    await commit((state) => {
      const map = new Map(state.records.map((record) => [record.id, record]));
      for (const record of records) {
        if (record.kind === 'article') {
          const stored = map.get(record.id);
          if (stored && record.status === 'Archived') map.set(record.id, { ...stored, status: 'Archived' });
          continue;
        }
        if (record.kind === "issue" && record.status === "Current")
          for (const [id, item] of map)
            if (item.kind === "issue" && item.status === "Current")
              map.set(id, { ...item, status: "Archived" });
        map.set(record.id, {
          ...record,
          fields: { ...record.fields, updatedAt: new Date().toISOString() },
        });
      }
      return { ...state, records: [...map.values()] };
    }, title);
  };
  const config = configurations[view];
  const kind =
    view === "Career" && careerTab === "Opportunities" ? "job" : config?.kind;
  const articles = rows.filter((record) => record.kind === "article");
  const studioArticle = (record: WorkspaceRecord) => record.source === "browser-editor";
  const viewRows =
    view === "All Articles"
      ? [
          // Editor records are appended on creation and keep their position on later saves.
          ...articles.filter(studioArticle).reverse(),
          ...articles.filter(record => !studioArticle(record)).sort((a, b) => b.date.localeCompare(a.date)),
        ]
      : view === "Video"
      ? rows.filter(
          (record) =>
            record.kind !== "article" ||
            record.fields.category === "Video" ||
            !!record.fields.videoUrl,
        )
      : rows;
  const newAction =
    config?.action ||
    (view === "Career" && careerTab === "Opportunities"
      ? "New Opportunity"
      : undefined);
  const deleteArticle = async (record: WorkspaceRecord) => {
    await commit(state => ({
      ...state,
      records: state.records.filter(item => item.id !== record.id),
      placements: state.placements.filter(item => item.articleId !== record.id),
    }), `Deleted article: ${record.title}`, "All Articles");
    onArticleDeleted(record.id);
  };
  const savePage = async (page: WorkspacePage) => {
    await commit(
      (state) => ({
        ...state,
        pages: state.pages.map((item) => (item.id === page.id ? page : item)),
      }),
      `Updated ${page.title} page settings`,
    );
    setPageEdit(null);
  };
  const openEditor = (record: WorkspaceRecord) =>
    onEdit(toEditor(record, editorRecords));
  const uploadAssets = async (files: FileList | null) => {
    if (!files?.length) return;
    const list = [...files];
    const invalid = validateImages(list);
    if (invalid) {
      reportError(invalid);
      return;
    }
    try {
      const images = await previewImages(list);
      const assets: WorkspaceRecord[] = images.map(image => ({
        id: image.id, kind: 'media', title: image.name, status: 'Available',
        date: new Date().toISOString().slice(0, 10), description: 'Uploaded in the admin studio', image: image.src,
        fields: { alt: '', credit: '', folder: 'Uploads', uses: '0' },
      }));
      await saveRecords(assets, `Uploaded ${assets.length} media asset(s)`);
    } catch (err) {
      reportError(err instanceof Error ? err.message : "Upload failed.");
    }
  };
  return (
    <div className="studio-workspace" data-workspace-ready={ready}>
      <div className="studio-workspace-note">
        <span className="studio-mode-dot" />
        <p>
          WORLDLANE content studio{" "}
          <span>Changes are available in this studio until the page reloads.</span>
        </p>
        <span className="studio-mode-label">LOCAL</span>
      </div>
      {notice && (
        <div
          role={error ? "alert" : "status"}
          className={`admin-notice ${error ? "admin-notice-error" : ""}`}
        >
          <p>{notice}</p>
          <button
            onClick={() => setNotice("")}
            aria-label="Dismiss workspace message"
          >
            ×
          </button>
        </div>
      )}
      <AdminPageHeading
        title={view === "Overview" ? "Your editorial workspace." : view}
        description={config?.description || pageDescription(view)}
        actions={
          <>
            <button className="admin-button" disabled={refreshing || savingAds} onClick={refreshWorkspace}>{refreshing ? 'Refreshing…' : 'Refresh Workspace'}</button>
            {view === "Overview" ||
            view === "All Articles" ||
            view === "Drafts" ? (
              <button
                className="admin-button admin-button-red"
                onClick={onCreate}
              >
                Create New Article
              </button>
            ) : view === "Video" ? (
              <button className="admin-button admin-button-red" disabled={!ready} onClick={() => setVideoEdit({})}>Upload Video</button>
            ) : newAction && kind ? (
              <button
                className="admin-button admin-button-red"
                onClick={() => setCreating(freshRecord(kind))}
              >
                {newAction}
              </button>
            ) : view === "Media Library" ? (
              <button
                className="admin-button admin-button-red"
                onClick={() => upload.current?.click()}
              >
                Upload Media
              </button>
            ) : null}
            <Link
              href="/"
              className="admin-button"
              target="_blank"
              rel="noreferrer"
            >
              View Website ↗
            </Link>
          </>
        }
      />
      {view === "Settings" && <AdminActivityPreview management />}
      {view === "Ad Control" ? (
        <AdminPanel title="Public advertisements" description="Choose whether readers see advertisements across WORLDLANE.">
          <div className="admin-feature-card">
            <div>
              <span>Show advertisements</span>
              <button
                type="button"
                role="switch"
                aria-label="Show advertisements"
                aria-checked={advertisementsEnabled(workspace.settings)}
                disabled={!ready || refreshing || savingAds}
                onClick={async () => {
                  const enabled = !advertisementsEnabled(current.current.settings);
                  setSavingAds(true);
                  try {
                    await commit(
                      state => ({ ...state, settings: { ...state.settings, adsEnabled: String(enabled) } }),
                      enabled ? 'Enabled public advertisements' : 'Disabled public advertisements',
                      'Ad Control',
                    );
                  } catch (err) {
                    reportError(`${err instanceof Error ? err.message : 'Could not save ad settings.'} Use Refresh Workspace to load the latest settings before retrying.`);
                  } finally {
                    setSavingAds(false);
                  }
                }}
              >
                <DesignIcon name={advertisementsEnabled(workspace.settings) ? 'ff311' : 'aa6ba'} />
              </button>
            </div>
          </div>
          <p>{savingAds ? 'Saving…' : 'Readers see the saved setting on their next page visit or reload.'}</p>
        </AdminPanel>
      ) : view === "Image Size" && ready ? (
        <AdminImageSizes workspace={workspace} />
      ) : view === "Documentation" ? (
        <AdminDocumentation onNavigate={onNavigate} />
      ) : view === "Overview" ? (
        <>
          <AdminActivityPreview />
          <div className="studio-stat-grid">
            <AdminStat
              label="Editorial inventory"
              value={articles.length}
              caption="Unique source and studio articles"
            />
            <AdminStat
              label="Drafts & scheduled"
              value={
                articles.filter((record) =>
                  ["Draft", "Scheduled"].includes(record.status),
                ).length
              }
              caption="Your publishing queue"
            />
            <AdminStat
              label="Website pages"
              value={workspace.pages.length}
              caption="Editorial and company routes"
            />
            <AdminStat
              label="Request workflows"
              value={4}
              caption="Stories, partnerships, careers, contact"
            />
          </div>
          <div className="studio-two-column">
            <AdminPanel
              title="Editorial coverage"
              description="Actual article counts from the current content inventory."
            >
              <div className="studio-coverage">
                {rows
                  .filter((record) => record.kind === "category")
                  .map((category) => {
                    const count = articles.filter(
                      (record) => record.fields.category === category.title,
                    ).length;
                    return (
                      <button
                        key={category.id}
                        onClick={() => onNavigate("Categories")}
                      >
                        <span>{category.title}</span>
                        <span className="studio-bar">
                          <span
                            style={{
                              width: `${Math.max(2, (count / Math.max(1, articles.length)) * 100)}%`,
                            }}
                          />
                        </span>
                        <strong>{count}</strong>
                      </button>
                    );
                  })}
              </div>
            </AdminPanel>
            <AdminPanel
              title="Attention, with intention"
              description="A clear view of the work that needs an editor."
            >
              <div className="studio-attention">
                {[
                  [
                    "Unfinished drafts",
                    articles.filter((record) => record.status === "Draft")
                      .length,
                    "Drafts",
                  ],
                  [
                    "Pages missing search descriptions",
                    workspace.pages.filter((page) => !page.seoDescription)
                      .length,
                    "SEO",
                  ],
                  [
                    "Sample stories awaiting review",
                    rows.filter(
                      (record) =>
                        record.kind === "story" && record.status === "New",
                    ).length,
                    "Story",
                  ],
                ].map(([label, count, target]) => (
                  <button
                    key={label}
                    onClick={() => onNavigate(String(target))}
                  >
                    <span>{label}</span>
                    <strong>{count}</strong>
                    <span>↗</span>
                  </button>
                ))}
              </div>
              <div className="studio-integration-note">
                <span>Analytics connection</span>
                <AdminStatus status="Not connected" />
                <p>
                  No traffic or revenue data is available. Editorial counts
                  above come from the website inventory.
                </p>
              </div>
            </AdminPanel>
          </div>
          <div className="studio-two-column">
            <AdminPanel
              title="The next edit"
              description="Recently saved and upcoming editorial work."
              actions={
                <button
                  className="studio-text-action"
                  onClick={() => onNavigate("Publishing Calendar")}
                >
                  View Calendar ↗
                </button>
              }
            >
              {articles.some(
                (record) =>
                  record.source === "browser-editor" ||
                  record.status === "Scheduled",
              ) ? (
                <div className="studio-recent-list">
                  {articles
                    .filter(
                      (record) =>
                        record.source === "browser-editor" ||
                        record.status === "Scheduled",
                    )
                    .slice(0, 5)
                    .map((record) => (
                      <button
                        key={record.id}
                        onClick={() => openEditor(record)}
                      >
                        <span>
                          {record.title}
                          <small>
                            {record.fields.category} · {record.date}
                          </small>
                        </span>
                        <AdminStatus status={record.status} />
                      </button>
                    ))}
                </div>
              ) : (
                <AdminEmpty
                  title="A fresh editorial slate"
                  description="Create an article or schedule a draft to start planning your next edition."
                  action={
                    <button className="admin-button" onClick={onCreate}>
                      Create an Article
                    </button>
                  }
                />
              )}
            </AdminPanel>
            <AdminPanel
              title="Recent studio activity"
              description="Changes made by your team."
              actions={
                <button
                  className="studio-text-action"
                  onClick={() => onNavigate("Activity")}
                >
                  View Activity ↗
                </button>
              }
            >
              <ActivityList items={workspace.activity.slice(0, 5)} />
            </AdminPanel>
          </div>
          <AdminPanel
            title="Website connections"
            description="The current boundaries of this design workspace."
          >
            <div className="studio-connection-grid">
              {[
                [
                  "Editorial data",
                  "Website snapshot",
                  "Read-only seed, editable admin copies.",
                ],
                [
                  "Publishing & placement",
                  "Browser demo",
                  "Local preview and staged assignments.",
                ],
                [
                  "Private submissions",
                  "Not connected",
                  "Server files are not exposed by demo login.",
                ],
                [
                  "Email & analytics",
                  "Not connected",
                  "No messages, payments or tracking are sent.",
                ],
              ].map(([title, status, copy]) => (
                <div key={title}>
                  <h3>{title}</h3>
                  <AdminStatus status={status} />
                  <p>{copy}</p>
                </div>
              ))}
            </div>
          </AdminPanel>
        </>
      ) : config && kind ? (
        <>
          {view === "Career" && (
            <div className="studio-tabs">
              {["Applications", "Opportunities"].map((tab) => (
                <button
                  key={tab}
                  aria-pressed={careerTab === tab}
                  onClick={() => setCareerTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>
          )}
          <div className="studio-stat-grid studio-stat-grid-small">
            {(kind === "media"
              ? ["Available", "Archived"]
              : kind === "article"
                ? ["Published", "Draft", "Scheduled"]
                : kind === "issue"
                  ? ["Current", "Archived", "Draft"]
                  : kind === "category"
                    ? ["Active", "Hidden"]
                    : kind === "team"
                      ? ["Active", "Inactive"]
                      : ["New", "In review", "Approved"].filter((status) =>
                          rows.some(
                            (record) =>
                              record.kind === kind && record.status === status,
                          ),
                        )
            ).map((status) => (
              <AdminStat
                key={status}
                label={status}
                value={
                  viewRows.filter(
                    (record) =>
                      record.kind === kind && record.status === status,
                  ).length
                }
                caption={
                  rows.some((record) => record.kind === kind && record.sample)
                    ? "Sample workflow records"
                    : "Current admin inventory"
                }
              />
            ))}
          </div>
          {[
            "Story",
            "Advertise request",
            "Subscribe",
            "Career",
            "Contact",
            "Campaigns",
          ].includes(view) && (
            <p className="studio-inline-note">
              This is a sample workflow. Live inboxes, subscriber records,
              delivery and billing are not connected.
            </p>
          )}
          <AdminPanel
            title={
              view === "Career"
                ? careerTab
                : view === "Drafts"
                  ? "Continue your stories"
                  : "The inventory"
            }
            description={
              view === "Magazine"
                ? "Only one issue can be staged as current. Existing public covers remain unchanged."
                : view === "Team"
                  ? "Access labels are illustrative; they do not grant account permissions."
                  : undefined
            }
            actions={view === 'All Articles' && ready && <div className="studio-inventory-actions">
              {canManageSettings && <label><input type="checkbox" role="switch" checked={workspace.settings.dedicatedContentFirst === 'true'}
                disabled={savingOrder || refreshing} onChange={async event => {
                  const dedicatedContentFirst = String(event.target.checked);
                  setSavingOrder(true);
                  try {
                    await commit(state => ({ ...state, settings: { ...state.settings, dedicatedContentFirst } }), 'Updated section priority');
                  } catch (err) { reportError(err instanceof Error ? err.message : 'Could not save section priority.'); }
                  finally { setSavingOrder(false); }
                }} /> Dedicated content first</label>}
              {articleSelection.length > 0 && <button type="button" className="admin-button admin-button-red" onClick={() => setShareSelection([...articleSelection])}>
                Show on other pages
              </button>}
            </div>}
          >
            <AdminRecordCollection
              key={`${view}-${careerTab}`}
              records={viewRows}
              kind={kind}
              media={view === "Media Library"}
              fixedStatus={view === "Drafts" ? "Draft" : undefined}
              onSave={saveRecords}
              onDelete={view === "All Articles" ? deleteArticle : undefined}
              onSelectionChange={view === 'All Articles' ? setArticleSelection : undefined}
              editLabel={view === 'Video' ? 'Edit Video' : undefined}
              onEdit={
                view === 'Video' ? record => setVideoEdit({ record })
                : ["All Articles", "Drafts", "Story"].includes(view)
                  ? openEditor
                  : undefined
              }
              onError={reportError}
            />
          </AdminPanel>
          {view === 'All Articles' && shareSelection && <ArticleSharingDialog ids={shareSelection} onClose={() => setShareSelection(undefined)}
            onSaved={async summary => { setShareSelection(undefined); await refreshWorkspace(); setNotice(summary); }} />}
          {view === 'Video' && videoEdit && <AdminVideoDialog record={videoEdit.record}
            existing={editorRecords.find(article => article.id === videoEdit.record?.id)} workspace={workspace} onClose={() => setVideoEdit(undefined)}
            onSaved={saved => { onVideoSaved(saved); setVideoEdit(undefined); void refreshWorkspace(); }} />}
          <input
            className="sr-only"
            ref={upload}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            aria-label="Upload library images"
            onChange={(e) => {
              uploadAssets(e.target.files);
              e.target.value = "";
            }}
          />
        </>
      ) : view === "Publishing Calendar" ? (
        <CalendarPage
          articles={articles}
          onEdit={openEditor}
          onSave={saveRecords}
          onError={reportError}
        />
      ) : view === "Homepage" ? (
        <HomepagePage
          workspace={workspace}
          articles={articles}
          commit={commit}
          onError={reportError}
        />
      ) : view === "Pages & Navigation" ? (
        <PagesPage
          workspace={workspace}
          commit={commit}
          onEdit={setPageEdit}
          onError={reportError}
        />
      ) : view === "SEO" ? (
        <SeoPage
          workspace={workspace}
          articles={articles}
          onEdit={setPageEdit}
        />
      ) : view === "Settings" && ready ? (
        <SettingsPage
          workspace={workspace}
          commit={commit}
          onError={reportError}
        />
      ) : view === "Activity" ? (
        <AdminPanel
          title="The studio journal"
          description="Changes made in this studio preview."
        >
          <div className="studio-collection-toolbar">
            <label className="studio-search">
              <span>Search activity</span>
              <input
                type="search"
                value={activityQuery}
                onChange={(e) => setActivityQuery(e.target.value)}
                placeholder="Search change or page…"
              />
            </label>
            <label>
              <span>Area</span>
              <select
                value={activityArea}
                onChange={(e) => setActivityArea(e.target.value)}
              >
                <option>All areas</option>
                {[...new Set(workspace.activity.map((item) => item.area))].map(
                  (area) => (
                    <option key={area}>{area}</option>
                  ),
                )}
              </select>
            </label>
            <button
              className="admin-button"
              onClick={() =>
                downloadFile(
                  "worldlane-activity.json",
                  JSON.stringify(workspace.activity, null, 2),
                )
              }
            >
              Export Activity
            </button>
          </div>
          <ActivityList
            items={workspace.activity.filter(
              (item) =>
                (activityArea === "All areas" || item.area === activityArea) &&
                `${item.title} ${item.area}`
                  .toLowerCase()
                  .includes(activityQuery.toLowerCase()),
            )}
          />
        </AdminPanel>
      ) : null}
      {creating && (
        <AdminRecordDialog
          key={creating.id}
          record={creating}
          onClose={() => { setCreating(null); onIssueClosed(); }}
          onSave={async (record) => {
            await saveRecords([record], `Created ${record.title}`);
            setCreating(null);
            onIssueClosed();
          }}
          onError={reportError}
        />
      )}{" "}
      {pageEdit && (
        <PageSettingsDialog
          key={pageEdit.id}
          page={pageEdit}
          onClose={() => setPageEdit(null)}
          onSave={savePage}
        />
      )}
    </div>
  );
}
function pageDescription(view: AdminView) {
  return (
    {
      "Publishing Calendar":
        "Give every story its moment. Plan and review your publishing rhythm.",
      Homepage:
        "Curate the first impression: cover stories, section leads and featured placements.",
      "Pages & Navigation":
        "A complete map of WORLDLANE. Stage page settings and navigation without changing the public site.",
      SEO: "Make every story easier to discover, with considered titles and useful descriptions.",
      Settings:
        "The identity, editorial defaults and preferences behind the studio.",
      Activity: "A clear record of what changed, where and when.",
      "Ad Control": "Manage advertisement visibility across the public magazine.",
      Documentation:
        "Follow every task from start to finish, with detailed guidance, checks and the complete project library.",
    }[view as "SEO"] ||
    "A considered view of WORLDLANE content, website structure and editorial operations."
  );
}
type Commit = (
  update: (workspace: AdminWorkspace) => AdminWorkspace,
  title: string,
  area?: AdminView,
) => Promise<void>;
function ActivityList({ items }: { items: AdminWorkspace["activity"] }) {
  return items.length ? (
    <ol className="studio-activity-list">
      {items.map((item) => (
        <li key={item.id}>
          <span className="studio-activity-dot" />
          <div>
            <p>{item.title}</p>
            <small>
              {item.area} ·{" "}
              {new Date(item.date).toLocaleString("en-GB", {
                timeZone: "Asia/Dhaka",
              })}
            </small>
          </div>
        </li>
      ))}
    </ol>
  ) : (
    <AdminEmpty
      title="No changes recorded yet"
      description="Saved edits will appear here. There are no invented events in this journal."
    />
  );
}

function CalendarPage({
  articles,
  onEdit,
  onSave,
  onError,
}: {
  articles: WorkspaceRecord[];
  onEdit: (record: WorkspaceRecord) => void;
  onSave: (records: WorkspaceRecord[], action: string) => Promise<void>;
  onError: (message: string) => void;
}) {
  const [month, setMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  );
  const [selected, setSelected] = useState<WorkspaceRecord | null>(null);
  const [filter, setFilter] = useState("Scheduled");
  const start = new Date(month.getFullYear(), month.getMonth(), 1).getDay();
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const inMonth = articles.filter(
    (record) =>
      (filter === "All statuses" || record.status === filter) &&
      record.date?.startsWith(
        `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}`,
      ),
  );
  return (
    <>
      <AdminPanel
        title="Publishing rhythm"
        description="Dates and status changes are staged in the admin workspace."
        actions={
          <div className="studio-calendar-controls">
            <button
              className="admin-button"
              aria-label="Previous month"
              onClick={() =>
                setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))
              }
            >
              ←
            </button>
            <strong>
              {month.toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })}
            </strong>
            <button
              className="admin-button"
              aria-label="Next month"
              onClick={() =>
                setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))
              }
            >
              →
            </button>
            <button
              className="admin-button"
              onClick={() =>
                setMonth(
                  new Date(new Date().getFullYear(), new Date().getMonth(), 1),
                )
              }
            >
              Today
            </button>
          </div>
        }
      >
        <div className="studio-calendar-filter">
          <label>
            Status{" "}
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option>Scheduled</option>
              <option>Published</option>
              <option>Draft</option>
              <option>All statuses</option>
            </select>
          </label>
          <p>{inMonth.length} articles this month</p>
        </div>
        <div className="studio-calendar-wrap">
          <div className="studio-calendar">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div className="studio-calendar-weekday" key={day}>
                {day}
              </div>
            ))}
            {Array.from({ length: start + days }, (_, i) => {
              const day = i - start + 1;
              return (
                <div
                  key={i}
                  className={`studio-calendar-day ${day < 1 ? "studio-calendar-outside" : ""}`}
                >
                  {day > 0 && (
                    <>
                      <strong>{day}</strong>
                      {inMonth
                        .filter(
                          (record) => Number(record.date.slice(8, 10)) === day,
                        )
                        .slice(0, 3)
                        .map((record) => (
                          <button
                            key={record.id}
                            onClick={() => setSelected(record)}
                          >
                            {record.title}
                          </button>
                        ))}
                      {inMonth.filter(
                        (record) => Number(record.date.slice(8, 10)) === day,
                      ).length > 3 && <span>More in the inventory</span>}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </AdminPanel>
      <AdminPanel
        title="Schedule an article"
        description="Choose an article to adjust its date, status and publishing details."
      >
        <div className="studio-recent-list">
          {articles
            .filter((record) => ["Draft", "Scheduled"].includes(record.status))
            .slice(0, 8)
            .map((record) => (
              <button key={record.id} onClick={() => setSelected(record)}>
                <span>
                  {record.title}
                  <small>{record.date || "No date selected"}</small>
                </span>
                <AdminStatus status={record.status} />
              </button>
            ))}
        </div>
        {!articles.some((record) =>
          ["Draft", "Scheduled"].includes(record.status),
        ) && (
          <AdminEmpty
            title="Nothing scheduled yet"
            description="Save a draft in the article editor, then set its date and status here."
          />
        )}
      </AdminPanel>
      {selected && (
        <AdminRecordDialog
          record={selected}
          onClose={() => setSelected(null)}
          onSave={async (record) => {
            await onSave([record], `Updated schedule for ${record.title}`);
            setSelected(null);
          }}
          onEdit={onEdit}
          onError={onError}
        />
      )}
    </>
  );
}

const defaultHomepagePlacements = seedAdminWorkspace().placements;

function HomepagePage({
  workspace,
  articles,
  commit,
  onError,
}: {
  workspace: AdminWorkspace;
  articles: WorkspaceRecord[];
  commit: Commit;
  onError: (message: string) => void;
}) {
  const [picked, setPicked] = useState<HomeSection>('Cover stories');
  const [saving, setSaving] = useState(false);
  const site = useSite();
  const rootPage = workspace.pages.find(page => page.path === '/');
  const visible = visibleHomeSections(rootPage?.content?.sections, workspace.placements);
  const order = [...visible, ...HOME_SECTION_ORDER.filter(key => !visible.includes(key))];
  const hidden = new Set(workspace.records.filter(row => row.kind === 'category' && row.status === 'Hidden').map(row => row.title));
  const publicStories = articles.filter(row => row.fields.visibility !== 'Private' && !hidden.has(row.fields.category)
    && (row.status === 'Published' && (!row.source || row.fields.managed || row.fields.updatedAt || !site?.suppressed.includes(row.source))
      || row.status === 'Scheduled' && site?.articles.some(article => article.slug === row.fields.slug)));
  const isManual = (placement: AdminWorkspace['placements'][number]) =>
    JSON.stringify(placement) !== JSON.stringify(defaultHomepagePlacements.find(item => item.id === placement.id));
  const manualPlacements = workspace.placements.filter(isManual);
  const selected = HOME_SECTIONS[picked];
  const placement = manualPlacements.find(item => item.title === selected.placement && item.enabled);
  const article = publicStories.find(row => row.id === placement?.articleId);
  const ads = advertisementsEnabled(workspace.settings);

  const save = async (update: Parameters<Commit>[0], message: string) => {
    setSaving(true);
    try { await commit(update, message); }
    catch (error) { onError(error instanceof Error ? error.message : 'Could not save the homepage change.'); }
    finally { setSaving(false); }
  };
  const setOrder = (update: (list: HomeSection[]) => HomeSection[], restore?: HomeSection) => void save(state => {
    const page = state.pages.find(item => item.path === '/');
    if (!page) throw new Error('The Home page record is missing.');
    const sections = update(visibleHomeSections(page.content?.sections, state.placements)).join('\n');
    return {
      ...state,
      pages: state.pages.map(item => item.id === page.id ? { ...item, content: { ...item.content, sections } } : item),
      placements: restore ? state.placements.filter(item => item.enabled || item.title !== HOME_SECTIONS[restore].placement) : state.placements,
    };
  }, 'Updated homepage sections');
  const setLead = (title: string, articleId: string) => void save(state => {
    const previous = state.placements.find(item => item.title === title);
    const placements = state.placements.filter(item => item.title !== title);
    if (articleId) placements.push({ id: previous && isManual(previous) ? previous.id : crypto.randomUUID(), title, articleId, enabled: true });
    return { ...state, placements };
  }, 'Updated homepage lead story');
  const leadSelect = (title: string, label: string, videosOnly = false) => {
    const lead = manualPlacements.find(item => item.title === title && item.enabled);
    const eligible = videosOnly ? publicStories.filter(row => row.fields.videoUrl) : publicStories;
    const listed = !lead || eligible.some(row => row.id === lead.articleId);
    return <select aria-label={label} value={lead?.articleId || ''} disabled={saving}
      onChange={event => setLead(title, event.currentTarget.value)}>
      <option value="">Automatic</option>
      {!listed && <option value={lead?.articleId} disabled>Previously selected story is unavailable</option>}
      {eligible.map(row => <option key={row.id} value={row.id}>{row.title}</option>)}
    </select>;
  };

  return (
    <div className="studio-homepage-grid">
      <AdminPanel title="Home sections" description="Arrange the sections shown on / and choose an optional lead for each editorial section.">
        <ol className="studio-placement-list">
          {order.map((key, index) => {
            const section = HOME_SECTIONS[key];
            const shown = visible.includes(key);
            return <li key={key}>
              <div className="studio-placement-top">
                <span>{shown ? String(index + 1).padStart(2, '0') : '—'}</span>
                <button className={picked === key ? 'studio-placement-active' : ''} aria-pressed={picked === key}
                  onClick={() => setPicked(key)}>{section.title}</button>
                <label className="studio-switch-label">
                  <input type="checkbox" aria-label={`Show ${section.title}`} checked={shown} disabled={saving}
                    onChange={() => setOrder(list => shown ? list.filter(item => item !== key) : [...list, key], shown ? undefined : key)} />
                  <span>Visible</span>
                </label>
              </div>
              {section.placement && leadSelect(section.placement, `${section.title} lead story`, key === 'Video')}
              {key === 'Magazine archive' && <AdminField label="Wedding stories lead">{leadSelect('Wedding stories', 'Wedding stories lead')}</AdminField>}
              {!section.placement && <p className="studio-inline-note">{key === 'Newsletter'
                ? 'Uses the homepage newsletter signup.' : ads ? 'Uses the current eligible ad campaign.' : 'Advertisements are off in Ad Control.'}</p>}
              <div className="studio-order-actions">
                {[-1, 1].map(direction => <button className="admin-button" key={direction}
                  aria-label={`Move ${section.title} ${direction < 0 ? 'up' : 'down'}`}
                  disabled={saving || !shown || index + direction < 0 || index + direction >= visible.length}
                  onClick={() => setOrder(list => {
                    const from = list.indexOf(key);
                    const to = from + direction;
                    if (from >= 0 && to >= 0 && to < list.length) [list[from], list[to]] = [list[to], list[from]];
                    return list;
                  })}>{direction < 0 ? 'Move Up' : 'Move Down'}</button>)}
              </div>
            </li>;
          })}
        </ol>
      </AdminPanel>
      <AdminPanel title={selected.title} description="Section preview" className="studio-sticky-panel">
        {article ? <>
          <ImageCard src={article.image || '/images/home/d6210.webp'} alt={article.title} aspectRatio="4/3" />
          <div className="studio-editorial-preview">
            <p className="studio-eyebrow">{article.fields.category}</p>
            <h3>{article.title}</h3>
            <p>{article.fields.excerpt}</p>
            <span>{article.fields.author}</span>
          </div>
        </> : <AdminEmpty title={selected.placement ? 'Automatic content' : 'Layout section'}
          description={selected.placement
            ? 'Publish an article in Home and select this section, or choose a published lead story here.'
            : 'This section uses site settings and its existing public component.'} />}
        <Link href="/" target="_blank" rel="noreferrer" className="admin-button">View Homepage ↗</Link>
      </AdminPanel>
    </div>
  );
}

function PagesPage({
  workspace,
  commit,
  onEdit,
  onError,
}: {
  workspace: AdminWorkspace;
  commit: Commit;
  onEdit: (page: WorkspacePage) => void;
  onError: (message: string) => void;
}) {
  const [tab, setTab] = useState("Pages");
  const [query, setQuery] = useState("");
  const [menuEdit, setMenuEdit] = useState<
    AdminWorkspace["menus"][number] | null
  >(null);
  const move = (id: string, direction: number) =>
    commit((state) => {
      const list = [...state.menus];
      const index = list.findIndex((item) => item.id === id),
        target = index + direction;
      if (
        target >= 0 &&
        target < list.length &&
        list[index].group === list[target].group
      )
        [list[index], list[target]] = [list[target], list[index]];
      return { ...state, menus: list };
    }, "Reordered navigation").catch((err) => onError(err.message));
  return (
    <>
      <div className="studio-tabs">
        {["Pages", "Navigation"].map((value) => (
          <button
            key={value}
            aria-pressed={tab === value}
            onClick={() => setTab(value)}
          >
            {value}
          </button>
        ))}
      </div>
      {tab === "Pages" ? (
        <AdminPanel
          title="Every page, considered"
          description="The current public route map. Visibility changes are staged, not applied to the website."
        >
          <label className="studio-search">
            <span>Search pages</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search page or route…"
            />
          </label>
          <div className="studio-page-grid">
            {workspace.pages
              .filter((page) =>
                `${page.title} ${page.path}`
                  .toLowerCase()
                  .includes(query.toLowerCase()),
              )
              .map((page) => (
                <article key={page.id}>
                  <div>
                    <span className="studio-eyebrow">{page.path}</span>
                    <AdminStatus status={page.visible ? "Visible" : "Hidden"} />
                  </div>
                  <h3>{page.title}</h3>
                  <p>{page.seoDescription || "Search description not set."}</p>
                  <footer>
                    <button
                      className="studio-text-action"
                      onClick={() => onEdit(page)}
                    >
                      Edit Page Settings
                    </button>
                    <Link href={page.path} target="_blank" rel="noreferrer">
                      View ↗
                    </Link>
                  </footer>
                </article>
              ))}
          </div>
          {!workspace.pages.some((page) =>
            `${page.title} ${page.path}`
              .toLowerCase()
              .includes(query.toLowerCase()),
          ) && (
            <AdminEmpty
              title="No pages match"
              description="Try another page name or route."
            />
          )}
        </AdminPanel>
      ) : (
        <AdminPanel
          title="Navigation with purpose"
          description="Stage labels, links and ordering for both website menus."
        >
          {["Main navigation", "Company"].map((group) => (
            <div className="studio-menu-group" key={group}>
              <h3>{group}</h3>
              <ol>
                {workspace.menus
                  .filter((item) => item.group === group)
                  .map((item, i, list) => (
                    <li key={item.id}>
                      <span>{String(i + 1).padStart(2, "0")}</span>
                      <button
                        className="studio-menu-label"
                        onClick={() => setMenuEdit(item)}
                      >
                        {item.label}
                        <small>{item.href}</small>
                      </button>
                      <AdminStatus
                        status={item.visible ? "Visible" : "Hidden"}
                      />
                      <button
                        className="admin-button"
                        aria-label={`Move ${item.label} up`}
                        disabled={i === 0}
                        onClick={() => move(item.id, -1)}
                      >
                        ↑
                      </button>
                      <button
                        className="admin-button"
                        aria-label={`Move ${item.label} down`}
                        disabled={i === list.length - 1}
                        onClick={() => move(item.id, 1)}
                      >
                        ↓
                      </button>
                      <button
                        className="studio-text-action"
                        onClick={() => setMenuEdit(item)}
                      >
                        Edit
                      </button>
                    </li>
                  ))}
              </ol>
            </div>
          ))}
        </AdminPanel>
      )}
      {menuEdit && (
        <AdminDialog
          title="Edit Navigation Item"
          onClose={() => setMenuEdit(null)}
        >
          <form
            className="studio-detail-form"
            onSubmit={async (e) => {
              e.preventDefault();
              if (
                !menuEdit.href.startsWith("/") ||
                menuEdit.href.startsWith("//")
              ) {
                onError("Use an internal path beginning with a single /.");
                return;
              }
              try {
                await commit(
                  (state) => ({
                    ...state,
                    menus: state.menus.map((item) =>
                      item.id === menuEdit.id ? menuEdit : item,
                    ),
                  }),
                  `Updated ${menuEdit.label} navigation`,
                );
                setMenuEdit(null);
              } catch (err) {
                onError((err as Error).message);
              }
            }}
          >
            <AdminField label="Menu label">
              <input
                required
                value={menuEdit.label}
                onChange={(e) =>
                  setMenuEdit({ ...menuEdit, label: e.target.value })
                }
              />
            </AdminField>
            <AdminField label="Destination path">
              <input
                required
                value={menuEdit.href}
                onChange={(e) =>
                  setMenuEdit({ ...menuEdit, href: e.target.value })
                }
              />
            </AdminField>
            <label className="studio-check">
              <input
                type="checkbox"
                checked={menuEdit.visible}
                onChange={(e) =>
                  setMenuEdit({ ...menuEdit, visible: e.target.checked })
                }
              />
              Visible in navigation
            </label>
            <footer>
              <button
                className="admin-button"
                type="button"
                onClick={() => setMenuEdit(null)}
              >
                Cancel
              </button>
              <button className="admin-button admin-button-red">
                Save Navigation
              </button>
            </footer>
          </form>
        </AdminDialog>
      )}
    </>
  );
}

function SeoPage({
  workspace,
  articles,
  onEdit,
}: {
  workspace: AdminWorkspace;
  articles: WorkspaceRecord[];
  onEdit: (page: WorkspacePage) => void;
}) {
  const [query, setQuery] = useState("");
  const missing = workspace.pages.filter((page) => !page.seoDescription).length;
  return (
    <>
      <div className="studio-stat-grid studio-stat-grid-small">
        <AdminStat
          label="Pages with descriptions"
          value={workspace.pages.length - missing}
          caption="From the admin metadata snapshot"
        />
        <AdminStat
          label="Needs attention"
          value={missing}
          caption="Missing search descriptions"
        />
        <AdminStat
          label="Articles without excerpts"
          value={articles.filter((article) => !article.fields.excerpt).length}
          caption="Useful summary text to add"
        />
      </div>
      <AdminPanel
        title="Search appearance"
        description="These settings update public page metadata."
      >
        <label className="studio-search">
          <span>Search SEO pages</span>
          <input
            type="search"
            placeholder="Search page or title…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div className="studio-seo-list">
          {workspace.pages
            .filter((page) =>
              `${page.title} ${page.seoTitle}`
                .toLowerCase()
                .includes(query.toLowerCase()),
            )
            .map((page) => (
              <article key={page.id}>
                <div className="studio-search-preview">
                  <span>WORLDLANE · {page.path}</span>
                  <h3>{page.seoTitle}</h3>
                  <p>
                    {page.seoDescription ||
                      "Add a considered search description for this page."}
                  </p>
                </div>
                <div>
                  <AdminStatus
                    status={
                      page.seoDescription ? "Complete" : "Needs attention"
                    }
                  />
                  <button className="admin-button" onClick={() => onEdit(page)}>
                    Edit Metadata
                  </button>
                </div>
              </article>
            ))}
        </div>
      </AdminPanel>
    </>
  );
}

function PageSettingsDialog({
  page,
  onClose,
  onSave,
}: {
  page: WorkspacePage;
  onClose: () => void;
  onSave: (page: WorkspacePage) => Promise<void>;
}) {
  const [draft, setDraft] = useState(page);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <AdminDialog title={`${page.title} / Page Settings`} onClose={onClose}>
      <form
        className="studio-detail-form"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          try {
            await onSave(draft);
          } catch (err) {
            setError((err as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <p className="studio-inline-note">
          Route: {page.path}. These edits update the website.
        </p>
        <AdminField label="Page name">
          <input
            required
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          />
        </AdminField>
        <AdminField label="Editorial description">
          <textarea
            value={draft.description}
            onChange={(e) =>
              setDraft({ ...draft, description: e.target.value })
            }
          />
        </AdminField>
        <fieldset className="studio-page-content-fields">
          <legend>Page content & layout</legend>
          <p className="studio-inline-note">
            Update page copy and section ordering. Use the available section keys.
            Leave section ordering unchanged to keep the current layout.
          </p>
          {[
            ["heading", "Main heading"],
            ["intro", "Introductory copy"],
            ["buttonLabel", "Primary button label"],
            ["buttonPath", "Primary button path"],
            ["sections", "Sections in display order (one per line)"],
          ].map(([key, label]) => (
            <AdminField key={key} label={label}>
              {["intro", "sections"].includes(key) ? (
                <textarea
                  value={draft.content?.[key] || ""}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      content: { ...draft.content, [key]: e.target.value },
                    })
                  }
                />
              ) : (
                <input
                  value={draft.content?.[key] || ""}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      content: { ...draft.content, [key]: e.target.value },
                    })
                  }
                />
              )}
            </AdminField>
          ))}
        </fieldset>
        <AdminField label="Search title">
          <input
            required
            maxLength={100}
            value={draft.seoTitle}
            onChange={(e) => setDraft({ ...draft, seoTitle: e.target.value })}
          />
        </AdminField>
        <AdminField label="Search description">
          <textarea
            maxLength={320}
            value={draft.seoDescription}
            onChange={(e) =>
              setDraft({ ...draft, seoDescription: e.target.value })
            }
          />
        </AdminField>
        <label className="studio-check">
          <input
            type="checkbox"
            checked={draft.visible}
            onChange={(e) => setDraft({ ...draft, visible: e.target.checked })}
          />
          Visible on the website
        </label>
        <div className="studio-search-preview">
          <span>WORLDLANE · {page.path}</span>
          <h3>{draft.seoTitle}</h3>
          <p>
            {draft.seoDescription ||
              "Your search description will appear here."}
          </p>
        </div>
        {error && <p role="alert">{error}</p>}
        <footer>
          <button className="admin-button" type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="admin-button admin-button-red" disabled={busy}>
            {busy ? "Saving…" : "Save Page Settings"}
          </button>
        </footer>
      </form>
    </AdminDialog>
  );
}

function SettingsPage({
  workspace,
  commit,
  onError,
}: {
  workspace: AdminWorkspace;
  commit: Commit;
  onError: (message: string) => void;
}) {
  const [draft, setDraft] = useState(workspace.settings);
  const [tab, setTab] = useState("Identity");
  const groups: Record<string, string[]> = {
    Identity: ["brand", "tagline", "email", "editorialEmail", "ticker"],
    Editorial: [
      "timezone",
      "language",
      "newsletter",
      "review",
      "articleLayout",
    ],
    Social: ["instagram", "youtube"],
    Footer: ["footerDescription", "footerCopyright", "newsletterTitle"],
    Preferences: ["notifications"],
  };
  const labels: Record<string, string> = {
    ticker: "Announcement texts (separate with |)",
    brand: "Publication name",
    tagline: "Brand tagline",
    email: "General contact email",
    editorialEmail: "Editorial email",
    timezone: "Editorial timezone",
    language: "Language",
    newsletter: "Newsletter frequency",
    review: "Publication review",
    instagram: "Instagram URL",
    youtube: "YouTube URL",
    notifications: "Notification preference",
    footerDescription: "Footer statement",
    footerCopyright: "Copyright label",
    newsletterTitle: "Newsletter heading",
    articleLayout: "Legacy article layout",
  };
  return (
    <>
      <div className="studio-tabs">
        {Object.keys(groups).map((group) => (
          <button
            key={group}
            aria-pressed={tab === group}
            onClick={() => setTab(group)}
          >
            {group}
          </button>
        ))}
      </div>
      <div className="studio-two-column">
        <AdminPanel
          title={`${tab} settings`}
          description="Website preferences and editorial operating settings."
        >
          <form
            className="studio-detail-form"
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await commit(
                  (state) => ({ ...state, settings: draft }),
                  `Saved ${tab.toLowerCase()} settings`,
                );
              } catch (err) {
                onError((err as Error).message);
              }
            }}
          >
            {groups[tab].map((key) => (
              <AdminField key={key} label={labels[key]}>
                <input
                  required
                  type={
                    key.toLowerCase().includes("email")
                      ? "email"
                      : ["instagram", "youtube"].includes(key)
                        ? "url"
                        : "text"
                  }
                  value={draft[key] || ""}
                  onChange={(e) =>
                    setDraft({ ...draft, [key]: e.target.value })
                  }
                />
              </AdminField>
            ))}
            <footer>
              <button
                className="admin-button"
                type="button"
                onClick={() => setDraft(workspace.settings)}
              >
                Reset Unsaved Changes
              </button>
              <button className="admin-button admin-button-red">
                Save Settings
              </button>
            </footer>
          </form>
        </AdminPanel>
        <AdminPanel
          title="A clear boundary"
          description="Keep the studio useful and the public site intact."
        >
          <div className="studio-settings-copy">
            <h3>Studio access</h3>
            <p>
              The studio is open for anyone to preview.
            </p>
            <h3>Your workspace, kept</h3>
            <p>
              Edits, images and activity are available for this visit. Export the workspace to keep a copy of its configuration.
            </p>
            <button
              className="admin-button admin-button-black"
              onClick={() =>
                downloadFile(
                  "worldlane-admin-workspace.json",
                  JSON.stringify(workspace, null, 2),
                )
              }
            >
              Export Workspace Backup
            </button>
          </div>
        </AdminPanel>
      </div>
    </>
  );
}
