'use client';

import { useEffect, useId, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { X } from 'lucide-react';
import { ArticleStory } from './ArticleDetailPage';
import { ArticleCanvasEditor } from './ArticleCanvasEditor';
import { ArticlePublishingGuide } from './ArticlePublishingGuide';
import { InlineImage } from '@/src/components/ArticleImageEditor';
import { relatedSidebarStories } from './ArticleDetailSidebar';
import { ArticleHelp, ArticleHelpProvider } from '@/src/components/ArticleEditorHelp';
import { CategoryDesignPreview } from '@/src/components/CategoryDesignPreview';
import { WebsiteUploadPreview } from '@/src/components/WebsiteUploadPreview';
import { writingGuidance, type WebsiteSlot } from '@/src/utils/websiteUpload';
import { ArticleDatePicker } from '@/src/components/ArticleDatePicker';
import { SiteProvider, useSite } from '@/src/components/SiteProvider';
import { builtInCategoryTopics, categoryTopicNames, categoryTopicSlug } from '@/src/data/categoryTopics';
import { articleSample } from '@/src/data/articleSample';
import { topStories, type HomeArticle } from '@/src/data/home';
import type { AdminWorkspace, WorkspaceRecord } from '@/src/data/adminWorkspace';
import { ARTICLE_COVERS, imageSections, imagePage, topicImageSection } from '@/src/data/imagePositions';
import { loadWorkspace } from '@/src/utils/adminWorkspaceStorage';
import { advertisementsEnabled } from '@/src/utils/advertising';
import { editorialDay } from '@/src/utils/date';
import {
  ADMIN_FEATURES, ARTICLE_MAX_SECTIONS, ARTICLE_MIN_WORDS, articlePartCount, articleReadTime, articleSections, articleWordCount,
  createArticleTemplate, missingPublicationFields, normalizedCategory, publicationFields, saveAdminArticle,
  sectionText, type AdminArticle, type ArticleSection,
} from '@/src/utils/adminArticles';
import type { ArticleLayout } from '@/src/utils/articleNavigation';
import '@/src/styles/article-studio.css';
import '@/src/styles/website-upload.css';

const layouts = [
  { id: 1, name: 'Standard', description: 'Cover below the headline, followed by the article.', help: 'layout1' },
  { id: 2, name: 'Side-by-Side', description: 'Cover and headline side by side on desktop.', help: 'layout2' },
  { id: 3, name: 'Full Cover', description: 'Headline and writer over a large cover image.', help: 'layout3' },
] as const;
const featureHelp = ['featureHome', 'featureCategory', 'featurePick', 'featureTrending', 'featureStories'] as const;
const numbers = new Intl.NumberFormat('en-US');

function readingArticle(article: AdminArticle, words: number, automaticDate: string, category?: WorkspaceRecord): HomeArticle {
  return {
    id: article.id, slug: article.publicPath?.split('/').filter(Boolean).at(-1) || article.id, title: article.title, excerpt: article.subtitle,
    byline: article.writer, authorId: 'icona-editorial',
    category: (category && categoryTopicSlug(category.fields.slug) === 'icona-people' ? 'people' : category?.fields.slug || 'culture') as HomeArticle['category'],
    categoryLabel: article.categories[0] || '', publishedAt: article.publishDate,
    editorialDate: article.editorialDate || automaticDate,
    readTime: articleReadTime(words), heroImage: article.cover?.src || '', coverAlt: article.cover?.alt,
    tags: article.subcategories, managed: true, readingLayout: article.readingLayout || 1,
    readingSections: articleSections(article),
  };
}

function ReadingPreview({ article, layout, sample, missing, close, fullWidth, phone }: {
  article: HomeArticle; layout: ArticleLayout; sample: boolean; missing: boolean; close: () => void; fullWidth: boolean;
  phone?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const site = useSite();
  const [device, setDevice] = useState<'desktop' | 'mobile'>(() => phone || window.innerWidth < 768 ? 'mobile' : 'desktop');
  useEffect(() => {
    const current = dialog.current;
    const opener = document.activeElement;
    const overflow = document.body.style.overflow;
    current?.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      current?.close();
      document.body.style.overflow = overflow;
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);
  const content = <ArticleStory article={article} layout={layout} fullWidth={fullWidth} preview />;
  const sampleSite = sample && site && {
    ...site, articles: topStories, managedIds: [], suppressed: [], campaigns: [],
    settings: { adsEnabled: String(advertisementsEnabled(site.settings)) },
  };
  return <dialog ref={dialog} className="article-studio-preview" aria-labelledby={titleId} onClose={close} lang="en">
    <header className="article-preview-toolbar">
      <div><p className="article-studio-eyebrow">WORLDLANE / READING ROOM</p><h2 id={titleId}>{sample ? 'Sample · ' + layouts[layout - 1].name : 'Article Preview'}</h2></div>
      <ArticleHelp control="closePreview"><button type="button" autoFocus onClick={close} aria-label="Close Preview"><X size={22} /></button></ArticleHelp>
    </header>
    <div className="article-preview-devices" aria-label="Preview device">
      <ArticleHelp control="desktop"><button className="admin-button" type="button" aria-pressed={device === 'desktop'} onClick={() => setDevice('desktop')}>Desktop</button></ArticleHelp>
      <ArticleHelp control="mobile"><button className="admin-button" type="button" aria-pressed={device === 'mobile'} onClick={() => setDevice('mobile')}>Mobile</button></ArticleHelp>
    </div>
    {missing && !sample && <p className="article-preview-note">Some required fields are missing. The preview shows the content you’ve entered so far.</p>}
    <div className="article-preview-scroll" key={device} role="region" tabIndex={0} aria-label="Article preview">
      <div className={`article-preview-width article-preview-width--${device}`}>
        {sampleSite ? <SiteProvider initial={sampleSite}>{content}</SiteProvider> : content}
      </div>
    </div>
  </dialog>;
}

function Studio({ article, setArticle, onSaved, onIssue }: {
  article: AdminArticle;
  setArticle: Dispatch<SetStateAction<AdminArticle>>;
  onSaved: (article: AdminArticle) => void;
  onIssue: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const mounted = useRef(false);
  const site = useSite();
  const [workspace, setWorkspace] = useState<AdminWorkspace>();
  const [guide, setGuide] = useState(() => !article.updatedAt && !article.title && !article.destination);
  const categories = workspace?.records.filter(row => row.kind === 'category' && row.status === 'Active') || [];
  const timezone = workspace?.settings.timezone || 'Asia/Dhaka';
  const [categoryError, setCategoryError] = useState('');
  const [preview, setPreview] = useState<{ layout: ArticleLayout; sample: boolean; phone?: boolean }>();
  const [designPreview, setDesignPreview] = useState<string>();
  const [websiteOpen, setWebsiteOpen] = useState(false);
  const [canvasVersion, setCanvasVersion] = useState(0);
  const [guides, setGuides] = useState(true);
  const closeWebsite = () => {
    setWebsiteOpen(false);
    // Recreate the contained reading surface after the native modal releases
    // its inert background. All writing and uploads remain in article state.
    requestAnimationFrame(() => setCanvasVersion(current => current + 1));
  };
  useEffect(() => {
    const toggle = (event: KeyboardEvent) => {
      if (event.key !== '\\' || event.ctrlKey || event.altKey || event.metaKey || (event.target as Element)?.closest('input,textarea,select,[contenteditable=true]')) return;
      event.preventDefault(); setGuides(current => !current);
    };
    window.addEventListener('keydown', toggle);
    return () => window.removeEventListener('keydown', toggle);
  }, []);
  const [notice, setNotice] = useState<{ message: string; error?: boolean }>();
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<string[]>([]);
  const saveLock = useRef(false);
  const sections = articleSections(article);
  const words = articleWordCount(sections);
  const layout = article.readingLayout || 1;
  const category = categories.find(row => article.categoryId ? row.id === article.categoryId : row.title === normalizedCategory(article.categories[0]));
  const subcategories = category ? categoryTopicNames(category.fields.slug, category.fields.subcategories) : [];
  const destination = article.destination;
  const publishingSection = destination && imageSections(destination.page, subcategories).find(section => section.id === destination.section);
  const publishingPosition = publishingSection && destination && publishingSection.positions.find(position => position.id === destination.position);
  const thumbnailSize = publishingPosition?.size;
  const missing = missingPublicationFields(article, !!category, words);
  const categoryId = useId();
  const subcategoryId = useId();
  const dateId = useId();
  const visibilityId = useId();
  useEffect(() => {
    mounted.current = true;
    loadWorkspace().then(workspace => {
      if (!mounted.current) return;
      setWorkspace(workspace);
    }).catch(() => { if (mounted.current) setCategoryError('ক্যাটাগরি লোড হয়নি। আবার খুলে চেষ্টা করুন।'); });
    return () => { mounted.current = false; };
  }, []);

  const update = (fields: Partial<AdminArticle>) => {
    if (mounted.current) setArticle(current => current.id === article.id ? { ...current, ...fields } : current);
  };
  const updateSections = (change: (sections: ArticleSection[]) => ArticleSection[]) => {
    if (mounted.current) setArticle(current => current.id === article.id ? { ...current, sections: change(articleSections(current)) } : current);
  };
  const busy = (id: string, value: boolean) => setUploading(current => value ? [...current, id] : current.filter(item => item !== id));
  const findField = (field: string) => root.current?.querySelector<HTMLElement>(`[data-studio-field="${CSS.escape(field)}"]`);
  const focus = (field: string) => {
    const target = findField(field);
    target?.scrollIntoView({ block: 'center', behavior: 'instant' });
    const control = target?.querySelector<HTMLTextAreaElement>('textarea')
      || target?.querySelector<HTMLElement>('select, input:not([type=file]), button');
    (control || target)?.focus({ preventScroll: true });
  };
  const save = async (status: AdminArticle['status']) => {
    if (saveLock.current || uploading.length) return;
    if (status !== 'Draft' && missing.length) {
      setNotice({ message: publicationFields[missing[0]], error: true });
      focus(missing[0]);
      return;
    }
    if (status === 'Scheduled' && !article.publishDate) {
      setNotice({ message: 'Choose a future publication date and time.', error: true });
      focus('scheduleDate');
      return;
    }
    saveLock.current = true;
    setSaving(true);
    setNotice(undefined);
    try {
      const saved = await saveAdminArticle({
        ...article, status, sections, readingLayout: layout, categoryId: category?.id || article.categoryId,
        subcategories: article.subcategories.filter(name => subcategories.includes(name)).slice(0, 1),
      });
      if (!mounted.current) return;
      onSaved(saved);
      setNotice({ message: status === 'Draft' ? 'Draft saved. Reopen it from Drafts.'
        : status === 'Scheduled' ? 'Schedule saved for this preview.'
          : saved.visibility === 'Private' ? 'Private version saved.' : 'Article marked Published in the studio preview.' });
    } catch (error) {
      if (!mounted.current) return;
      const message = error instanceof Error ? error.message : 'লেখা সেভ করা যায়নি।';
      setNotice({ message, error: true });
      const field = Object.entries(publicationFields).find(([, text]) => text === message)?.[0];
      if (field || status === 'Scheduled' && message.includes('তারিখ')) requestAnimationFrame(() => focus(field || 'scheduleDate'));
    } finally {
      saveLock.current = false;
      if (mounted.current) setSaving(false);
    }
  };
  const selectLayout = (next: ArticleLayout) => setArticle(current => {
    const rows = articleSections(current);
    if (next === current.readingLayout) return current;
    const closing = createArticleTemplate(2).slice(-2);
    const closingIds = new Set(closing.map(row => row.id));
    const additions = closing.filter(part => !rows.some(row => row.id === part.id));
    const sections = next === 2 && rows.some(row => row.id === 'portrait-section')
      && articlePartCount(rows) + articlePartCount(additions) <= ARTICLE_MAX_SECTIONS
      ? [...rows, ...additions]
      : next !== 2 ? rows.filter(row => !closingIds.has(row.id) || sectionText(row).some(part => part.text.trim())) : rows;
    return { ...current, readingLayout: next, sections };
  });
  const automaticDate = editorialDay(article.publishDate, timezone) || editorialDay(new Date().toISOString(), timezone);
  const live = readingArticle(article, words, automaticDate, category);
  const sidebar = advertisementsEnabled(site?.settings) ? undefined : relatedSidebarStories(live, site?.articles || []);
  const fullWidth = !!sidebar && !sidebar.stories.length && !sidebar.replacement;
  const actionsDisabled = saving || uploading.length > 0;
  const openGuide = async () => {
    setGuide(true);
    try {
      const latest = await loadWorkspace();
      if (mounted.current) setWorkspace(latest);
    } catch {
      // Keep the last saved rules visible if the workspace cannot be refreshed.
    }
  };

  const openWebsite = async () => {
    setGuide(false);
    try {
      const latest = await loadWorkspace();
      if (mounted.current) { setWorkspace(latest); setWebsiteOpen(true); }
    } catch { setNotice({ message: 'Unable to load the current website settings. Try opening the preview again.', error: true }); }
  };
  const selectWebsitePosition = (slot: WebsiteSlot) => {
    const selected = categories.find(row => imagePage(row.fields.slug) === slot.destination.page);
    if (!selected || !imageSections(slot.destination.page, categoryTopicNames(selected.fields.slug, selected.fields.subcategories))
      .some(section => section.id === slot.destination.section && section.positions.some(role => role.id === slot.destination.position && !role.video && !role.legacy))) {
      setNotice({ message: 'This position is no longer available. Refresh the website preview.', error: true }); return false;
    }
    const topics = categoryTopicNames(selected.fields.slug, selected.fields.subcategories);
    const label = builtInCategoryTopics(selected.fields.slug).find(([, section]) => section === slot.destination.section)?.[0];
    const selectedTopic = topics.find(name => name === slot.topic && (topicImageSection(name) === slot.destination.section
      || builtInCategoryTopics(selected.fields.slug).some(([topic, section]) => topic === name && section === slot.destination.section)));
    const topic = selectedTopic || topics.find(name => topicImageSection(name) === slot.destination.section || name === label || name === slot.label.split(' / ')[0]);
    update({ categoryId: selected.id, categories: [selected.title], subcategories: topic ? [topic] : [],
      destination: slot.destination, websitePlacement: { beforeId: slot.beforeId, revision: slot.revision } });
    closeWebsite(); setGuide(false); setNotice({ message: `Position selected: ${selected.title} / ${slot.label}. Your writing and uploads are retained.` });
    return true;
  };
  const guidance = thumbnailSize && writingGuidance(thumbnailSize);
  const missingGuidance = missing.map(field => ({ category: 'Main category', title: 'Headline', writer: 'Writer', cover: 'Article cover', body: 'Article body (50 words)' })[field]);
  if (!article.thumbnail) missingGuidance.push('Page thumbnail');
  const titleWords = article.title.trim().split(/\s+/).filter(Boolean).length;
  const introWords = article.subtitle.trim().split(/\s+/).filter(Boolean).length;
  const websiteDraft = article.destination && article.websitePlacement ? {
    ...live, id: 'website-upload-draft', title: article.title || 'Your headline', excerpt: article.subtitle || '', byline: article.writer || 'Writer name',
    thumbnail: article.thumbnail, heroImage: article.cover?.src || '', managed: true,
    destination: article.destination, websitePlacement: article.websitePlacement,
  } : undefined;
  return <ArticleHelpProvider enabled={guides}><div ref={root} className="article-studio" lang="en">
    <div className="website-upload-entry"><span>Write in the editor or choose a position in the website preview.</span><div>
      <ArticleHelp control="websiteUpload"><button type="button" className="admin-button admin-button-black" disabled={!workspace || actionsDisabled}
        onClick={() => void openWebsite()}>Upload in Website View</button></ArticleHelp>
      <ArticleHelp control="writingGuides"><button type="button" className="admin-button" aria-pressed={guides} onClick={() => setGuides(current => !current)}>{guides ? 'Hide Guides' : 'Show Guides'} (\)</button></ArticleHelp>
    </div></div>
    <div className="article-studio-actions">
      <ArticleHelp control="draft"><button type="button" className="admin-button" disabled={actionsDisabled} onClick={() => void save('Draft')}>Save Draft</button></ArticleHelp>
      <ArticleHelp control="preview"><button type="button" className="admin-button admin-button-black" onClick={() => setPreview({ layout, sample: false })}>Preview</button></ArticleHelp>
      <ArticleHelp control="publish"><button type="button" className="admin-button admin-button-red" disabled={actionsDisabled} onClick={() => void save('Published')}>{saving ? 'Saving…' : 'Publish'}</button></ArticleHelp>
    </div>
    {(notice || article.publicPath) && <div className={`article-studio-notice ${notice?.error ? 'is-error' : ''}`}>
      {notice && <p role={notice.error ? 'alert' : 'status'}>{notice.message}</p>}
      {article.publicPath && <ArticleHelp control="openPublished"><a href={article.publicPath} target="_blank" rel="noreferrer">Open published article ↗</a></ArticleHelp>}
    </div>}
    <fieldset className="article-studio-fields" disabled={saving}>
      <section className="article-studio-setup" aria-labelledby="article-setup-title">
        <div className="article-studio-setup-heading">
          <div><p className="article-studio-eyebrow">WORLDLANE / EDITORIAL STUDIO</p><h1 id="article-setup-title">Write for your readers</h1><p>Choose a category and reading layout, then start writing below.</p></div>
          {category && <ArticleHelp control="categoryPreview"><button type="button" lang="en" className="admin-button admin-button-black"
            onClick={() => setDesignPreview(category.fields.slug)}>See {category.title} Page</button></ArticleHelp>}
        </div>
        <div className="article-destination-summary" lang="en">
          {destination && <p><strong>Page thumbnail</strong> · {category?.title} / {publishingSection?.label || destination.section} / {publishingPosition?.label || destination.position}
            {thumbnailSize && <> · {thumbnailSize.join(' × ')} px recommended</>}</p>}
          {article.thumbnail && <p>Uploaded {article.thumbnail.name}</p>}
          <button type="button" className="admin-button" disabled={!workspace || actionsDisabled} onClick={() => void openGuide()}>
            {destination ? 'Edit publishing destination' : 'Choose publishing destination'}
          </button>
        </div>
        <div className="article-taxonomy">
          <div data-studio-field="category"><label htmlFor={categoryId}>Main category</label>
            <ArticleHelp control="category" className="article-help-field">
              <select id={categoryId} value={category?.id || ''} disabled={!!destination} onChange={event => {
                const selected = categories.find(row => row.id === event.currentTarget.value);
                update({ categoryId: selected?.id, categories: selected ? [selected.title] : [], subcategories: [] });
              }}><option value="">Select a category</option>{categories.map(row => <option key={row.id} value={row.id}>{row.title}</option>)}</select>
            </ArticleHelp>
            {categoryError && <small role="alert">{categoryError}</small>}
          </div>
          <div><label htmlFor={subcategoryId}>Subcategory <small>(optional)</small></label>
            <ArticleHelp control="subcategory" className="article-help-field">
              {subcategories.length ? <select id={subcategoryId} disabled={!!destination} value={subcategories.includes(article.subcategories[0]) ? article.subcategories[0] : ''}
                onChange={event => update({ subcategories: event.currentTarget.value ? [event.currentTarget.value] : [] })}>
                <option value="">No subcategory</option>{subcategories.map(name => <option key={name}>{name}</option>)}</select>
                : <p id={subcategoryId}>{category ? 'No subcategories for this category. You can continue writing.' : 'Choose a main category first.'}</p>}
            </ArticleHelp>
          </div>
        </div>
        <h2 className="article-layout-label">Reading layout</h2>
        <div className="article-layout-cards">
          {layouts.map(option => <div key={option.id} className={`article-layout-card ${layout === option.id ? 'is-selected' : ''}`}>
            <ArticleHelp control={option.help} className="article-help-field">
              <button className="article-layout-choice" type="button" aria-pressed={layout === option.id} disabled={actionsDisabled} onClick={() => selectLayout(option.id)}>
                <span className={`article-layout-thumb article-layout-thumb--${option.id}`} aria-hidden="true"><span /><i /><b /></span>
                <strong>{option.name}</strong><span>{option.description}</span>
              </button>
            </ArticleHelp>
            <ArticleHelp control="sample"><button className="article-layout-sample" type="button" aria-label={`View Sample: ${option.name}`} onClick={() => setPreview({ layout: option.id, sample: true })}>View Sample ↗</button></ArticleHelp>
          </div>)}
        </div>
      </section>
      <div className="article-canvas-label">
        <p className="article-studio-eyebrow">READING CANVAS</p>
        <ArticleHelp control="words"><output aria-live="polite">{numbers.format(words)} / {numbers.format(ARTICLE_MIN_WORDS)} words · {words < ARTICLE_MIN_WORDS ? `Write ${numbers.format(ARTICLE_MIN_WORDS - words)} more words` : 'Minimum word count reached'}</output></ArticleHelp>
      </div>
      {article.websitePlacement && <section className="website-upload-guidance" aria-label="Website publishing guidance">
        <h2>{guides ? 'Write for the selected position' : 'Page thumbnail'}</h2>
        <p>{category?.title} / {publishingSection?.label} / {publishingPosition?.label}</p>
        {guides && <><p>Complete {6 - missingGuidance.length} of 6 required fields. Length suggestions are advisory.</p>
          <progress aria-label="Required fields completed" value={6 - missingGuidance.length} max={6} />
          <p>{missingGuidance.length ? `Still needed: ${missingGuidance.join(', ')}.` : 'All required fields are complete.'}</p>
          {guidance && <ul><li>Headline: suggested {guidance.headline.join('–')} words · currently {titleWords}</li><li>Introduction: suggested {guidance.introduction.join('–')} words · currently {introWords}</li></ul>}
          <p>The page thumbnail fills this card. The detail cover and body images below are separate.</p></>}
        <InlineImage label="Page thumbnail" size={thumbnailSize} ratio={thumbnailSize} image={article.thumbnail || null}
          onChange={thumbnail => update({ thumbnail: thumbnail || undefined })} onBusy={value => busy('thumbnail', value)} showPreview />
        <button type="button" className="admin-button" disabled={actionsDisabled} onClick={() => void openWebsite()}>Preview insertion in Website View</button>
      </section>}
      <div className="article-editor-canvas" key={canvasVersion}>
        <ArticleStory article={live} layout={layout} fullWidth={fullWidth} preview
          headingFields={{
            title: <span data-studio-field="title"><ArticleHelp control="title" className="article-help-field"><textarea rows={1} maxLength={500} aria-label="লেখার শিরোনাম" placeholder="Write the headline" value={article.title} onChange={event => update({ title: event.currentTarget.value })} /></ArticleHelp></span>,
            deck: <ArticleHelp control="deck" className="article-help-field"><textarea rows={1} maxLength={10000} aria-label="ছোট পরিচিতি" placeholder="Add a short introduction (optional)" value={article.subtitle} onChange={event => update({ subtitle: event.currentTarget.value })} /></ArticleHelp>,
            writer: <span data-studio-field="writer"><ArticleHelp control="writer" className="article-help-field"><input maxLength={500} aria-label="লেখকের নাম" placeholder="Enter the writer’s name" value={article.writer} onChange={event => update({ writer: event.currentTarget.value })} /></ArticleHelp></span>,
            date: <ArticleDatePicker value={article.editorialDate} automaticDate={automaticDate} onChange={editorialDate => update({ editorialDate })} />,
          }}
          coverControls={<div className="article-cover-editor" data-studio-field="cover"><InlineImage image={article.cover} cover label="Article detail cover" size={ARTICLE_COVERS[layout]}
            onChange={cover => update({ cover })} onBusy={value => busy('cover', value)}>
            {(article.thumbnail || layout === 3) && <div className="image-reuse-cover" lang="en">
              {article.thumbnail && article.cover?.src !== article.thumbnail.src && <button type="button" className="admin-button"
                disabled={actionsDisabled} onClick={() => update({ cover: article.thumbnail })}>Use thumbnail as cover</button>}
              {layout === 3 && <button type="button" className="admin-button" onClick={() => setPreview({ layout, sample: false, phone: true })}>Preview phone crop</button>}
            </div>}
          </InlineImage></div>}
          body={<ArticleCanvasEditor rows={sections} wide={layout === 2} change={updateSections} busy={busy}
            locked={actionsDisabled} focus={focus} />}
        />
      </div>
      <details className="article-studio-settings">
        <summary><ArticleHelp control="settings"><span>More settings</span></ArticleHelp></summary>
        <div className="article-taxonomy">
          <div data-studio-field="scheduleDate"><label htmlFor={dateId}>Publication date and time · {timezone}</label>
            <ArticleHelp control="scheduleDate" className="article-help-field"><input id={dateId} type="datetime-local" value={article.publishDate.length === 16 ? article.publishDate : ''} onChange={event => update({ publishDate: event.currentTarget.value })} /></ArticleHelp>
          </div>
          <div><label htmlFor={visibilityId}>Visibility</label><ArticleHelp control="visibility" className="article-help-field">
            <select id={visibilityId} value={article.visibility} onChange={event => update({ visibility: event.currentTarget.value === 'Private' ? 'Private' : 'Public' })}>
              <option value="Public">Public</option><option value="Private">Private</option>
            </select>
          </ArticleHelp></div>
        </div>
        <div className="article-feature-options">{ADMIN_FEATURES.map((label, index) => <ArticleHelp key={label} control={featureHelp[index]}>
          <label><input type="checkbox" checked={!!article.features[index]} onChange={event => {
            const features = ADMIN_FEATURES.map((_, i) => i === index ? event.currentTarget.checked : !!article.features[i]);
            update({ features });
          }} /> {label}</label>
        </ArticleHelp>)}</div>
        <ArticleHelp control="schedule"><button type="button" className="admin-button admin-button-black" disabled={actionsDisabled} onClick={() => void save('Scheduled')}>Schedule Publication</button></ArticleHelp>
      </details>
    </fieldset>
    {preview && <ReadingPreview article={preview.sample ? articleSample(preview.layout) : live} layout={preview.layout} sample={preview.sample} missing={missing.length > 0}
      phone={preview.phone} fullWidth={!preview.sample && fullWidth} close={() => setPreview(undefined)} />}
    {designPreview && <CategoryDesignPreview slug={designPreview} close={() => setDesignPreview(undefined)} />}
    {websiteOpen && <WebsiteUploadPreview page={article.destination?.page || (category ? imagePage(category.fields.slug) : '/')} draft={websiteDraft}
      guides={guides} toggleGuides={() => setGuides(current => !current)} select={selectWebsitePosition} close={closeWebsite} />}
    {guide && workspace && <ArticlePublishingGuide workspace={workspace} article={category ? { ...article, categoryId: category.id } : article}
      onComplete={details => { update({ ...details, websitePlacement: undefined }); setGuide(false); }} onClose={() => setGuide(false)} onIssue={onIssue}
      onWebsiteView={() => void openWebsite()} />}
  </div></ArticleHelpProvider>;
}

export function ArticleStudio(props: Parameters<typeof Studio>[0]) {
  return <Studio {...props} />;
}
