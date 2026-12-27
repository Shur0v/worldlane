"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ImageCard } from "./ImageCard";
import { MAGAZINE_IMAGE } from '@/src/data/imagePositions';
import { AdminField, AdminUpload } from "./AdminEditorFields";
import { AdminDialog, AdminEmpty, AdminStatus } from "./AdminWorkspaceUI";
import type { WorkspaceRecord, RecordKind } from "@/src/data/adminWorkspace";
import { downloadFile, recordsCSV } from "@/src/utils/adminWorkspaceStorage";
import { HOME_CATEGORY, HOME_SECTIONS } from "@/src/data/homeSections";

export const RECORD_STATUS: Record<RecordKind, string[]> = {
  article: ["Draft", "Published", "Scheduled", "Archived"],
  issue: ["Current", "Draft", "Archived"],
  category: ["Active", "Hidden"],
  story: ["New", "In review", "Shortlisted", "Accepted", "Declined"],
  advertise: ["New", "In review", "Approved", "Booked", "Declined"],
  campaign: ["Draft", "Scheduled", "Paused", "Completed"],
  subscriber: ["Subscribed", "Unsubscribed"],
  application: ["New", "In review", "Shortlisted", "Accepted", "Declined"],
  job: ["Draft", "Open", "Closed"],
  contact: ["New", "In progress", "Resolved", "Archived"],
  media: ["Available", "Archived"],
  team: ["Active", "Inactive"],
};
export const FIELD_LABELS: Record<string, string> = {
  category: "Category",
  author: "Writer",
  slug: "Slug",
  excerpt: "Excerpt",
  videoUrl: "Video URL",
  readTime: "Read time",
  featured: "Featured",
  number: "Issue number",
  season: "Season / year",
  pages: "Page count",
  featuredStory: "Featured story",
  name: "Name",
  email: "Email address",
  city: "City / country",
  assigned: "Assigned to",
  notes: "Internal notes",
  budget: "Budget",
  placement: "Placement",
  start: "Start date",
  end: "End date",
  destination: "Destination URL",
  interests: "Interests",
  frequency: "Frequency",
  consent: "Consent source",
  location: "Location",
  type: "Engagement",
  deadline: "Deadline",
  role: "Role",
  portfolio: "Portfolio URL",
  department: "Department",
  alt: "Alternative text",
  credit: "Image credit",
  folder: "Folder",
  uses: "Article references",
  access: "Access role (Administrator or Editor)",
  password: "New login password (12+ characters)",
  count: "Source articles",
  subcategories: "অতিরিক্ত সাবক্যাটাগরি (প্রতি লাইনে একটি)",
};
export function AdminRecordCollection({
  records,
  kind,
  onSave,
  onEdit,
  onDelete,
  onError,
  fixedStatus,
  media = false,
  onSelectionChange,
  editLabel,
}: {
  records: WorkspaceRecord[];
  kind: RecordKind;
  onSave: (records: WorkspaceRecord[], action: string) => Promise<void>;
  onEdit?: (record: WorkspaceRecord) => void;
  onDelete?: (record: WorkspaceRecord) => Promise<void>;
  onError: (message: string) => void;
  fixedStatus?: string;
  media?: boolean;
  onSelectionChange?: (ids: string[]) => void;
  editLabel?: string;
}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [category, setCategory] = useState("All categories");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  useEffect(() => { onSelectionChange?.(selected); }, [onSelectionChange, selected]);
  const [bulk, setBulk] = useState(kind === 'article' ? 'Archived' : RECORD_STATUS[kind][0]);
  const [detail, setDetail] = useState<WorkspaceRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<WorkspaceRecord | null>(null);
  const search = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const base = records.filter(
    (record) =>
      record.kind === kind && (!fixedStatus || record.status === fixedStatus),
  );
  const categories = [
    ...new Set(
      base
        .map((record) => record.fields.category || record.fields.folder)
        .filter(Boolean),
    ),
  ];
  const filtered = base.filter(
    (record) =>
      (status === "All statuses" || record.status === status) &&
      (category === "All categories" ||
        (record.fields.category || record.fields.folder) === category) &&
      `${record.title} ${record.description} ${Object.values(record.fields).join(" ")}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const size = media ? 12 : 10;
  const lastPage = Math.max(1, Math.ceil(filtered.length / size));
  const currentPage = Math.min(page, lastPage);
  const visible = filtered.slice((currentPage - 1) * size, currentPage * size);
  const exportRows = () =>
    downloadFile(
      `${kind}-inventory.csv`,
      recordsCSV(
        filtered
          .filter((record) => !selected.length || selected.includes(record.id))
          .map((record) => ({
            title: record.title,
            status: record.status,
            date: record.date,
            source: record.sample
              ? "Sample"
              : record.source === "browser-editor"
                ? "Browser editor"
                : "Admin workspace",
            ...Object.fromEntries(
              Object.entries(record.fields).filter(
                ([key]) => key !== "updatedAt",
              ),
            ),
          })),
      ),
      "text/csv;charset=utf-8",
    );
  const changeSelected = async () => {
    setBusy(true);
    try {
      await onSave(
        base
          .filter((record) => selected.includes(record.id))
          .map((record) => ({ ...record, status: bulk })),
        `Changed ${selected.length} ${kind} record(s) to ${bulk}`,
      );
      setSelected([]);
    } catch (error) {
      onError(
        error instanceof Error ? error.message : "Changes could not be saved.",
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <div className="studio-collection-toolbar">
        <label className="studio-search">
          <span>Search {media ? "media" : "records"}</span>
          <input
            ref={search}
            type="search"
            value={query}
            placeholder={
              media
                ? "Search filename, alt text or credit…"
                : "Search title, name or email…"
            }
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
          />
        </label>
        <label>
          <span>Status</span>
          <select
            aria-label="Filter status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option>All statuses</option>
            {RECORD_STATUS[kind].map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </label>
        {categories.length > 0 && (
          <label>
            <span>{media ? "Folder" : "Category"}</span>
            <select
              aria-label="Filter category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
            >
              <option>All categories</option>
              {categories.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
        )}
        <button className="admin-button" onClick={exportRows}>
          Export CSV
        </button>
      </div>
      <div className="studio-result-bar">
        <p>
          {filtered.length} {media ? "assets" : "records"}
          {base.some((record) => record.sample) && (
            <span className="studio-sample">Sample workspace</span>
          )}
        </p>
        {selected.length > 0 && (
          <div>
            <span>{selected.length} selected</span>
            <select
              aria-label="Bulk status"
              value={bulk}
              onChange={(e) => setBulk(e.target.value)}
            >
              {(kind === 'article' ? ['Archived'] : RECORD_STATUS[kind]).map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
            <button
              className="admin-button"
              disabled={busy}
              onClick={changeSelected}
            >
              Apply status
            </button>
            <button onClick={() => setSelected([])}>Clear</button>
          </div>
        )}
      </div>
      {media ? (
        <div className="studio-asset-grid">
          {visible.map((record) => (
            <button
              key={record.id}
              className="studio-asset-card"
              onClick={() => setDetail(record)}
            >
              {record.image && (
                <ImageCard
                  src={record.image}
                  alt={record.fields.alt || record.title}
                  aspectRatio="4/3"
                />
              )}
              <span>{record.title}</span>
              <small>
                {record.fields.folder} · {record.fields.uses || 0} references
              </small>
            </button>
          ))}
        </div>
      ) : (
        <div className="studio-table-wrap">
          <table className="studio-table">
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    aria-label="Select visible records"
                    checked={
                      !!visible.length &&
                      visible.every((record) => selected.includes(record.id))
                    }
                    onChange={(e) =>
                      setSelected(
                        e.target.checked
                          ? [
                              ...new Set([
                                ...selected,
                                ...visible.map((record) => record.id),
                              ]),
                            ]
                          : selected.filter(
                              (id) =>
                                !visible.some((record) => record.id === id),
                            ),
                      )
                    }
                  />
                </th>
                <th>
                  {["story", "advertise", "contact"].includes(kind)
                    ? "Request / sender"
                    : "Title / name"}
                </th>
                <th>
                  {[
                    "story",
                    "advertise",
                    "contact",
                    "application",
                    "subscriber",
                  ].includes(kind)
                    ? "Contact"
                    : "Category / detail"}
                </th>
                <th>Status</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((record) => (
                <tr key={record.id}>
                  <td>
                    <input
                      type="checkbox"
                      aria-label={`Select ${record.title}`}
                      checked={selected.includes(record.id)}
                      onChange={(e) =>
                        setSelected(
                          e.target.checked
                            ? [...selected, record.id]
                            : selected.filter((id) => id !== record.id),
                        )
                      }
                    />
                  </td>
                  <td>
                    <div className="studio-table-title">
                      {record.image?.startsWith("/images/") && (
                        <ImageCard
                          src={record.image}
                          alt={record.title}
                          aspectRatio="1/1"
                        />
                      )}
                      <div>
                        <button onClick={() => setDetail(record)}>
                          {record.title}
                        </button>
                        <small>
                          {record.sample
                            ? "Sample record"
                            : record.source === "browser-editor"
                              ? "Browser editor"
                              : kind === "article"
                                ? "Website snapshot"
                                : "Admin workspace"}
                          {record.fields.author
                            ? ` · ${record.fields.author}`
                            : ""}
                        </small>
                      </div>
                    </div>
                  </td>
                  <td>
                    {record.fields.email ||
                      record.fields.category ||
                      record.fields.role ||
                      record.fields.placement ||
                      record.fields.season ||
                      record.fields.slug ||
                      "—"}
                  </td>
                  <td>
                    <AdminStatus status={record.status} />
                  </td>
                  <td>{record.date || "—"}</td>
                  <td>
                    <div className="studio-row-actions">
                      <button type="button" className="studio-text-action" onClick={() => editLabel && onEdit ? onEdit(record) : setDetail(record)}>{editLabel || 'Review'}</button>
                      {onDelete && (
                        <button
                          type="button"
                          className="studio-text-action"
                          aria-label={`Delete ${record.title}`}
                          onClick={() => setDeleteTarget(record)}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!filtered.length && (
        <AdminEmpty
          title="No matching records"
          description="Try another search or filter. Your saved records will appear here."
          action={
            <button
              className="admin-button"
              onClick={() => {
                setQuery("");
                setStatus("All statuses");
                setCategory("All categories");
              }}
            >
              Clear filters
            </button>
          }
        />
      )}
      <div className="studio-pagination">
        <p>
          {filtered.length
            ? `${(currentPage - 1) * size + 1}–${Math.min(currentPage * size, filtered.length)} of ${filtered.length}`
            : "0 records"}
        </p>
        <div>
          <button
            className="admin-button"
            disabled={currentPage === 1}
            onClick={() => setPage(currentPage - 1)}
          >
            Previous
          </button>
          <span>
            Page {currentPage} / {lastPage}
          </span>
          <button
            className="admin-button"
            disabled={currentPage === lastPage}
            onClick={() => setPage(currentPage + 1)}
          >
            Next
          </button>
        </div>
      </div>
      {detail && (
        <AdminRecordDialog
          key={detail.id}
          record={detail}
          onClose={() => setDetail(null)}
          onSave={async (record) => {
            await onSave([record], `Updated ${record.title}`);
            setDetail(null);
          }}
          onEdit={onEdit}
          onError={onError}
        />
      )}
      {deleteTarget && onDelete && <DeleteArticleDialog
        article={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          await onDelete(deleteTarget);
          setSelected(current => current.filter(id => id !== deleteTarget.id));
          setDeleteTarget(null);
          requestAnimationFrame(() => search.current?.focus({ preventScroll: true }));
        }}
      />}
    </>
  );
}

function DeleteArticleDialog({ article, onClose, onConfirm }: {
  article: WorkspaceRecord;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const cancel = useRef<HTMLButtonElement>(null);

  return (
    <AdminDialog title="Delete article?" onClose={onClose} closeDisabled={deleting} initialFocus={cancel}>
      <form className="studio-detail-form studio-delete-confirmation" onSubmit={async event => {
        event.preventDefault();
        if (deleting) return;
        setDeleting(true);
        setError("");
        try {
          await onConfirm();
        } catch (error) {
          setError(error instanceof Error ? error.message : "The article could not be deleted.");
          setDeleting(false);
        }
      }}>
        <p><strong>{article.title}</strong> will be permanently removed from the inventory. Any published or scheduled version and homepage placement will also be removed.</p>
        {error && <p role="alert">{error}</p>}
        <footer>
          <button ref={cancel} type="button" className="admin-button" disabled={deleting} onClick={onClose}>Cancel</button>
          <button type="submit" className="admin-button admin-button-red" disabled={deleting}>{deleting ? "Deleting…" : "Delete article"}</button>
        </footer>
      </form>
    </AdminDialog>
  );
}
export function AdminRecordDialog({
  record,
  onClose,
  onSave,
  onEdit,
  onError,
}: {
  record: WorkspaceRecord;
  onClose: () => void;
  onSave: (record: WorkspaceRecord) => Promise<void>;
  onEdit?: (record: WorkspaceRecord) => void;
  onError: (message: string) => void;
}) {
  const [draft, setDraft] = useState(record.kind === 'team' ? { ...record, fields: { ...record.fields, password: '' } }
    : record.kind === 'category' ? { ...record, fields: { subcategories: '', ...record.fields } } : record);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (record.kind === 'category' && record.fields.slug === HOME_CATEGORY) {
    return <AdminDialog title="Home" onClose={onClose}>
      <div className="studio-detail-form">
        <p>The Home category publishes to <Link href="/" target="_blank" rel="noreferrer">the homepage (/)</Link>.</p>
        <ul className="list-disc pl-5">
          {Object.values(HOME_SECTIONS).map(section => <li key={section.title}>
            {section.title}{!section.placement && ' · Layout section'}
          </li>)}
        </ul>
        <p>Choose Home in Create Article to publish to an editorial section. Advertisements and Newsletter have their own controls.</p>
        <footer><Link href="/admin/homepage" className="admin-button admin-button-red">Manage Home Sections</Link></footer>
      </div>
    </AdminDialog>;
  }
  if (record.kind === 'article' && onEdit) return <AdminDialog title={record.title} onClose={onClose}>
    <div className="studio-detail-form">
      <p><AdminStatus status={record.status} /> {record.fields.category}</p>
      <p lang="bn">খসড়া সম্পাদনা, প্রকাশ বা সময় নির্ধারণের জন্য একই আর্টিকেল এডিটর ব্যবহার করুন।</p>
      <footer><button type="button" className="admin-button admin-button-red" onClick={() => { onClose(); onEdit(record); }}>Open Article Editor</button></footer>
    </div>
  </AdminDialog>;
  return (
    <AdminDialog title={record.title || "New record"} onClose={onClose}>
      <form
        className="studio-detail-form"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          try {
            if (
              draft.kind === "campaign" &&
              draft.fields.start &&
              draft.fields.end &&
              draft.fields.end < draft.fields.start
            )
              throw Error(
                "The campaign end date must be after its start date.",
              );
            await onSave(draft);
          } catch (err) {
            const message =
              err instanceof Error
                ? err.message
                : "Could not save this record.";
            setError(message);
            onError(message);
          } finally {
            setBusy(false);
          }
        }}
      >
        {record.sample && (
          <p className="studio-inline-note">
            Sample record for reviewing the workflow. No live request or account
            is changed.
          </p>
        )}
        {record.image && record.kind !== 'issue' && (
          <ImageCard
            src={record.image}
            alt={record.fields.alt || record.title}
            aspectRatio="16/9"
          />
        )}
        {['issue', 'campaign'].includes(record.kind) && <AdminUpload cover label={record.kind === 'issue' ? 'Magazine issue cover' : 'Campaign image'}
          image={draft.image ? { src: draft.image, name: draft.title } : null}
          recommended={record.kind === 'issue' ? MAGAZINE_IMAGE : undefined}
          frame={record.kind === 'issue' ? MAGAZINE_IMAGE : undefined}
          onChange={image => setDraft(current => ({ ...current, image: image?.src }))} onError={setError} />}
        {record.fields.attachments && <div><h4>Submission attachments</h4>{record.fields.attachments.split('\n').map((href,index) => <p key={href}><a href={href} target="_blank" rel="noreferrer">Open attachment {index + 1}</a></p>)}</div>}
        <AdminField
          label={record.kind === "media" ? "Filename" : "Title / name"}
          value={draft.title}
          onChange={(title) => setDraft({ ...draft, title })}
        >
          <input
            aria-label="Title / name"
            required
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          />
        </AdminField>
        <div className="studio-form-grid">
          <AdminField label="Status">
            <select
              aria-label="Record status"
              value={draft.status}
              onChange={(e) => setDraft({ ...draft, status: e.target.value })}
            >
              {RECORD_STATUS[draft.kind].map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </AdminField>
          <AdminField label="Date">
            <input
              type="date"
              value={draft.date}
              onChange={(e) => setDraft({ ...draft, date: e.target.value })}
            />
          </AdminField>
          {Object.entries(draft.fields)
            .filter(([key]) => !["updatedAt", "preferenceToken", "managed", "visibility"].includes(key))
            .map(([key, value]) => (
              <AdminField key={key} label={FIELD_LABELS[key] || key}>
                {["notes", "excerpt", "alt", "subcategories"].includes(key) ? (
                  <textarea
                    aria-label={FIELD_LABELS[key] || key}
                    value={value}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        fields: { ...draft.fields, [key]: e.target.value },
                      })
                    }
                  />
                ) : (
                  <input
                    aria-label={FIELD_LABELS[key] || key}
                    readOnly={["count", "uses", "consent"].includes(key)}
                    type={
                      key === "password"
                        ? "password"
                        : key.toLowerCase().includes("email")
                        ? "email"
                        : ["destination", "portfolio", "videoUrl"].includes(key)
                          ? "url"
                          : ["start", "end", "deadline"].includes(key)
                            ? "date"
                            : "text"
                    }
                    value={value}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        fields: { ...draft.fields, [key]: e.target.value },
                      })
                    }
                  />
                )}
              </AdminField>
            ))}
        </div>
        <AdminField label="Description / brief">
          <textarea
            aria-label="Description / brief"
            value={draft.description}
            onChange={(e) =>
              setDraft({ ...draft, description: e.target.value })
            }
            rows={6}
          />
        </AdminField>
        {error && <p role="alert">{error}</p>}
        <footer>
          <button className="admin-button" type="button" onClick={onClose}>
            Cancel
          </button>
          {onEdit && ["article", "story"].includes(record.kind) && (
            <button
              className="admin-button admin-button-black"
              type="button"
              onClick={() => onEdit(draft)}
            >
              {record.kind === "story"
                ? "Create Editorial Draft"
                : "Open Article Editor"}
            </button>
          )}
          <button className="admin-button admin-button-red" disabled={busy}>
            {busy ? "Saving…" : "Save Changes"}
          </button>
        </footer>
      </form>
    </AdminDialog>
  );
}
