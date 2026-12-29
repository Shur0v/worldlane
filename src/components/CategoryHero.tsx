"use client";

import { CategoryTopics } from "@/src/components/CategoryTopics";
import { AnimatedTitle } from './AnimatedTitle';
import React from "react";
import { useManagedPage } from "@/src/components/SiteProvider";
import { useEditorialQueue } from './EditorialQueue';
import { useAutoSlides } from "@/src/hooks/useAutoSlides";
import { SectionWrapper } from "@/src/layouts/SectionWrapper";
import { FeatureStory } from "./FeatureStory";
import { ImageCard } from "./ImageCard";
import type { Article } from "@/src/data/articles";
import type { HomeArticle } from "@/src/data/home";
import { websiteArticleAttributes } from '@/src/utils/websiteUpload';

export function CategoryHero({
  kind,
  articles: originalArticles,
  onSelectArticle,
}: {
  kind: "fashion" | "people";
  articles: HomeArticle[];
  onSelectArticle: (article: Article) => void;
}) {
  const articles = useEditorialQueue('hero', 'lead', originalArticles);
  const [slide, setSlide] = useAutoSlides(articles.length);
  const story = articles[slide] || articles[0];
  const managedPage = useManagedPage();
  const title = kind === "fashion" ? "Fashion" : "WORLDLANE People";
  const dots = (
    <div className="hero-pagination" aria-label={`${title} featured stories`}>
      {articles.map((item, index) => (
        <button
          key={item.id}
          aria-label={`Show ${title} slide ${index + 1}`}
          aria-pressed={slide === index}
          onClick={() => setSlide(index)}
        />
      ))}
    </div>
  );
  return (
    <SectionWrapper id="hero" className={`category-hero category-hero--${kind}`}>
      <h1>{managedPage?.content?.heading || title}</h1>
      <CategoryTopics category={kind} initialTopic={kind === "fashion" ? "Runway" : "Artists"} arrow="14e69" />
      {story && (kind === "people" ? (
        <FeatureStory article={story} onSelectArticle={onSelectArticle}>
          {story.id === originalArticles[0]?.id && !story.thumbnail && story.heroImage === originalArticles[0]?.heroImage && (
            <div className="people-cover-layers" aria-hidden="true">
              <span>{managedPage?.content?.heading || "WORLDLANE PEOPLE"}</span>
              <ImageCard
                src="/images/home/da34f.webp"
                alt=""
                aspectRatio="auto"
                crop={story.imageCrop}
                className="people-cover-cutout"
                decorative
                priority
              />
            </div>
          )}
          {dots}
        </FeatureStory>
      ) : (
        <article className="fashion-cover" {...websiteArticleAttributes(story)}>
          <button
            className="fashion-cover-link"
            aria-label={`Read ${story.title}`}
            onClick={() => onSelectArticle(story)}
          >
            <ImageCard
              key={story.id}
              src={story.thumbnail?.src || story.heroImage}
              alt={story.thumbnail?.alt || story.title}
              crop={story.imageCrop}
              aspectRatio="auto"
              className="fashion-cover-image"
              priority
              sizes="(max-width: 1400px) 100vw, 1300px"
            />
          </button>
          <span className="category-watermark" aria-hidden="true" />
          <div className="fashion-cover-copy">
            <p>
              ● {story.kicker} <span>By {story.byline}</span>
            </p>
            <h2>
              <button onClick={() => onSelectArticle(story)}>
                <AnimatedTitle>{story.title}</AnimatedTitle>
              </button>
            </h2>
          </div>
          {dots}
        </article>
      ))}
      <div className="category-divider" />
    </SectionWrapper>
  );
}
