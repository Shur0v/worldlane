'use client';

import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { AdminDialog } from './AdminWorkspaceUI';
import { ArticleHelp } from './ArticleEditorHelp';
import { formatEditorialDate, isCalendarDate } from '@/src/utils/date';

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const arrowOffsets: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
const months = Array.from({ length: 12 }, (_, month) =>
  new Intl.DateTimeFormat('en', { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2020, month, 1))));
const pad = (number: number) => String(number).padStart(2, '0');
const firstYear = 2025;
const firstMonth = `${firstYear}-01`;
const lastYear = 9999;

function DateDialog({ value, automaticDate, onChange, close }: {
  value?: string;
  automaticDate: string;
  onChange: (date: string) => void;
  close: () => void;
}) {
  const saved = isCalendarDate(value) ? value : '';
  const startMonth = (saved || automaticDate).slice(0, 7);
  const [month, setMonth] = useState(startMonth >= firstMonth ? startMonth : firstMonth);
  const [selected, setSelected] = useState(saved >= `${firstMonth}-01` ? saved : '');
  const monthControl = useRef<HTMLSelectElement>(null);
  const monthStart = new Date(`${month}-01T00:00:00Z`);
  const year = monthStart.getUTCFullYear();
  const monthIndex = monthStart.getUTCMonth();
  const daysInMonth = (year: number) => new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const yearsThrough = Math.min(lastYear, Math.max(new Date().getFullYear(), year) + 10);
  const firstDay = monthStart.getUTCDay();
  const selectedInMonth = selected.startsWith(month);
  const tabDate = selectedInMonth ? selected : automaticDate.startsWith(month) ? automaticDate : `${month}-01`;
  const selectMonth = (offset: number) => {
    const next = new Date(monthStart);
    next.setUTCMonth(monthIndex + offset);
    if (next.getUTCFullYear() < firstYear || next.getUTCFullYear() > lastYear) return;
    setMonth(next.toISOString().slice(0, 7));
  };
  const selectYear = (year: number) => {
    const nextMonth = `${year}-${pad(monthIndex + 1)}`;
    setMonth(nextMonth);
    if (selectedInMonth) {
      const day = Math.min(Number(selected.slice(-2)), daysInMonth(year));
      setSelected(`${nextMonth}-${pad(day)}`);
    }
  };
  const apply = (date: string) => {
    onChange(date);
    close();
  };

  return (
    <AdminDialog title="Select article date" onClose={close} initialFocus={monthControl}>
      <div className="article-date-calendar" lang="en">
        <p>Choose the date readers will see. Use the automatic date to show the day the article goes live.</p>
        <div className="article-date-month">
          <button type="button" aria-label="Previous month" onClick={() => selectMonth(-1)} disabled={month === firstMonth}><ChevronLeft size={18} /></button>
          <select aria-label="Month" ref={monthControl} value={monthIndex} onChange={event => selectMonth(Number(event.target.value) - monthIndex)}>
            {months.map((name, index) => <option key={name} value={index}>{name}</option>)}
          </select>
          <select aria-label="Year" value={year} onChange={event => selectYear(Number(event.currentTarget.value))}>
            {Array.from({ length: yearsThrough - firstYear + 1 }, (_, index) => {
              const option = firstYear + index;
              return <option key={option} value={option}>{option}</option>;
            })}
          </select>
          <button type="button" aria-label="Next month" onClick={() => selectMonth(1)} disabled={month === `${lastYear}-12`}><ChevronRight size={18} /></button>
        </div>
        <div className="article-date-grid" role="group" aria-label={`${months[monthIndex]} ${year}`} onKeyDown={event => {
          const offset = arrowOffsets[event.key];
          const day = Number((event.target as HTMLElement).dataset.day);
          if (!offset || !day) return;
          event.preventDefault();
          event.currentTarget.querySelector<HTMLButtonElement>(`[data-day="${day + offset}"]`)?.focus();
        }}>
          {weekdays.map(day => <span key={day} aria-hidden="true">{day}</span>)}
          {Array.from({ length: firstDay }, (_, index) => <span key={`gap-${index}`} aria-hidden="true" />)}
          {Array.from({ length: daysInMonth(year) }, (_, index) => {
            const day = index + 1;
            const date = `${month}-${pad(day)}`;
            return <button key={date} type="button" data-day={day} aria-label={formatEditorialDate(date)}
              aria-pressed={selected === date} tabIndex={tabDate === date ? 0 : -1} onClick={() => setSelected(date)}>{day}</button>;
          })}
        </div>
        <footer className="article-date-actions">
          <button className="admin-button" type="button" onClick={() => apply('')}>Use automatic date</button>
          <button className="admin-button" type="button" onClick={close}>Cancel</button>
          <button className="admin-button admin-button-red" type="button" disabled={!selectedInMonth} onClick={() => apply(selected)}>Apply date</button>
        </footer>
      </div>
    </AdminDialog>
  );
}

export function ArticleDatePicker({ value, automaticDate, onChange }: {
  value?: string;
  automaticDate: string;
  onChange: (date: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const formatted = value ? formatEditorialDate(value) : '';
  const close = () => {
    setOpen(false);
    requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
  };
  return (
    <div className="article-date-field" lang="en">
      <ArticleHelp control="editorialDate">
        <button ref={trigger} type="button" className="article-date-trigger" aria-label={formatted ? `Change article date, ${formatted}` : 'Select article date'}
          aria-haspopup="dialog" onClick={() => setOpen(true)}>
          <CalendarDays size={17} aria-hidden="true" />
          {formatted || 'Select date'}
        </button>
      </ArticleHelp>
      {open && createPortal(
        <DateDialog value={value} automaticDate={automaticDate} onChange={onChange} close={close} />,
        document.body,
      )}
    </div>
  );
}
