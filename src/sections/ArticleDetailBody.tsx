import { Resources } from '@/src/editorial/Resources';
import { journey } from '@/src/editorial/journey';
import { contextFor } from '@/src/editorial/phaseTasks';
import { prepareReport, ReportPanel } from '@/src/editorial/Reports';
import { japanCampuses } from '@/src/editorial/japan';
import { ArticleStepper } from '@/src/components/ArticleStepper';
import type { Story } from '@/src/editorial/catalog';
import React from 'react';
import type { HomeArticle } from '@/src/data/home';
import { detailContent } from '@/src/data/articleDetails';
import { ArticleDetailGallery, ArticlePortrait } from '@/src/components/ArticleDetailGallery';
import { Advertisement } from '@/src/components/Advertisement';
import { NewsletterContent } from './NewsletterSection';
import { ImageCard } from '@/src/components/ImageCard';
import { visibleArticleSections, type ArticleSection, type ImageSection, type TextSection } from '@/src/utils/adminArticles';
import { ARTICLE_IMAGES, type ImageSize } from '@/src/data/imagePositions';

export function ArticleImageFrame({ slot, size = ARTICLE_IMAGES.single, children }: { slot: ImageSection; size?: ImageSize; children?: React.ReactNode }) {
  return <figure className={`article-section-image article-section-image--${slot.alignment || 'full'}`}>
    <div className="article-image-frame" style={{ aspectRatio: size.join(' / ') }}>
      {slot.image && <ImageCard className="article-frame-image" src={slot.image.src}
        alt={slot.image.alt || slot.image.name} aspectRatio="auto" useFrame={false} sizes="(max-width: 767px) 100vw, 900px" />}
      {!slot.image && children}
    </div>
    {slot.image && (children || (slot.image.alt && <figcaption>{slot.image.alt}</figcaption>))}
  </figure>;
}

function ReadText({ part }: { part: TextSection }) {
  return part.kind === 'heading' ? <h2>{part.text}</h2> : <p>{part.text}</p>;
}

export function ArticleBodyRow({ row, wide = false, preview, renderText, renderImage }: {
  row: ArticleSection; wide?: boolean;
  preview?: boolean;
  renderText?: (parts: TextSection[], row: ArticleSection) => React.ReactNode;
  renderImage?: (part: ImageSection, label: string, size: ImageSize) => React.ReactNode;
}) {
  const text = (parts: TextSection[]) => renderText ? renderText(parts, row) : parts.map(part => <ReadText key={part.id} part={part} />);
  const image = (part: ImageSection, label: string, size = ARTICLE_IMAGES.single as ImageSize) =>
    renderImage ? renderImage(part, label, size) : part.image && <ArticleImageFrame slot={part} size={size} />;
  switch (row.kind) {
    case 'paragraph':
    case 'heading': return text([row]);
    case 'image': return image(row, 'Article image');
    case 'intro': return <div className="article-intro">{text(row.text)}</div>;
    case 'text': return <section className="article-text-block">{text(row.text)}</section>;
    case 'gallery': {
      const slots = renderImage ? row.images : row.images.filter(part => part.image);
      return <div className={`article-gallery article-authored-gallery ${slots.length === 1 ? 'article-gallery--single' : wide ? 'article-gallery--wide' : ''}`}>
        {slots.map(part => {
          const left = part.id === row.images[0].id;
          return <div key={part.id}>{image(part, left ? 'Left gallery image' : 'Right gallery image', left ? ARTICLE_IMAGES.galleryLeft : ARTICLE_IMAGES.galleryRight)}</div>;
        })}
        {wide && slots.length === 2 && <Advertisement className="article-gallery-showcase" icon="26bfa" preview={preview} />}
      </div>;
    }
    case 'split': {
      const photo = image(row.photo, 'Portrait image', wide ? ARTICLE_IMAGES.wideSplit : ARTICLE_IMAGES.split);
      const copy = (renderText || row.text.length > 0) && <div className="article-text-block">{text(row.text)}</div>;
      return <section className={`article-story-split article-authored-split article-authored-split--${row.side}`}>
        {row.side === 'left' ? <>{photo}{copy}</> : <>{copy}{photo}</>}
      </section>;
    }
    case 'break': return wide ? <div id={preview ? undefined : 'subscribe'} className="article-inline-newsletter" inert={preview}><NewsletterContent /></div>
      : <div className="article-designed-break"><Advertisement className="article-inline-showcase" label small preview={preview} /></div>;
  }
}

export function articleBodyClass(sections: ArticleSection[]) {
  return `article-body article-ordered-body${sections.some(row => ['intro', 'text', 'gallery', 'split', 'break'].includes(row.kind)) ? ' article-designed-body' : ''}`;
}

