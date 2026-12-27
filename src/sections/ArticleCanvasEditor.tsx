'use client';

import { useRef, useState, type DragEvent } from 'react';
import { ArrowDown, ArrowUp, GripVertical, X } from 'lucide-react';
import { ArticleHelp } from '@/src/components/ArticleEditorHelp';
import { InlineImage } from '@/src/components/ArticleImageEditor';
import { ArticleBodyRow, ArticleImageFrame, articleBodyClass } from './ArticleDetailBody';
import type { ImageSize } from '@/src/data/imagePositions';
import {
  ARTICLE_MAX_SECTIONS, articlePartCount, paragraphsOf, sectionImages,
  type ArticleSection, type ImageAlignment, type ImageSection, type TextSection,
} from '@/src/utils/adminArticles';

type Dragged = { type: 'row' | 'image'; id: string };
type RowChange = (rows: ArticleSection[]) => ArticleSection[];
type TextKind = TextSection['kind'];
type InsertKind = TextKind | 'image' | 'gallery' | 'split';
const insertOptions = [
  ['paragraph', 'Add Paragraph', 'addParagraph'], ['heading', 'Add Heading', 'addHeading'],
  ['image', 'Add Image', 'addImage'], ['gallery', 'Add Image Pair', 'addGallery'], ['split', 'Add Text + Image', 'addSplit'],
] as const;
const placementHelp = { left: 'placeLeft', right: 'placeRight', full: 'placeFull' } as const;

const newText = (kind: TextKind, text = ''): TextSection => ({ id: crypto.randomUUID(), kind, text });
const newImage = (): ImageSection => ({ id: crypto.randomUUID(), kind: 'image', image: null });
function newRow(kind: InsertKind): ArticleSection {
  if (kind === 'image') return newImage();
  if (kind === 'gallery') return { id: crypto.randomUUID(), kind, images: [newImage(), newImage()] };
  if (kind === 'split') return { id: crypto.randomUUID(), kind, side: 'right', photo: newImage(), text: [newText('heading'), newText('paragraph')] };
  return newText(kind);
}

function withSlot(row: ArticleSection, id: string, change: (slot: ImageSection) => ImageSection): ArticleSection {
  const apply = (slot: ImageSection) => slot.id === id ? change(slot) : slot;
  if (row.kind === 'image') return apply(row);
  if (row.kind === 'gallery') return { ...row, images: [apply(row.images[0]), apply(row.images[1])] };
  if (row.kind === 'split') return { ...row, photo: apply(row.photo) };
  return row;
}

function insertBefore<T extends { id: string }>(items: T[], before: string | undefined, item: T) {
  const index = before ? items.findIndex(entry => entry.id === before) : items.length;
  return index < 0 ? items : [...items.slice(0, index), item, ...items.slice(index)];
}

function moveOne<T>(items: T[], index: number, offset: number) {
  const other = index + offset;
  if (other < 0 || other >= items.length) return items;
  const next = [...items];
  [next[index], next[other]] = [next[other], next[index]];
  return next;
}

