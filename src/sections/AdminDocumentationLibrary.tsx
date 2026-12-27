"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  documentationChapters,
  documentationMarkdown,
  documentationText,
  type DocumentationEntry,
} from "@/src/data/adminDocumentation";
import { downloadFile } from "@/src/utils/adminWorkspaceStorage";

const PROGRESS_KEY = "icona-documentation-reviewed-v1";
const totalEntries = documentationChapters.reduce(
  (total, chapter) => total + chapter.entries.length,
  0,
);

function inline(text: string): ReactNode {
  return text
    .split(/(`[^`]+`|\*\*[^*]+\*\*)/g)
    .map((part, index) =>
      part.startsWith("`") ? (
        <code key={index}>{part.slice(1, -1)}</code>
      ) : part.startsWith("**") ? (
        <strong key={index}>{part.slice(2, -2)}</strong>
      ) : (
        part
      ),
    );
}

// The stored source documents are rendered as text, never as executable HTML.
function SourceDocument({ text }: { text: string }) {
  const lines = text.replace(/\r/g, "").split("\n");
  const blocks: ReactNode[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || /^-{3,}$/.test(line)) continue;
    if (line.startsWith("```")) {
      const code: string[] = [];
      while (++i < lines.length && !lines[i].startsWith("```"))
        code.push(lines[i]);
      blocks.push(
        <pre key={i}>
          <code>{code.join("\n")}</code>
        </pre>,
      );
    } else if (line.startsWith("|")) {
      const rows: string[][] = [];
      do {
        const cells = lines[i]
          .trim()
          .replace(/^\||\|$/g, "")
          .split("|")
          .map((cell) => cell.trim());
        if (!cells.every((cell) => /^:?-+:?$/.test(cell))) rows.push(cells);
        i++;
      } while (i < lines.length && lines[i].trim().startsWith("|"));
      i--;
      blocks.push(
        <div className="docs-source-table" key={i}>
          <table>
            <thead>
              <tr>
                {rows[0]?.map((cell, index) => (
                  <th key={index}>{inline(cell)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.slice(1).map((row, index) => (
                <tr key={index}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex}>{inline(cell)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
    } else if (/^#{1,6} /.test(line)) {
      blocks.push(<h4 key={i}>{inline(line.replace(/^#+ /, ""))}</h4>);
    } else if (/^([-*]|\d+\.) /.test(line)) {
      const numbered = /^\d+\./.test(line);
      const items: string[] = [];
      do {
        items.push(lines[i].trim().replace(/^([-*]|\d+\.) /, ""));
        i++;
      } while (i < lines.length && /^([-*]|\d+\.) /.test(lines[i].trim()));
      i--;
      const contents = items.map((item, index) => (
        <li key={index}>{inline(item)}</li>
      ));
      blocks.push(
        numbered ? <ol key={i}>{contents}</ol> : <ul key={i}>{contents}</ul>,
      );
    } else {
      blocks.push(<p key={i}>{inline(line.replace(/^>\s?/, ""))}</p>);
    }
  }
  return <div className="docs-original">{blocks}</div>;
}

function PostingChecklist({ steps, title }: { steps: string[]; title: string }) {
  const [completed, setCompleted] = useState<number[]>([]);
  return <div className="docs-steps docs-posting-checklist">
    <div className="docs-checklist-heading"><h4>Follow along</h4><span role="status">{completed.length} / {steps.length} complete</span></div>
    <ol>{steps.map((step, index) => <li key={step}>
      <label><input type="checkbox" checked={completed.includes(index)} aria-label={`${title}: step ${index + 1}`} onChange={() => setCompleted(previous => previous.includes(index) ? previous.filter(value => value !== index) : [...previous, index])} /><span>{String(index + 1).padStart(2, "0")}. {step}</span></label>
    </li>)}</ol>
    <p className="docs-checklist-note">Your checklist tracks this visit. Checking a step does not save or publish an article.</p>
    <button type="button" disabled={!completed.length} onClick={() => setCompleted([])}>Reset checklist</button>
  </div>;
}

export function AdminDocumentationLibrary({
  onNavigate,
}: {
  onNavigate: (view: string) => void;
}) {
  const [chapter, setChapter] = useState(documentationChapters[0].id);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [expanded, setExpanded] = useState<string[]>([documentationChapters[0].entries[0].id]);
  const [reviewed, setReviewed] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState("");
  const resultsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let scrollFrame = 0;
    const frame = requestAnimationFrame(() => {
      try {
        const saved: unknown = JSON.parse(
          localStorage.getItem(PROGRESS_KEY) || "[]",
        );
        if (Array.isArray(saved))
          setReviewed(
            saved.filter(
              (value): value is string =>
                typeof value === "string" &&
                documentationChapters.some((item) => item.id === value),
            ),
          );
      } catch {
        setNotice(
          "Reading progress is unavailable in this browser. You can still read and download the full guide.",
        );
      }
      const params = new URLSearchParams(window.location.search);
      const selected = params.get("chapter");
      if (
        selected === "all" ||
        documentationChapters.some((item) => item.id === selected)
      )
        setChapter(selected!);
      const id = window.location.hash.replace("#doc-", "");
      const linkedChapter = documentationChapters.find((item) =>
        item.entries.some((item) => item.id === id),
      );
      if (linkedChapter) {
        setChapter(linkedChapter.id);
        setExpanded([id]);
      }
      setReady(true);
      if (linkedChapter)
        scrollFrame = requestAnimationFrame(() =>
          document
            .getElementById(`doc-${id}`)
            ?.scrollIntoView({ block: "start" }),
        );
    });
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(scrollFrame);
    };
  }, []);

  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const searching = terms.length > 0;
  const visible = documentationChapters
    .filter((item) => searching || chapter === "all" || item.id === chapter)
    .map((item) => ({
      ...item,
      entries: item.entries.filter(
        (item) =>
          (status === "All statuses" || item.status === status) &&
          terms.every((term) =>
            documentationText(item).toLowerCase().includes(term),
          ),
      ),
    }))
    .filter((item) => item.entries.length);
  const visibleIds = visible.flatMap((item) =>
    item.entries.map((item) => item.id),
  );
  const allExpanded =
    visibleIds.length > 0 && visibleIds.every((id) => expanded.includes(id));

  function selectChapter(id: string, scroll = false) {
    setChapter(id);
    setQuery("");
    setStatus("All statuses");
    const first = documentationChapters.find((item) => item.id === id)
      ?.entries[0]?.id;
    if (first) setExpanded((previous) => [...new Set([...previous, first])]);
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}?chapter=${id}`,
    );
    if (scroll)
      resultsRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  }
  function toggleReviewed(id: string) {
    const next = reviewed.includes(id)
      ? reviewed.filter((value) => value !== id)
      : [...reviewed, id];
    setReviewed(next);
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
      setNotice(
        next.includes(id)
          ? "Chapter marked reviewed. Your reading progress is saved on this device."
          : "Chapter marked unread.",
      );
    } catch {
      setNotice(
        "Progress updated for this visit. Browser storage is unavailable.",
      );
    }
  }
  async function copyLink(item: DocumentationEntry, chapterId: string) {
    const url = new URL(window.location.href);
    url.search = `?chapter=${chapterId}`;
    url.hash = `doc-${item.id}`;
    try {
      await navigator.clipboard.writeText(url.toString());
      setNotice(`Link copied: ${item.title}. Recipients need admin access.`);
    } catch {
      setNotice(`Copy this section link: ${url.toString()}`);
    }
  }

  return (
    <section
      className="admin-docs"
      aria-label="Project documentation"
      data-documentation-ready={ready}
    >
      <div className="docs-intro">
        <div>
          <p className="docs-kicker">
            THE WORLDLANE FIELD GUIDE
          </p>
          <h2>
            Every detail.
            <br />
            <em>One clear picture.</em>
          </h2>
          <p>
            From the first design decision to the daily editorial routine. Start
            with the essentials, then explore the complete story of how WORLDLANE
            works.
          </p>
          <div className="docs-intro-actions">
            <button
              className="admin-button admin-button-red"
              onClick={() => selectChapter("posting", true)}
            >
              Learn to create a post <span aria-hidden="true">↗</span>
            </button>
            <button
              className="admin-button docs-download"
              onClick={() => {
                downloadFile(
                  "worldlane-complete-project-guide.md",
                  documentationMarkdown(),
                  "text/markdown;charset=utf-8",
                );
                setNotice(
                  "The complete guide was downloaded, including both original documents.",
                );
              }}
            >
              Download full guide <span aria-hidden="true">↓</span>
            </button>
          </div>
        </div>
        <aside className="docs-quick-brief" aria-label="Quick project summary">
          <span className="docs-kicker">THE 60-SECOND BRIEF</span>
          <ol>
            <li>
              <strong>The website</strong>
              <p>
                A responsive editorial magazine with category, article, company
                and submission pages.
              </p>
            </li>
            <li>
              <strong>The studio</strong>
              <p>
                22 admin destinations for managing shared editorial and business
                records.
              </p>
            </li>
            <li>
              <strong>The connection</strong>
              <p>
                Admin edits save to SQLite. Publishing, forms and page-view counts are live.
                Email is queued locally until a delivery provider is configured.
              </p>
            </li>
          </ol>
        </aside>
      </div>
      <div className="docs-metrics" aria-label="Documentation coverage">
        <div>
          <strong>
            {documentationChapters.length.toString().padStart(2, "0")}
          </strong>
          <span>Detailed chapters</span>
        </div>
        <div>
          <strong>{totalEntries}</strong>
          <span>Topics & screen guides</span>
        </div>
        <div>
          <strong>02</strong>
          <span>Page and studio reference</span>
        </div>
        <div>
          <strong>
            {reviewed.length}/{documentationChapters.length}
          </strong>
          <span>Chapters you’ve reviewed</span>
        </div>
      </div>
      <div className="docs-reader">
        <aside className="docs-contents" aria-label="Documentation chapters">
          <p className="docs-kicker">IN THIS GUIDE</p>
          <button
            className={
              chapter === "all" && !searching ? "docs-chapter-active" : ""
            }
            aria-pressed={chapter === "all" && !searching}
            onClick={() => selectChapter("all")}
          >
            <span>All chapters</span>
            <small>{totalEntries}</small>
          </button>
          {documentationChapters.map((item, index) => (
            <button
              key={item.id}
              aria-pressed={chapter === item.id && !searching}
              className={
                chapter === item.id && !searching ? "docs-chapter-active" : ""
              }
              onClick={() => selectChapter(item.id)}
            >
              <span>
                <small>{String(index + 1).padStart(2, "0")}</small>
                {item.title}
              </span>
              <small
                aria-label={
                  reviewed.includes(item.id)
                    ? "Reviewed"
                    : `${item.entries.length} topics`
                }
              >
                {reviewed.includes(item.id) ? "✓" : item.entries.length}
              </small>
            </button>
          ))}
          <div className="docs-progress">
            <label htmlFor="docs-progress">Your reading progress</label>
            <progress
              id="docs-progress"
              max={documentationChapters.length}
              value={reviewed.length}
            />
            <p>
              Saved on this device. Mark a chapter reviewed when you’re ready.
            </p>
          </div>
        </aside>
        <div className="docs-reading" ref={resultsRef}>
          <div className="docs-toolbar">
            <label className="docs-search">
              Search the entire guide
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Try “publishing”, “media” or a file name…"
              />
            </label>
            <label className="docs-filter">
              Capability status
              <select
                aria-label="Capability status"
                value={status}
                onChange={(event) => setStatus(event.target.value)}
              >
                {[
                  "All statuses",
                  "Implemented",
                  "Browser demo",
                  "Planned",
                  "Reference",
                ].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="docs-result-bar">
            <p aria-live="polite">
              {visibleIds.length} {visibleIds.length === 1 ? "topic" : "topics"}
              {searching ? " found across all chapters" : " in this view"}
            </p>
            <div>
              {(searching || status !== "All statuses") && (
                <button
                  onClick={() => {
                    setQuery("");
                    setStatus("All statuses");
                  }}
                >
                  Clear filters
                </button>
              )}
              <button
                disabled={!visibleIds.length}
                onClick={() =>
                  setExpanded((previous) =>
                    allExpanded
                      ? previous.filter((id) => !visibleIds.includes(id))
                      : [...new Set([...previous, ...visibleIds])],
                  )
                }
              >
                {allExpanded ? "Collapse all" : "Expand all"}
              </button>
            </div>
          </div>
          {notice && (
            <p role="status" className="docs-notice">
              {notice}
              <button
                aria-label="Dismiss documentation message"
                onClick={() => setNotice("")}
              >
                ×
              </button>
            </p>
          )}
          {!visibleIds.length && (
            <div className="studio-empty">
              <h3>No matching topics</h3>
              <p>
                Try a broader term, such as “article”, “storage” or
                “newsletter”, or clear the filters.
              </p>
              <button
                className="admin-button"
                onClick={() => {
                  setQuery("");
                  setStatus("All statuses");
                }}
              >
                Reset search
              </button>
            </div>
          )}
          {visible.map((group) => (
            <section
              className="docs-chapter"
              key={group.id}
              aria-labelledby={`chapter-${group.id}`}
            >
              <header className="docs-chapter-heading">
                <div>
                  <p className="docs-kicker">
                    CHAPTER{" "}
                    {String(
                      documentationChapters.findIndex(
                        (item) => item.id === group.id,
                      ) + 1,
                    ).padStart(2, "0")}
                  </p>
                  <h2 id={`chapter-${group.id}`}>{group.title}</h2>
                  <p>{group.description}</p>
                </div>
                <button
                  className="docs-review"
                  aria-pressed={reviewed.includes(group.id)}
                  onClick={() => toggleReviewed(group.id)}
                >
                  {reviewed.includes(group.id) ? "✓ Reviewed" : "Mark reviewed"}
                </button>
              </header>
              {group.entries.map((item) => (
                <details
                  key={item.id}
                  id={`doc-${item.id}`}
                  className="docs-entry"
                  open={expanded.includes(item.id)}
                  onToggle={(event) => {
                    const open = event.currentTarget.open;
                    setExpanded((previous) =>
                      open === previous.includes(item.id)
                        ? previous
                        : open
                          ? [...previous, item.id]
                          : previous.filter((id) => id !== item.id),
                    );
                  }}
                >
                  <summary>
                    <div>
                      <span
                        className={`docs-status docs-status-${item.status.toLowerCase().replace(" ", "-")}`}
                      >
                        {item.status}
                      </span>
                      <h3>{item.title}</h3>
                      <p>{item.summary}</p>
                    </div>
                    <span className="docs-expand-icon" aria-hidden="true">
                      +
                    </span>
                  </summary>
                  <div className="docs-entry-body">
                    {item.paragraphs.map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                    {item.steps && group.id === "posting" && <PostingChecklist steps={item.steps} title={item.title} />}
                    {item.steps && group.id !== "posting" && (
                      <div className="docs-steps">
                        <h4>Step by step</h4>
                        <ol>
                          {item.steps.map((step, index) => (
                            <li key={step}>
                              <span aria-hidden="true">
                                {String(index + 1).padStart(2, "0")}
                              </span>
                              <p>{step}</p>
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}
                    {item.facts && (
                      <dl className="docs-facts">
                        {item.facts.map(([label, value]) => (
                          <div key={label}>
                            <dt>{label}</dt>
                            <dd>{value}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                    {item.markdown && <SourceDocument text={item.markdown} />}
                    {item.files && (
                      <div className="docs-source-files">
                        <h4>Source references</h4>
                        {item.files.map((file) => (
                          <code key={file}>{file}</code>
                        ))}
                      </div>
                    )}
                    <footer>
                      {item.admin && (
                        <button
                          className="admin-button"
                          onClick={() => onNavigate(item.admin!)}
                        >
                          Open {item.admin} <span aria-hidden="true">↗</span>
                        </button>
                      )}
                      {item.href && (
                        <a
                          className="admin-button"
                          href={item.href}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {item.href.startsWith("https://www.figma.com/")
                            ? "Open design reference"
                            : "View public page"}{" "}
                          <span aria-hidden="true">↗</span>
                        </a>
                      )}
                      <button
                        className="docs-copy-link"
                        onClick={() => copyLink(item, group.id)}
                      >
                        Copy section link
                      </button>
                    </footer>
                  </div>
                </details>
              ))}
            </section>
          ))}
          <div className="docs-endnote">
            <span className="docs-kicker">
              A GUIDE THAT GROWS WITH THE PROJECT
            </span>
            <p>
              Use the workflow guides for step-by-step instructions.
            </p>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              Back to top ↑
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