export function ArticleDetailBody({ article, wide = false, preview }: { article: HomeArticle; wide?: boolean; preview?: boolean }) {
  if (article.readingSections) return <div className={articleBodyClass(article.readingSections)}>
    {visibleArticleSections(article.readingSections).map(row => <ArticleBodyRow key={row.id} row={row} wide={wide} preview={preview} />)}
  </div>;
  const detail = detailContent(article);
  if ('scope' in article && !preview) {
    const story=article as Story;
    const {steps, report}=prepareReport(story,journey(story));
    const directory=story.kicker==='Campus directory';
    const kind=directory?'directory':story.listing?.kind==='job'?'job':
      /scholarship|funding|cost|bursary|award/i.test(story.title)?'funding':
      story.readingLayout===2?'brief':'case';
    const panel=report && <ReportPanel report={report} kind={kind}/>;
    const universities=directory && story.destinationName==='Japan'
      ? japanCampuses.filter(s=>s.prefecture===story.title.split(' — ')[0]) : undefined;
    const entries=directory && !universities ? (story.destinationName==='United States'
      ? detail.secondBody.split('\n\n')
      : [...detail.firstBody.split('\n\n'), ...detail.secondBody.split('\n\n').slice(0,-1)]) : [];
    const section=(i:number)=><section id={'step-'+i} tabIndex={-1} className="article-text-block">
       <h2>{steps[i].heading}</h2>
       {steps[i].paragraphs.map((p,n)=><p key={n}>{p}</p>)}
    </section>;
    return <div className="article-body">
      <div className="article-intro">
        <ArticleStepper key={article.slug} steps={steps} slug={article.slug} context={contextFor(story)}/>
        {directory && <p><a className="underline" href="#campus-list">Jump to the campus list ↓</a></p>}
        <Resources story={story}/>
      </div>
      {wide ? <div id="subscribe" className="article-inline-newsletter"><NewsletterContent /></div> : <Advertisement className="article-inline-showcase" label small />}
      {kind==='case' && panel}
      {section(0)}
      {(directory || kind==='brief') && panel}
      {section(1)}
      {kind==='funding' && panel}
      <ArticleDetailGallery article={article} wide={wide}/>
      {kind==='job' && panel}
      {!report && detail.galleryBody && <p>{detail.galleryBody}</p>}
      {section(2)}
      <div className="article-story-split">{section(3)}<ArticlePortrait article={article} wide={wide}/></div>
      {directory && <section className="article-text-block" id="campus-list" tabIndex={-1}>
        <h2>{universities?'Universities and degree levels':story.destinationName==='United States'?detail.secondHeading:detail.firstHeading}</h2>
        {universities?.map(s=><p key={s.id}><a className="underline" href={s.href}>{s.name}</a> · {s.label}</p>)}
        {entries.map((entry,i)=><p key={i}>{entry}</p>)}
      </section>}
      <p><a className="underline" href="#journey">Back to your steps ↑</a></p>
    </div>;
  }
  if (article.managedBlocks) return <div className="article-body">
    <div className="article-intro">{(article.content || '').split('\n\n').filter(Boolean).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
    {article.managedBlocks.map(block => <section className="article-text-block" key={block.id}>
      {block.title && <h2>{block.title}</h2>}
      {block.description.split('\n\n').filter(Boolean).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      {!!block.images.length && <div style={{ display: 'grid', gridTemplateColumns: `repeat(${block.layout === 'grid' ? Math.min(2, block.images.length) : block.images.length}, minmax(0, 1fr))`, gap: 20 }}>
        {block.images.map((image, index) => <ImageCard key={`${image.src}-${index}`} src={image.src} alt={image.name} aspectRatio="4/3" />)}
      </div>}
    </section>)}
  </div>;
  return <div className="article-body">
    <div className="article-intro">{detail.intro.map((paragraph, index) => <p key={index}>{paragraph}</p>)}{'scope' in article && <Resources story={article as Story} />}</div>
    {wide ? <div id="subscribe" className="article-inline-newsletter"><NewsletterContent /></div> : <Advertisement className="article-inline-showcase" label small />}
    <section className="article-text-block"><h2>{detail.firstHeading}</h2>{detail.firstBody && <p>{detail.firstBody}</p>}</section>
    <ArticleDetailGallery article={article} wide={wide} />
    {detail.galleryBody && <p>{detail.galleryBody}</p>}
    <section className="article-story-split"><div className="article-text-block"><h2>{detail.secondHeading}</h2>{detail.secondBody.split('\n\n').filter(Boolean).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div><ArticlePortrait article={article} wide={wide} /></section>
    {wide && !article.detail && <>{detail.galleryBody && <p>{detail.galleryBody}</p>}<section className="article-text-block"><h2>{detail.firstHeading}</h2>{detail.firstBody && <p>{detail.firstBody}</p>}</section></>}
  </div>;
}