export function ArticleCanvasEditor({ rows, wide, change, busy, locked, focus }: {
  rows: ArticleSection[]; wide: boolean; change: (update: RowChange) => void; busy: (id: string, value: boolean) => void;
  locked: boolean; focus: (id: string) => void;
}) {
  const [drag, setDrag] = useState<Dragged>();
  const dragRef = useRef<Dragged | undefined>(undefined);
  const clearDrag = () => {
    dragRef.current = undefined;
    setDrag(undefined);
  };
  const room = ARTICLE_MAX_SECTIONS - articlePartCount(rows);
  const setSlot = (id: string, update: (slot: ImageSection) => ImageSection) => change(current => current.map(row => withSlot(row, id, update)));
  const setText = (rowId: string, update: (parts: TextSection[]) => TextSection[]) => change(current => current.flatMap(row => {
    if (row.id !== rowId) return [row];
    if (row.kind === 'heading' || row.kind === 'paragraph') return update([row]);
    if (row.kind === 'intro' || row.kind === 'text' || row.kind === 'split') return [{ ...row, text: update(row.text) }];
    return [row];
  }));
  const startDrag = (event: DragEvent, item: Dragged) => {
    if (locked) { event.preventDefault(); return; }
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', item.id);
    dragRef.current = item;
    setDrag(item);
  };
  const accept = (event: DragEvent, allowed = true) => {
    if (!dragRef.current || locked || !allowed) return false;
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = 'move';
    return true;
  };
  const dropBetween = (event: DragEvent, before?: string) => {
    const item = dragRef.current;
    if (!item || !accept(event) || item.id === before) return;
    change(current => {
      const row = current.find(row => row.id === item.id);
      if (row) return insertBefore(current.filter(item => item.id !== row.id), before, row);
      const photo = current.flatMap(sectionImages).find(slot => slot.id === item.id);
      if (!photo?.image || articlePartCount(current) >= ARTICLE_MAX_SECTIONS) return current;
      const emptied = current.map(item => withSlot(item, photo.id, slot => ({ ...slot, image: null })));
      return insertBefore(emptied, before, { ...photo, id: crypto.randomUUID(), alignment: 'full' });
    });
    clearDrag();
  };
  const swap = (firstId: string, secondId: string) => change(current => {
    const slots = current.flatMap(sectionImages);
    const first = slots.find(slot => slot.id === firstId), second = slots.find(slot => slot.id === secondId);
    if (!first || !second) return current;
    return current.map(row => withSlot(withSlot(row, firstId, slot => ({ ...slot, image: second.image })), secondId, slot => ({ ...slot, image: first.image })));
  });
  const draggingImage = (id: string, sameSlot: boolean) =>
    dragRef.current?.type === 'image' && (dragRef.current.id === id) === sameSlot;
  const setSide = (id: string, side: 'left' | 'right') => change(current => current.map(row =>
    row.id === id && row.kind === 'split' ? { ...row, side } : row));
  const overSplitCopy = (event: DragEvent, row: ArticleSection) => row.kind === 'split' && draggingImage(row.photo.id, true)
    && event.target instanceof Element && !!event.target.closest('.article-authored-split > .article-text-block');
  const dropImage = (event: DragEvent, id: string) => {
    const item = dragRef.current;
    if (item?.type !== 'image' || item.id === id || !accept(event)) return;
    swap(item.id, id);
    clearDrag();
  };
  const insertion = (before?: string) => <div className="article-insertion-point" data-drop-before={before || 'end'}
    data-drag-ready={!!drag || undefined} onDragOver={event => accept(event)} onDrop={event => dropBetween(event, before)}>
    <details className="article-add-menu">
      <summary><ArticleHelp control="insertContent"><span lang="en">+ Add Content</span></ArticleHelp></summary>
      <div className="article-insert-actions">
        {insertOptions.map(([kind, label, help]) => <ArticleHelp control={help} key={kind}><button type="button" lang="en"
          disabled={room < (kind === 'split' ? 4 : kind === 'gallery' ? 3 : 1)} onClick={event => {
            event.currentTarget.closest('details')?.removeAttribute('open');
            const row = newRow(kind);
            change(current => insertBefore(current, before, row));
            requestAnimationFrame(() => focus(row.id));
          }}>{label}</button></ArticleHelp>)}
      </div>
    </details>
    {drag && <span lang="en">Drop here</span>}
  </div>;

  const textFields = (parts: TextSection[], row: ArticleSection) => {
    const grouped = row.kind !== 'heading' && row.kind !== 'paragraph';
    const addText = (kind: TextKind, before?: string) => {
      const part = newText(kind);
      setText(row.id, current => insertBefore(current, before, part));
      requestAnimationFrame(() => focus(part.id));
    };
    const addHere = (before?: string) => <div className="article-insert-actions article-text-insert" lang="en">
      <ArticleHelp control="addParagraph"><button type="button" disabled={room < 1} onClick={() => addText('paragraph', before)}>Add Paragraph</button></ArticleHelp>
      <ArticleHelp control="addHeading"><button type="button" disabled={room < 1} onClick={() => addText('heading', before)}>Add Heading</button></ArticleHelp>
    </div>;
    return <>
      {grouped && addHere(parts[0]?.id)}
      {parts.map((part, index) => <div key={part.id} data-studio-field={part.id}>
        <ArticleHelp control={part.kind} className={`article-help-field article-part-${part.kind}`}>
          <textarea rows={1} maxLength={part.kind === 'heading' ? 500 : 500000}
            aria-label={part.kind === 'heading' ? 'Section heading' : 'Article paragraph'}
            placeholder={part.kind === 'heading' ? 'Write a section heading' : part.id === 'first-paragraph' ? 'Start your story here' : 'Write a paragraph here'}
            value={part.text} onChange={event => {
              const text = event.currentTarget.value;
              setText(row.id, current => current.map(item => item.id === part.id ? { ...item, text } : item));
            }} onPaste={event => {
              if (part.kind !== 'paragraph') return;
              const input = event.currentTarget;
              const text = input.value.slice(0, input.selectionStart) + event.clipboardData.getData('text/plain') + input.value.slice(input.selectionEnd);
              const paragraphs = paragraphsOf(text);
              if (text.length > input.maxLength) { event.preventDefault(); return; }
              if (paragraphs.length < 2 || paragraphs.length - 1 > room) return;
              event.preventDefault();
              const next = [{ ...part, text: paragraphs[0] }, ...paragraphs.slice(1).map(value => newText('paragraph', value))];
              setText(row.id, current => current.flatMap(item => item.id === part.id ? next : [item]));
            }} />
        </ArticleHelp>
        {grouped && <div className="article-move-actions article-text-actions" lang="en">
          <ArticleHelp control="textUp"><button type="button" aria-label="Move text up" disabled={index === 0} onClick={() => setText(row.id, current => moveOne(current, index, -1))}><ArrowUp size={14} /></button></ArticleHelp>
          <ArticleHelp control="textDown"><button type="button" aria-label="Move text down" disabled={index === parts.length - 1} onClick={() => setText(row.id, current => moveOne(current, index, 1))}><ArrowDown size={14} /></button></ArticleHelp>
          <ArticleHelp control="removeText"><button type="button" onClick={() => setText(row.id, current => current.filter(item => item.id !== part.id))}>Remove Text</button></ArticleHelp>
          {addHere(parts[index + 1]?.id)}
        </div>}
      </div>)}
    </>;
  };

  const imageField = (slot: ImageSection, label: string, size: ImageSize, row: ArticleSection) => {
    const placements: ImageAlignment[] = row.kind === 'split' ? ['left', 'right'] : ['left', 'full', 'right'];
    const placement = row.kind === 'split' ? row.side : slot.alignment || 'full';
    const place = (next: ImageAlignment) => {
      if (row.kind === 'split' && next !== 'full') setSide(row.id, next);
      else setSlot(slot.id, item => ({ ...item, alignment: next }));
    };
    return <div className={`article-edit-slot article-edit-slot--${placement}`} data-image-slot={slot.id}
      data-drag-ready={drag?.type === 'image' && drag.id !== slot.id || undefined}
      onDragStart={event => {
        if (slot.image && event.target instanceof HTMLImageElement) startDrag(event, { type: 'image', id: slot.id });
      }}
      onDragEnd={clearDrag}
      onDragOver={event => accept(event, draggingImage(slot.id, false))} onDrop={event => dropImage(event, slot.id)}>
      <ArticleImageFrame slot={slot} size={size}>
        <InlineImage label={label} size={size} image={slot.image} onChange={image => setSlot(slot.id, item => ({ ...item, image }))} onBusy={value => busy(slot.id, value)} />
      </ArticleImageFrame>
      <div className="article-move-actions article-photo-actions" lang="en">
        {slot.image && <ArticleHelp control="placeImage"><span className="article-drag-handle" draggable={!locked} onDragStart={event => startDrag(event, { type: 'image', id: slot.id })}
        ><GripVertical size={14} /> Drag Image</span></ArticleHelp>}
        {row.kind !== 'gallery' && placements.map(next => <ArticleHelp control={placementHelp[next]} key={next}><button type="button" disabled={locked} aria-pressed={next === placement}
          onClick={() => place(next)} onDragOver={event => accept(event, draggingImage(slot.id, true))}
          onDrop={event => { if (draggingImage(slot.id, true) && accept(event)) { place(next); clearDrag(); } }}>
          {next === 'left' ? 'Left' : next === 'right' ? 'Right' : 'Full Width'}
        </button></ArticleHelp>)}
      </div>
    </div>;
  };

  return <div className={articleBodyClass(rows)} data-studio-field="body" tabIndex={-1}>
    {insertion(rows[0]?.id)}
    {rows.map((row, index) => <div key={row.id} data-row-id={row.id} data-studio-field={row.id} data-part-kind={row.kind} className="article-editor-part"
      data-drag-across={row.kind === 'split' && drag?.id === row.photo.id || undefined}
      onDragOver={event => accept(event, overSplitCopy(event, row))}
      onDrop={event => {
        if (row.kind !== 'split' || !overSplitCopy(event, row) || !accept(event)) return;
        setSide(row.id, row.side === 'left' ? 'right' : 'left');
        clearDrag();
      }}>
      <ArticleBodyRow row={row} wide={wide} preview renderText={textFields} renderImage={(slot, label, size) => imageField(slot, label, size, row)} />
      <div className="article-move-actions article-row-actions" lang="en">
        <ArticleHelp control="dragSection"><span className="article-drag-handle" draggable={!locked} onDragStart={event => startDrag(event, { type: 'row', id: row.id })}
          onDragEnd={clearDrag}><GripVertical size={14} /> Drag Section</span></ArticleHelp>
        <ArticleHelp control="up"><button type="button" disabled={locked || index === 0} onClick={() => change(current => moveOne(current, index, -1))}><ArrowUp size={14} />Move Up</button></ArticleHelp>
        <ArticleHelp control="down"><button type="button" disabled={locked || index === rows.length - 1} onClick={() => change(current => moveOne(current, index, 1))}><ArrowDown size={14} />Move Down</button></ArticleHelp>
        {row.kind === 'gallery' && <ArticleHelp control="swapImages"><button type="button" disabled={locked} onClick={() => swap(row.images[0].id, row.images[1].id)}>Swap Images</button></ArticleHelp>}
        <ArticleHelp control="remove"><button type="button" disabled={locked} onClick={() => change(current => current.filter(item => item.id !== row.id))}><X size={14} />Remove Section</button></ArticleHelp>
      </div>
      {insertion(rows[index + 1]?.id)}
    </div>)}
  </div>;
}
