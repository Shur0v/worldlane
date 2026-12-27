'use client';

import { useState } from 'react';
import { AdminDialog } from '@/src/components/AdminWorkspaceUI';
import { InlineImage } from '@/src/components/ArticleImageEditor';
import { articleDestinationKey, VIDEO_FORMATS, type VideoFormat } from '@/src/data/imagePositions';
import { shareTargets, validVideoSource } from '@/src/data/articleSharing';
import type { AdminWorkspace, WorkspaceRecord } from '@/src/data/adminWorkspace';
import { createAdminArticle, saveAdminArticle, type AdminArticle, type AdminImage } from '@/src/utils/adminArticles';
import '@/src/styles/image-workflow.css';

export function AdminVideoDialog({ record, existing, workspace, onClose, onSaved }: {
  record?: WorkspaceRecord; existing?: AdminArticle; workspace: AdminWorkspace; onClose: () => void; onSaved: (article: AdminArticle) => void;
}) {
  const [base] = useState(() => existing || createAdminArticle());
  const [title, setTitle] = useState(existing?.title || record?.title || '');
  const [credit, setCredit] = useState(existing?.writer || record?.fields.author || '');
  const [description, setDescription] = useState(existing?.subtitle || record?.fields.excerpt || '');
  const [format, setFormat] = useState<VideoFormat>(existing?.video?.format || (record?.fields.videoFormat === 'story' ? 'story' : 'content'));
  const [position, setPosition] = useState(existing?.destination && existing.video ? articleDestinationKey(existing.destination) : '');
  const [src, setSrc] = useState(existing?.video?.src || record?.fields.videoUrl || '');
  const [inputMode, setInputMode] = useState<'upload' | 'link'>(() => src.startsWith('https:') ? 'link' : 'upload');
  const [poster, setPoster] = useState<AdminImage | null>(existing?.thumbnail || (record?.image ? { src: record.image, name: record.title } : null));
  const [privateVideo, setPrivateVideo] = useState(existing?.visibility === 'Private' || record?.fields.visibility === 'Private');
  const [busy, setBusy] = useState('');
  const [uploadingPoster, setUploadingPoster] = useState(false);
  const [error, setError] = useState('');
  const targets = shareTargets(workspace).filter(target => target.video === format);
  const selected = targets.find(target => articleDestinationKey(target.destination) === position);
  const target = selected?.destination;
  const role = VIDEO_FORMATS[format];
  const size = selected?.size || role.size;
  const locked = !!busy || uploadingPoster;

  const upload = (file?: File) => {
    if (!file || locked) return;
    if (!['video/mp4', 'video/webm'].includes(file.type) || file.size <= 0 || file.size > 50 * 1024 * 1024) {
      setError('Choose an MP4 or WebM file up to 50 MB.'); return;
    }
    setError('');
    setSrc(URL.createObjectURL(file));
  };

  const save = async (status: 'Draft' | 'Published') => {
    if (locked || !title.trim() || !poster || !target || !validVideoSource(src)) return;
    const category = workspace.records.find(row => row.kind === 'category' && row.title === selected.pageLabel);
    if (!category) { setError('The selected category is unavailable.'); return; }
    setBusy('Saving video…');
    setError('');
    try {
      const saved = await saveAdminArticle({
          ...base, id: record?.id || base.id, title, writer: credit.trim() || 'WORLDLANE Editorial', subtitle: description,
          categories: [category.title], categoryId: category.id, destination: target,
          subcategories: target.section.startsWith('topic:') ? [selected.sectionLabel] : [],
          cover: existing?.cover || poster, thumbnail: poster, video: { src, format }, status,
          sections: existing?.sections || [], visibility: privateVideo ? 'Private' : 'Public',
      });
      onSaved(saved);
    } catch (err) { setError(err instanceof Error ? err.message : 'The video could not be saved.'); }
    finally { setBusy(''); }
  };

  return <AdminDialog title={record ? 'Edit Video' : 'Upload Video'} onClose={onClose} closeDisabled={locked}>
    <div className="image-publishing-guide">
      <fieldset className="image-guide-fields" disabled={locked}>
        <label>Video title<input className="admin-input" value={title} maxLength={500} onChange={event => setTitle(event.target.value)} /></label>
        <label>Credit<input className="admin-input" value={credit} maxLength={500} onChange={event => setCredit(event.target.value)} /></label>
        <label>Short description<textarea className="admin-input" value={description} maxLength={1000} onChange={event => setDescription(event.target.value)} /></label>
        <fieldset className="image-size-options"><legend>Video format</legend><div className="image-size-choices">
          {Object.entries(VIDEO_FORMATS).map(([key, item]) => <label key={key}><input type="radio" name="video-format" checked={key === format}
            onChange={() => { setFormat(key as VideoFormat); setPosition(''); }} /> {item.label} · {key === 'story' ? 'Portrait 9:16' : 'Landscape 16:9'}</label>)}
        </div></fieldset>
        <label>Primary placement<select value={position} onChange={event => setPosition(event.target.value)}>
          <option value="">Choose a position</option>
          {targets.map(item => <option key={articleDestinationKey(item.destination)} value={articleDestinationKey(item.destination)}>{item.pageLabel} / {item.sectionLabel}</option>)}
        </select></label>
        <fieldset className="image-size-options"><legend>Video source</legend><div className="image-size-choices">
          <label><input type="radio" name="video-source" checked={inputMode === 'upload'} onChange={() => { setInputMode('upload'); setSrc(''); }} /> Upload MP4 or WebM</label>
          <label><input type="radio" name="video-source" checked={inputMode === 'link'} onChange={() => { setInputMode('link'); setSrc(''); }} /> Direct HTTPS link</label>
        </div></fieldset>
        {inputMode === 'upload' ? <label>Video file · up to 50 MB<input type="file" accept="video/mp4,video/webm" onChange={event => void upload(event.currentTarget.files?.[0])} /></label>
          : <label>Direct video URL<input className="admin-input" type="url" value={src} onChange={event => setSrc(event.target.value.trim())} placeholder="https://example.com/video.mp4" /></label>}
        {validVideoSource(src) && <video key={src} src={src} poster={poster?.src} controls preload="none" playsInline aria-label="Video preview" style={{ maxHeight: 300, maxWidth: '100%' }} />}
        <InlineImage image={poster} label="Video thumbnail" size={size} ratio={selected?.ratio || role.size}
          onChange={setPoster} onBusy={setUploadingPoster} showPreview />
        <label><span><input type="checkbox" checked={privateVideo} onChange={event => setPrivateVideo(event.target.checked)} /> Private video</span></label>
      </fieldset>
      {error && <p role="alert">{error}</p>}
      {busy && <p role="status">{busy}</p>}
      <footer className="image-guide-actions">
        <button type="button" className="admin-button" disabled={locked} onClick={onClose}>Cancel</button>
        <button type="button" className="admin-button" disabled={locked || !title.trim() || !poster || !target || !validVideoSource(src)} onClick={() => void save('Draft')}>Save Draft</button>
        <button type="button" className="admin-button admin-button-red" disabled={locked || !title.trim() || !poster || !target || !validVideoSource(src)} onClick={() => void save('Published')}>Publish Video</button>
      </footer>
    </div>
  </AdminDialog>;
}
