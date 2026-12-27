"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { articleHref, nextArticleLayout } from "@/src/utils/articleNavigation";
import { useSite, useManagedPage, useDesignPreviewPath } from "@/src/components/SiteProvider";
import { CATEGORY_DESIGN_PREFIX } from '@/src/utils/categoryDesign';
import { useAudience } from '@/src/hooks/useAudience';
import { TopBarTicker } from "@/src/components/TopBarTicker";
import { Header } from "@/src/components/Header";
import { Navigation } from "@/src/components/Navigation";
import { Footer } from "@/src/components/Footer";
import { SearchModal } from "@/src/components/SearchModal";
import { MobileMenuDrawer } from "@/src/components/MobileMenuDrawer";
import { VideoModal } from "@/src/components/VideoModal";
import { Article } from "@/src/data/articles";
import { useTheme } from "@/src/hooks/useTheme";
import "@/src/styles/interactions.css";
import "@/src/styles/ad-control.css";
import { advertisementsEnabled } from "@/src/utils/advertising";
import { useWebsiteView } from '@/src/components/WebsiteViewContext';

interface MainLayoutProps {
  category?: string;
  children: (props: {
    onSelectArticle: (article: Article) => void;
    onSelectVideo: (article: Article) => void;
    activeCategory: string | undefined;
    onOpenSubscribe: () => void;
  }) => React.ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const router = useRouter();
  const designPath = useDesignPreviewPath();
  const websiteView = useWebsiteView();
  const site = useSite();
  const fallback = useAudience(true);
  const audience = site?.edition?.audience ?? fallback;
  const page = useManagedPage();
  const { theme, toggleTheme } = useTheme(!!designPath);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<Article | null>(null);
  const [activeCategory, setActiveCategory] = useState<string | undefined>(
    undefined,
  );
  useEffect(() => {
    if (!designPath) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || isMenuOpen) return;
      if (isSearchOpen) setIsSearchOpen(false);
      else if (selectedVideo) setSelectedVideo(null);
      else window.parent.postMessage('icona:close-category-design', window.location.origin);
    };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [designPath, isMenuOpen, isSearchOpen, selectedVideo]);

  const handleSelectCategory = (category: string) => {
    setActiveCategory(category === activeCategory ? undefined : category);
  };

  const openArticle = (article: Article) => {
    if (designPath || websiteView) return;
    setIsSearchOpen(false);
    setIsMenuOpen(false);
    if (site?.edition && 'scope' in article) {
      router.push(articleHref(article.slug) + audience.query);
      return;
    }
    const current = site?.articles.find(item => item.id === article.id);
    const readingLayout = current?.readingLayout;
    router.push(articleHref(current?.slug || article.slug, readingLayout ? undefined : site?.settings.articleLayout ? /2/.test(site.settings.articleLayout) ? 2 : /3/.test(site.settings.articleLayout) ? 3 : 1 : nextArticleLayout()));
  };
  const openSubscribe = () => {
    if (designPath || websiteView) document.getElementById('subscribe')?.scrollIntoView({ behavior: 'smooth' });
    else router.push('/subscription');
  };
  const restrictPreviewLink = (event: React.MouseEvent<HTMLDivElement>) => {
    const href = event.target instanceof Element ? event.target.closest('a[href]')?.getAttribute('href') : undefined;
    if (href && (!href.startsWith('#') && !href.startsWith(`${CATEGORY_DESIGN_PREFIX}/`) || event.button !== 0)) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  return (
    <div data-ads-enabled={advertisementsEnabled(site?.settings)} data-category-design={designPath || undefined}
      onClickCapture={designPath ? restrictPreviewLink : undefined} onAuxClickCapture={designPath ? restrictPreviewLink : undefined}
      className="min-h-screen worldlane-site flex flex-col font-serif transition-colors duration-200">
      {/* 1. Global Announcement Ticker */}
      <TopBarTicker mode={audience.mode} />

      {/* 2. Top Header */}
      <Header
        onOpenMenu={() => setIsMenuOpen(true)}
        onOpenSearch={() => setIsSearchOpen(true)}
        audience={audience}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {/* 3. Category Navigation */}
      <Navigation
        audience={audience}
        onSelectCategory={handleSelectCategory}
      />

      {/* 4. Page Main Content */}
      <main className={`flex-grow ${page?.content?.sections ? 'managed-page-sequence' : ''}`}>
        {page?.content?.buttonLabel && page.content.buttonPath && <div className="section-wrapper max-w-[1364px] mx-auto px-8 py-4"><Link href={page.content.buttonPath} className="company-button">{page.content.buttonLabel}</Link></div>}
        {page?.visible === false ? <p className="p-12">This page is currently unavailable.</p> : children({
          onSelectArticle: openArticle,
          onSelectVideo: (video) => setSelectedVideo(site?.edition ? video : site?.articles.find(item => item.id === video.id) || video),
          activeCategory,
          onOpenSubscribe: openSubscribe,
        })}
      </main>

      {/* 5. Footer */}
      <Footer onOpenSubscribe={openSubscribe} />

      {/* Modals & Overlays */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectArticle={openArticle}
      />

      <MobileMenuDrawer
        audience={audience}
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        onSelectCategory={handleSelectCategory}
        onOpenSubscribe={openSubscribe}
      />

      <VideoModal
        article={selectedVideo}
        onClose={() => setSelectedVideo(null)}
      />
    </div>
  );
}
