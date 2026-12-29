import React from 'react';
import { ImageCard } from './ImageCard';
import { Advertisement } from './Advertisement';
import type { HomeArticle } from '@/src/data/home';
import { useDesignPreviewPath } from './SiteProvider';

export function ArticleDetailGallery({ article, wide = false }: { article: HomeArticle; wide?: boolean }) {
  const isCover = article.id === 'sara-tendulkar';
  const reference = useDesignPreviewPath();
  return <div className={`article-gallery ${wide ? 'article-gallery--wide' : ''}`}>
    <figure className="article-gallery-first">
      <ImageCard src={isCover ? reference ? '/images/home/26638.png' : '/images/home/16b06.webp' : article.galleryImages?.[0]?.src || article.heroImage} alt={isCover ? 'Sara Tendulkar in an editorial fashion portrait' : article.galleryImages?.[0]?.alt || article.title} aspectRatio="auto" className="article-gallery-base" />
      {isCover && reference && <ImageCard src="/images/home/16b06.webp" alt="Sara Tendulkar framed by white flowers" aspectRatio="auto" className="article-gallery-overlay" crop={{width:'116.129%',height:'243.976%',top:'-16.265%',left:0}} />}
      {isCover && <span className="article-watermark" aria-hidden="true" style={{maskImage:'url(/images/branding/worldlane-logo.svg)'}} />}
    </figure>
    <figure className="article-gallery-second"><ImageCard src={isCover ? '/images/home/e609b.webp' : article.galleryImages?.[1]?.src || article.heroImage} alt={isCover ? 'Sara Tendulkar holding a delicate white blossom' : article.galleryImages?.[1]?.alt || article.title} aspectRatio="auto" className="article-gallery-base" crop={isCover ? {height:'124.2%',top:'-8.24%',left:'0.02%',width:'103.13%'} : undefined} />{isCover && <span className="article-watermark" aria-hidden="true" style={{maskImage:'url(/images/branding/worldlane-logo.svg)'}} />}</figure>
    {wide && <Advertisement className="article-gallery-showcase" icon="26bfa" />}
  </div>;
}

export function ArticlePortrait({ article, wide = false }: { article: HomeArticle; wide?: boolean }) {
  const isCover = article.id === 'sara-tendulkar';
  const reference = useDesignPreviewPath();
  return <figure className={`article-portrait ${wide ? 'article-portrait--wide' : ''}`}>
    <ImageCard src={isCover ? reference ? '/images/home/26638.png' : '/images/home/19fb8.webp' : article.galleryImages?.[2]?.src || article.heroImage} alt={isCover ? 'Sara Tendulkar in a pale green embroidered dress' : article.galleryImages?.[2]?.alt || article.title} aspectRatio="auto" className="article-gallery-base" />
    {isCover && reference && <div className="article-portrait-layer"><ImageCard src="/images/home/19fb8.webp" alt="" aspectRatio="auto" className="article-gallery-base" crop={wide ? {height:'82.38%',width:'74.91%',left:'20.95%',top:'22.84%'} : {height:'100%',width:'100%',left:'-4.11%',top:'11.37%'}} /></div>}
    {isCover && <span className="article-watermark" aria-hidden="true" style={{maskImage:'url(/images/branding/worldlane-logo.svg)'}} />}
  </figure>;
}
