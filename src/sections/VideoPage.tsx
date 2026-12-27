"use client";
import { CategoryTopics } from "@/src/components/CategoryTopics";
import { useManagedPage } from "@/src/components/SiteProvider";
import { useEditorialQueue } from "@/src/components/EditorialQueue";
import type { HomeArticle } from "@/src/data/home";
import type { SelectStory } from "./MediaEditorialSections";
import { useState } from "react";
import { MainLayout } from "@/src/layouts/MainLayout";
import { SectionWrapper } from "@/src/layouts/SectionWrapper";
import { AdvertisementSection } from "@/src/components/Advertisement";
import { EditorialHeading } from "@/src/components/EditorialHeading";
import { NewsletterSection } from "./NewsletterSection";
import {
  MediaHeading,
  FilmCard,
  rotate,
} from "./MediaEditorialSections";
import { videoCover, videoRows, videoGrid } from "@/src/data/mediaPages";
import "@/src/styles/category-pages.css";
import "@/src/styles/editorial-pages.css";
import "@/src/styles/media-pages.css";

function VideoRow({ row, select }: { row: { id: string; title: string; articles: HomeArticle[] }; select: SelectStory }) {
  const queue = useEditorialQueue(row.id, 'content', row.articles);
  return <MediaHeading title={row.title} id={row.id} className="video-category-row" previousIcon="dd7dd" nextIcon="3e6e9">
    {offset => <><div className="film-row">{rotate(queue, offset).slice(0, row.articles.length).map(article =>
      <FilmCard key={article.id} article={article} onSelectVideo={select} />)}</div><div className="category-divider" /></>}
  </MediaHeading>;
}

export function VideoPage() {
  const managedPage = useManagedPage();
  const [coverCount, setCoverCount] = useState(videoCover.length);
  const [archiveCount, setArchiveCount] = useState(15);
  const covers = useEditorialQueue('hero', 'story', videoCover);
  const archive = useEditorialQueue('video-archive', 'story', [...videoGrid, ...videoCover.concat(videoRows[0].articles).slice(0, 3)]);
  return (
    <MainLayout category="video">
      {({ onSelectVideo }) => (
        <div className="category-page editorial-category-page video-page">
          <AdvertisementSection wrapperClassName="category-top-showcase" />
          <SectionWrapper id="hero" className="category-hero media-hero">
            <h1>{managedPage?.content?.heading || "Discover our Video"}</h1>
            <CategoryTopics category="video" initialTopic="Behind the Scenes" />
            <div className="video-cover-grid">
              {covers.slice(0, coverCount).map((a, i) => (
                <FilmCard
                  key={a.id}
                  article={a}
                  onSelectVideo={onSelectVideo}
                  portrait
                  caption={i === 0}
                />
              ))}
            </div>
            {coverCount < covers.length && <div className="category-load-more"><button type="button" onClick={() => setCoverCount(count => count + 3)}>Load more covers</button></div>}
            <div className="category-divider" />
          </SectionWrapper>
          {videoRows.map(row => <VideoRow key={row.id} row={row} select={onSelectVideo} />)}
          <SectionWrapper
            id="video-archive"
            className="editorial-section video-archive"
          >
            <EditorialHeading>Latest Videos</EditorialHeading>
            <div className="video-archive-rows">
              {Array.from({ length: Math.ceil(Math.min(archiveCount, archive.length) / 3) }, (_, i) => (
                <div className="film-row" key={i}>
                  {archive.slice(i * 3, i * 3 + 3).map((a, j) => (
                    <FilmCard
                      key={a.id}
                      article={a}
                      onSelectVideo={onSelectVideo}
                      portrait
                      caption={i === 0 && j === 0}
                    />
                  ))}
                </div>
              ))}
            </div>
            <div className="category-load-more">
              <button onClick={() => setArchiveCount(count => count + 3)} disabled={archiveCount >= archive.length}>
                {archiveCount >= archive.length ? "All videos loaded" : "Load more videos"}
              </button>
              <span className="sr-only" role="status">
                Showing {Math.min(archiveCount, archive.length)} videos
              </span>
            </div>
          </SectionWrapper>
          <NewsletterSection />
        </div>
      )}
    </MainLayout>
  );
}
