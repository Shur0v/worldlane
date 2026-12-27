"use client";
import { useEffect, useId, useRef, type ReactNode, type RefObject } from "react";
export function AdminPageHeading({
  eyebrow = "WORLDLANE STUDIO",
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <div className="studio-page-heading">
      <div>
        <p className="studio-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {actions && <div className="studio-page-actions">{actions}</div>}
    </div>
  );
}
export function AdminPanel({
  title,
  description,
  children,
  actions,
  className = "",
}: {
  title: string;
  description?: string;
  children: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <section className={`studio-panel ${className}`}>
      <header>
        <div>
          <h2>{title}</h2>
          {description && <p>{description}</p>}
        </div>
        {actions}
      </header>
      {children}
    </section>
  );
}
export function AdminStatus({ status }: { status: string }) {
  return (
    <span
      className={`studio-status studio-status-${status.toLowerCase().replaceAll(" ", "-")}`}
    >
      {status}
    </span>
  );
}
export function AdminEmpty({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="studio-empty">
      <span aria-hidden="true">—</span>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}
export function AdminDialog({
  title,
  onClose,
  children,
  closeDisabled = false,
  initialFocus,
  className = '',
  dismissOnBackdrop = false,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  closeDisabled?: boolean;
  initialFocus?: RefObject<HTMLElement | null>;
  className?: string;
  dismissOnBackdrop?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    initialFocus?.current?.focus();
    return () => dialog?.close();
  }, [initialFocus]);
  return (
    <dialog
      ref={ref}
      className={`studio-dialog ${className}`}
      aria-labelledby={titleId}
      onClick={event => { if (dismissOnBackdrop && !closeDisabled && event.target === event.currentTarget) onClose(); }}
      onCancel={event => {
        if (closeDisabled) event.preventDefault();
        else onClose();
      }}
    >
      <header>
        <div>
          <p className="studio-eyebrow">WORLDLANE STUDIO</p>
          <h2 id={titleId}>{title}</h2>
        </div>
        <button type="button" onClick={onClose} disabled={closeDisabled} aria-label="Close details">
          ×
        </button>
      </header>
      {children}
    </dialog>
  );
}
export function AdminStat({
  label,
  value,
  caption,
}: {
  label: string;
  value: string | number;
  caption: string;
}) {
  return (
    <article className="studio-stat">
      <p>{label}</p>
      <strong>{value}</strong>
      <span>{caption}</span>
    </article>
  );
}
