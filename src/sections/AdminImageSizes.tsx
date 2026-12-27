'use client';

import { useState } from 'react';
import type { AdminWorkspace } from '@/src/data/adminWorkspace';
import { categoryTopicNames } from '@/src/data/categoryTopics';
import { COMPANY_IMAGE_PAGES, imagePage, imageSections } from '@/src/data/imagePositions';
import '@/src/styles/image-workflow.css';

export function AdminImageSizes({ workspace }: { workspace: AdminWorkspace }) {
  const [page, setPage] = useState('');
  const pages = [
    ...workspace.records.filter(row => row.kind === 'category' && row.status === 'Active').map(row => ({
      path: imagePage(row.fields.slug), title: row.title, topics: categoryTopicNames(row.fields.slug, row.fields.subcategories),
    })),
    ...workspace.pages.filter(row => COMPANY_IMAGE_PAGES.includes(row.path)).map(row => ({ ...row, topics: [] })),
  ];
  const selected = pages.find(item => item.path === page);

  return <div className="studio-panel image-size-panel">
    <div className="image-size-page">
      <label>Website page
        <select value={page} onChange={event => setPage(event.target.value)}>
          <option value="">Choose a page</option>
          {pages.map(item => <option key={item.path} value={item.path}>{item.title}</option>)}
        </select>
      </label>
      {selected && <p className="image-size-caption">Export sizes follow the original page design. Choose a section and position in the publishing stepper to upload artwork.</p>}
      {selected && imageSections(selected.path, selected.topics).filter(section => section.positions.some(position => !position.legacy)).map(section => (
        <section className="image-size-section" key={section.id}>
          <h3>{section.label}</h3>
          {section.positions.filter(position => !position.legacy).map(position => <fieldset className="image-size-options" key={position.id}>
            <legend>{position.label}</legend>
            <p className="image-size-caption">Design size <strong>{position.size.join(' × ')} px</strong> · Locked</p>
          </fieldset>)}
        </section>
      ))}
    </div>
  </div>;
}
