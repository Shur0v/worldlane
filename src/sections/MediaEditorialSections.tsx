"use client";

import { AnimatedTitle } from "@/src/components/AnimatedTitle";
import { useManagedArticle } from "@/src/components/SiteProvider";
import { useImageFrame } from "@/src/components/ImagePositionScope";
import { useState } from "react";
import { SectionWrapper } from "@/src/layouts/SectionWrapper";
import { ImageCard } from "@/src/components/ImageCard";
import { DesignIcon } from "@/src/components/DesignIcon";
import { EditorialHeading } from "@/src/components/EditorialHeading";
import { EditorialControls } from "@/src/components/EditorialControls";
import { ArticleCard } from "@/src/components/ArticleCard";
import type { Article } from "@/src/data/articles";
import type { HomeArticle } from "@/src/data/home";
export type SelectStory = (article: Article) => void;
export function MediaStoryRow({
  articles,
  onSelectArticle,
  imagePosition,
}: {
  articles: HomeArticle[];
  onSelectArticle: SelectStory;
  imagePosition?: string;
}) {
  return (
    <div className="editorial-three">
      {articles.map((article) => (
        <ArticleCard
          key={article.id}
          article={article}
          imagePosition={imagePosition}
          editorial
          showExcerpt={false}
          onClick={onSelectArticle}
        />
      ))}
    </div>
  );
}
export function MediaHeading({
  title,
  children,
  id,
  className = "",
  previousIcon = "d6f38",
  nextIcon = "a3a7a",
}: {
  title: string;
  children: (offset: number) => React.ReactNode;
  id: string;
  className?: string;
  previousIcon?: string;
  nextIcon?: string;
}) {
  const [offset, setOffset] = useState(0);
  return (
    <SectionWrapper id={id} className={`editorial-section ${className}`}>
      <EditorialHeading
        controls={
          <EditorialControls
            label={title}
            previousIcon={previousIcon}
            nextIcon={nextIcon}
            onPrevious={() => setOffset(offset - 1)}
            onNext={() => setOffset(offset + 1)}
          />
        }
      >
        {title}
      </EditorialHeading>
      {children(offset)}
    </SectionWrapper>
  );
}
export function rotate<T>(items: T[], offset: number) {
  return items.map(
    (_, i) =>
      items[(((i + offset) % items.length) + items.length) % items.length],
  );
}
export function FilmCard({
  article: originalArticle,
  onSelectVideo,
  portrait = false,
  caption = false,
}: {
  article: HomeArticle;
  onSelectVideo: SelectStory;
  portrait?: boolean;
  caption?: boolean;
}) {
  const article = useManagedArticle(originalArticle);
  const position = portrait ? 'story' : 'content';
  const frame = useImageFrame(undefined, position);
  if (!article) return null;
  return (
    <article className={`film-card ${portrait ? "film-card--portrait" : ""}`}>
      <button
        className="film-photo"
        aria-label={`Play ${article.title}`}
        onClick={() => onSelectVideo(article)}
      >
        <ImageCard
          src={article.thumbnail?.src || article.heroImage}
          alt={article.thumbnail?.alt || article.title}
          crop={article.imageCrop}
          aspectRatio="auto"
          className="film-image"
          frame={frame}
          useFrame={false}
        />
        {caption ? (
          <>
            <span className="video-mute">
              <DesignIcon name="74b0f" />
            </span>
            <span className="video-caption">
              <span>● STYLE</span>
              <span>{article.title}</span>
            </span>
          </>
        ) : (
          <span className="film-play">
            <DesignIcon name={portrait ? "9d747" : "65709"} />
          </span>
        )}
      </button>
      {!portrait && (
        <h3>
          <button onClick={() => onSelectVideo(article)}>
            <AnimatedTitle>{article.title}</AnimatedTitle>
          </button>
        </h3>
      )}
    </article>
  );
}
