'use client';

import { useRef, useState } from 'react';
import { AdminDialog } from '@/src/components/AdminWorkspaceUI';
import { InlineImage } from '@/src/components/ArticleImageEditor';
import { builtInCategoryTopics, categoryTopicNames } from '@/src/data/categoryTopics';
import type { AdminWorkspace } from '@/src/data/adminWorkspace';
import {
  destinationSections, imagePage, topicImageSection,
} from '@/src/data/imagePositions';
import type { AdminArticle } from '@/src/utils/adminArticles';
import '@/src/styles/image-workflow.css';

const steps = ['Page & topic', 'Section & position', 'Page thumbnail'];

export function ArticlePublishingGuide({ article, workspace, onComplete, onClose, onIssue, onWebsiteView }: {
  article: AdminArticle; workspace: AdminWorkspace;
  onComplete: (details: Pick<AdminArticle, 'categoryId' | 'categories' | 'subcategories' | 'destination' | 'thumbnail'>) => void;
  onClose: () => void; onIssue: () => void;
  onWebsiteView?: () => void;
}) {
  const [step, setStep] = useState(0);
  const [categoryId, setCategoryId] = useState(article.categoryId || '');
  const [topic, setTopic] = useState(article.subcategories[0] || '');
  const [sectionId, setSectionId] = useState(article.destination?.section || '');
  const [positionId, setPositionId] = useState(article.destination?.position || '');
  const [thumbnail, setThumbnail] = useState(article.thumbnail || null);
  const [busy, setBusy] = useState(false);
  const pageControl = useRef<HTMLSelectElement>(null);
  const previous = article.destination;
  const categories = workspace.records.filter(row => row.kind === 'category')
    .map(row => ({ row, sections: destinationSections(row, workspace.pages, workspace.placements)
      .map(section => ({ ...section, positions: section.positions.filter(position => !position.video && (!position.legacy
        || previous?.page === imagePage(row.fields.slug) && previous.section === section.id && previous.position === position.id)) }))
      .filter(section => section.positions.length) }))
    .filter(item => item.sections.length > 0);
  const selected = categories.find(item => item.row.id === categoryId);
  const category = selected?.row;
  const page = category ? imagePage(category.fields.slug) : '';
  const topics = category ? categoryTopicNames(category.fields.slug, category.fields.subcategories) : [];
  const sections = selected?.sections.filter(section => !section.id.startsWith('topic:') || (topic && section.id === topicImageSection(topic))) || [];
  const section = sections.find(item => item.id === sectionId);
  const position = section?.positions.length === 1 ? section.positions[0] : section?.positions.find(item => item.id === positionId);
  const next = () => {
    if (step === 1 && section?.kind === 'issue') { onIssue(); return; }
    if (step < 2) { setStep(step + 1); return; }
    if (!category || !section || !position || !thumbnail) return;
    onComplete({
      categoryId: category.id, categories: [category.title], subcategories: topic ? [topic] : [],
      destination: { page, section: section.id, position: position.id }, thumbnail,
    });
  };

  return <AdminDialog title="Set up publishing" onClose={onClose} closeDisabled={busy} initialFocus={pageControl}>
    <div className="image-publishing-guide" lang="en">
      <ol className="image-guide-steps">{steps.map((label, index) => <li key={label} aria-current={index === step ? 'step' : undefined}>{index + 1}. {label}</li>)}</ol>
      {step === 0 && onWebsiteView && <div className="website-upload-entry"><p>Or choose a position directly on the live website.</p><button type="button" className="admin-button admin-button-black" onClick={onWebsiteView}>Upload in Website View</button></div>}
      {step === 0 && <div className="image-guide-fields">
        <label>Editorial page<select ref={pageControl} value={categoryId} onChange={event => {
          setCategoryId(event.target.value); setTopic(''); setSectionId(''); setPositionId('');
        }}><option value="">Choose a page</option>{categories.map(({ row }) => <option value={row.id} key={row.id}>{row.title}</option>)}</select></label>
        {topics.length > 0 && <label>Subcategory <span>(optional)</span><select value={topic} onChange={event => {
          const nextTopic = event.target.value;
          setTopic(nextTopic);
          const designSection = category && builtInCategoryTopics(category.fields.slug).find(([label]) => label === nextTopic)?.[1];
          const available = selected?.sections || [];
          const destination = available.find(item => item.id === designSection || page === '/' && item.label === nextTopic)
            || available.find(item => item.id === topicImageSection(nextTopic));
          setSectionId(destination?.id || '');
          setPositionId('');
        }}><option value="">No subcategory</option>{topics.map(name => <option key={name}>{name}</option>)}</select></label>}
      </div>}
      {step === 1 && <div className="image-guide-fields">
        <label>Section<select value={sectionId} onChange={event => { setSectionId(event.target.value); setPositionId(''); }}>
          <option value="">Choose a section</option>{sections.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select></label>
        {section && <div className="image-guide-diagram" aria-label={`${section.label} layout preview`}>
          {section.positions.map(role => {
            const active = role.id === position?.id;
            const preview = <><span className="image-size-shape" style={{ aspectRatio: role.size.join(' / ') }} />
              <span>{role.label}<small className="block">{role.size.join(' × ')} px</small></span></>;
            return section.positions.length > 1
              ? <button type="button" key={role.id} aria-pressed={active} onClick={() => setPositionId(role.id)}>{preview}</button>
              : <div key={role.id}>{preview}</div>;
          })}
        </div>}
        {section?.kind === 'issue' && <p>The archive uses the issue cover, number, and season. Continue to the Magazine issue form.</p>}
      </div>}
      {step === 2 && section && position && <div className="image-guide-fields">
        <p><strong>Page thumbnail</strong> appears in {category?.title} / {section.label} / {position.label}. The article’s cover and body images have separate frames.</p>
        <InlineImage label="Page thumbnail" size={position.size} ratio={position.size}
          image={thumbnail} onChange={setThumbnail} onBusy={setBusy} showPreview />
      </div>}
      <footer className="image-guide-actions">
        <button className="admin-button" type="button" disabled={busy} onClick={step > 0 ? () => setStep(step - 1) : onClose}>{step > 0 ? 'Back' : 'Cancel'}</button>
        <button className="admin-button admin-button-red" type="button"
          disabled={busy || (step === 0 ? !category : step === 1 ? !section || !position : !thumbnail)} onClick={next}>
          {step === 2 ? 'Continue to writing' : section?.kind === 'issue' && step === 1 ? 'Open issue form' : 'Continue'}
        </button>
      </footer>
    </div>
  </AdminDialog>;
}
