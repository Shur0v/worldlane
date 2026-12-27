'use client';

import { useRef, useState, type ReactNode } from 'react';
import { ImagePlus } from 'lucide-react';
import { ArticleHelp } from '@/src/components/ArticleEditorHelp';
import { previewImages } from '@/src/utils/localMedia';
import type { AdminImage } from '@/src/utils/adminArticles';
import type { ImageSize } from '@/src/data/imagePositions';
import { ImageCard } from './ImageCard';

export function InlineImage({ image, cover = false, label, size, ratio = size, showPreview = false, children, onChange, onBusy }: {
  image: AdminImage | null; cover?: boolean; label?: string; onChange: (image: AdminImage | null) => void; onBusy: (busy: boolean) => void;
  size?: ImageSize; ratio?: ImageSize; showPreview?: boolean; children?: ReactNode;
}) {
  const picker = useRef<HTMLInputElement>(null);
  const pending = useRef(false);
  const retry = useRef<File | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const mismatch = ratio && image?.width && image.height && Math.abs(image.width * ratio[1] / (image.height * ratio[0]) - 1) > .005;
  const upload = async (file: File) => {
    if (pending.current) return;
    retry.current = undefined;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setMessage('Choose a JPG, PNG, or WebP image.'); return;
    }
    if (!file.size || file.size > 10 * 1024 * 1024) {
      setMessage('The image is empty or exceeds 10 MB. Choose another image.'); return;
    }
    pending.current = true;
    setLoading(true);
    onBusy(true);
    setMessage('');
    try {
      const [uploaded] = await previewImages([file]);
      onChange({ ...uploaded, alt: image?.alt });
    } catch (error) {
      retry.current = file;
      setMessage(error instanceof Error ? error.message : 'The selected image could not be opened.');
    } finally {
      pending.current = false;
      setLoading(false);
      onBusy(false);
    }
  };
  return <div className={`article-image-tools ${cover ? 'article-cover-tools' : ''} ${image ? 'has-image' : ''}`} aria-busy={loading}>
    {label && <strong className="article-slot-label">{label}</strong>}
    {size && <div className="image-upload-dimensions" lang="en">
      <strong>{size.join(' × ')} px</strong>
      <span>Recommended · {(ratio || size).join(':')}</span>
    </div>}
    {image && showPreview && <div className="image-upload-preview"><ImageCard src={image.src} alt={image.alt || image.name} frame={ratio} useFrame={false} /></div>}
    {image?.width && image.height && <small lang="en">Uploaded {image.width} × {image.height} px</small>}
    {!!mismatch && <small className="image-upload-warning" role="status" lang="en">This ratio differs. The preview shows how the frame crops from the top center.</small>}
    <input ref={picker} aria-label={label || "Cover image"} type="file" hidden accept="image/jpeg,image/png,image/webp" onChange={event => {
      const file = event.currentTarget.files?.[0];
      event.currentTarget.value = '';
      if (file) void upload(file);
    }} />
    <div className="article-image-actions">
      {!image && <ImagePlus size={25} aria-hidden="true" />}
      <ArticleHelp control={cover && !image ? 'cover' : image ? 'replace' : 'upload'}>
        <button type="button" className="admin-button" disabled={loading} onClick={() => picker.current?.click()}>
          {loading ? 'Uploading…' : image ? 'Replace Image' : cover ? 'Upload Cover' : 'Upload Image'}
        </button>
      </ArticleHelp>
      {image && <ArticleHelp control="removeImage"><button type="button" className="admin-button" disabled={loading} onClick={() => {
        retry.current = undefined; setMessage(''); onChange(null);
      }}>Remove Image</button></ArticleHelp>}
    </div>
    {!image && <small>JPG, PNG, WebP · Up to 10 MB</small>}
    {image && <ArticleHelp control="imageAlt" className="article-help-field">
      <input aria-label="ছবির বর্ণনা" placeholder="Describe this image (optional)" maxLength={500} disabled={loading}
        value={image.alt || ''} onChange={event => onChange({ ...image, alt: event.currentTarget.value })} />
    </ArticleHelp>}
    {children}
    {message && <div className="article-upload-error"><p role="alert">{message}</p>
      <ArticleHelp control="retry"><button className="admin-button" type="button" disabled={loading} onClick={() => {
        if (retry.current) void upload(retry.current);
        else picker.current?.click();
      }}>Retry</button></ArticleHelp>
    </div>}
  </div>;
}
