'use client';
import { homeImageFile } from '@/src/data/homeImageFile';
import { useSite, useManagedPage } from '@/src/components/SiteProvider';
import { useState } from 'react';
import Link from 'next/link';
import { MainLayout } from '@/src/layouts/MainLayout';
import { SectionWrapper } from '@/src/layouts/SectionWrapper';
import { Advertisement, AdvertisementSection } from '@/src/components/Advertisement';
import { ImageCard } from '@/src/components/ImageCard';
import { ArticleCard } from '@/src/components/ArticleCard';
import { EditorialHeading } from '@/src/components/EditorialHeading';
import { EditorialControls } from '@/src/components/EditorialControls';
import { DesignIcon } from '@/src/components/DesignIcon';
import { NewsletterSection } from './NewsletterSection';
import { aboutCopy } from '@/src/data/aboutCopy';
import { aboutLatest, aboutVideos } from '@/src/data/categoryPages';
import { categoryImageCrops } from '@/src/data/categoryImageCrops';
import '@/src/styles/category-pages.css';

function Copy({ id, bold = false }: { id: string; bold?: boolean }) {
  return (
    <>
      {aboutCopy[id]?.map((text, index) => (
        <p key={index}>{bold ? <strong>{text}</strong> : text}</p>
      ))}
    </>
  );
}
function AboutImage({ image, alt, className = '' }: { image: string; alt: string; className?: string }) {
  return (
    <ImageCard
      src={'/images/home/' + homeImageFile(image)}
      alt={alt}
      aspectRatio="auto"
      className={className}
      crop={categoryImageCrops[homeImageFile(image)]}
    />
  );
}
function World({
  title,
  copy,
  explore,
  href,
}: {
  title: string;
  copy: string;
  explore?: string;
  href: string;
}) {
  return (
    <section className="about-world-item">
      <h3>
        <Link href={href}>{title}</Link>
      </h3>
      <Copy id={copy} />
      {explore && (
        <div className="about-explore">
          <strong>Explore:</strong>
          <Copy id={explore} />
        </div>
      )}
    </section>
  );
}
export function AboutPage() {
  const managedPage = useManagedPage();
  const edition = useSite()?.edition;
  const nz = edition?.country?.label === 'New Zealand';
  const pool = edition?.pool || [];
  const lead = pool[0];
  const picks = pool.filter((a) => !a.source);
  const clips = aboutVideos.map((v, i) => (edition ? { ...v, ...picks[i], heroImage: v.heroImage } : v));
  const [videoOffset, setVideoOffset] = useState(0);
  const [blogOffset, setBlogOffset] = useState(0);
  return (
    <MainLayout>
      {({ onSelectArticle, onSelectVideo }) => (
        <div className="category-page about-page">
          <AdvertisementSection wrapperClassName="category-top-showcase" />
          <SectionWrapper className="about-hero" innerClassName="about-hero-wrapper">
            <AboutImage
              image="abe3b"
              alt="Three models in colourful printed tailoring against a blue sky"
              className="about-hero-image"
            />
          </SectionWrapper>
          <SectionWrapper className="about-body" innerClassName="about-body-wrapper">
            <div className="about-introduction">
              <h1>{managedPage?.content?.heading || 'Your Gateway to Global Opportunities'}</h1>
              {nz ? (
                <p>{lead.excerpt}</p>
              ) : managedPage?.content?.intro ? (
                <p>{managedPage.content.intro}</p>
              ) : (
                <Copy id="9301" />
              )}
            </div>
            <h2 className="about-section-title">{nz ? 'Explore New Zealand' : 'Who We Are'}</h2>
            <div className="about-copy">
              {nz ? (
                pool
                  .filter((a) => a.source)
                  .map((a) => (
                    <section key={a.id}>
                      <h3>
                        <Link href={'/articles/' + a.slug}>{a.title}</Link>
                      </h3>
                      <p>{a.excerpt}</p>
                    </section>
                  ))
              ) : (
                <>
                  <h3>{aboutCopy['9306'][0]}</h3>
                  <Copy id="9307" />
                  <Copy id="9308" />
                  <Copy id="9309" bold />
                </>
              )}
            </div>
            <div className="about-image-pair">
              <AboutImage image="1f6a5" alt="Fashion guests and creative voices gathered in the city" />
              <AboutImage image="fc216" alt="A street-style portrait of contemporary fashion" />
            </div>
            <Advertisement className="about-inline-showcase" label small />
            <hr />
            <section className="about-copy">
              {nz ? (
                <>
                  <h2 className="about-section-title">Preparation</h2>
                  <h3>{picks[0].title}</h3>
                  <p>{picks[0].excerpt}</p>
                  <Link className="underline" href="/opportunities/?country=New%20Zealand">
                    Explore opportunities
                  </Link>
                </>
              ) : (
                <>
                  <h2 className="about-section-title">Our World</h2>
                  <h3>{aboutCopy['9338'][0]}</h3>
                  <Copy id="9339" />
                  <div className="about-explore">
                    <strong>Explore:</strong>
                    <p>
                      <Link href="/fashion">{aboutCopy['9342'][0]}</Link>
                    </p>
                  </div>
                </>
              )}
            </section>
            <figure className="about-world-photo">
              <AboutImage image="80ac6" alt="Fashion personalities wearing statement sunglasses" />
              <span className="about-watermark" aria-hidden="true" />
            </figure>
            <hr />
            <div className="about-world-grid">
              {nz ? (
                picks.slice(1, 7).map((a) => (
                  <section className="about-world-item" key={a.id}>
                    <h3>
                      <Link href={'/articles/' + a.slug}>{a.title}</Link>
                    </h3>
                    <p>{a.excerpt}</p>
                  </section>
                ))
              ) : (
                <>
                  <World title="Destination guides" copy="9355" explore="9358" href="/#beauty" />
                  <World title="Applications" copy="9363" explore="9366" href="/#culture" />
                  <World title="Living abroad" copy="9372" href="/#lifestyle" />
                  <World title="Verification" copy="9377" href="/icona-people" />
                  <World title="Planning" copy="9383" href="/opportunities" />
                  <World title="Resources" copy="9388" href="/#video" />
                </>
              )}
            </div>
            <div className="about-image-trio">
              <AboutImage image="7ff62" alt="A close-up of fine jewellery and craftsmanship" />
              <AboutImage image="c5788" alt="A creative voice in conversation" />
              <AboutImage image="48acd" alt="An outdoor table set for a celebration" />
            </div>
            <hr />
            <div className="about-perspective-grid">
              <div className="about-perspective-copy">
                <section className="about-copy">
                  <h2 className="about-section-title">Our Point of View</h2>
                  <h3>{aboutCopy['9414'][0]}</h3>
                  <Copy id="9415" />
                  <ul>
                    {aboutCopy['9416']?.map((text) => (
                      <li key={text}>{text}</li>
                    ))}
                  </ul>
                  <Copy id="9417" />
                </section>
                <section className="about-copy">
                  <h2 className="about-section-title">The Stories We Look For</h2>
                  <h3>{aboutCopy['9425'][0]}</h3>
                  <Copy id="9426" />
                  <Copy id="9427" bold />
                  <ol>
                    {aboutCopy['9428'].map((text) => (
                      <li key={text}>{text}</li>
                    ))}
                  </ol>
                  <Copy id="9429" />
                </section>
              </div>
              <Advertisement className="about-tall-showcase" icon="ed438" />
            </div>
            <hr />
            <section className="about-copy">
              <h2 className="about-section-title">Our Editorial Approach</h2>
              <h3>{aboutCopy['9448'][0]}</h3>
              <ul>
                {aboutCopy['9449'].map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
              <Copy id="9450" />
            </section>
            <hr />
            <div className="about-closing-grid">
              <section className="about-copy">
                <h2 className="about-section-title">Responsible publishing</h2>
                <h3>{aboutCopy['9459'][0]}</h3>
                <Copy id="9460" bold />
                <Copy id="9461" />
              </section>
              <section className="about-copy">
                <h2 className="about-section-title">Worldwide access</h2>
                <Copy id="9468" bold />
                <Copy id="9469" />
              </section>
            </div>
          </SectionWrapper>
          <SectionWrapper className="editorial-section about-videos">
            <EditorialHeading
              controls={
                <EditorialControls
                  label="About videos"
                  nextIcon="d06fc"
                  onPrevious={() => setVideoOffset(1 - videoOffset)}
                  onNext={() => setVideoOffset(1 - videoOffset)}
                />
              }
            >
              Latest Videos
            </EditorialHeading>
            <div className="about-video-grid">
              {clips.map((_, index) => {
                const video = clips[(index + videoOffset) % clips.length];
                return (
                  <article key={video.id}>
                    <button
                      className="about-video-poster"
                      aria-label={`Play ${video.title}`}
                      onClick={() => onSelectVideo(video)}
                    >
                      <ImageCard src={video.heroImage} alt={video.title} aspectRatio="auto" />
                      <span className="video-play">
                        <DesignIcon name="65709" />
                      </span>
                    </button>
                    <h3>
                      <button onClick={() => onSelectVideo(video)}>{video.title}</button>
                    </h3>
                  </article>
                );
              })}
              <Advertisement icon="f0d1b" />
            </div>
            <div className="category-divider" />
          </SectionWrapper>
          <SectionWrapper className="editorial-section about-latest">
            <EditorialHeading
              controls={
                <EditorialControls
                  label="About blogs"
                  nextIcon="d06fc"
                  onPrevious={() => setBlogOffset((blogOffset + 2) % 3)}
                  onNext={() => setBlogOffset((blogOffset + 1) % 3)}
                />
              }
            >
              Latest Blog
            </EditorialHeading>
            <div className="editorial-three">
              {aboutLatest.map((_, index) => {
                const article = aboutLatest[(index + blogOffset) % 3];
                return (
                  <ArticleCard
                    key={article.id}
                    article={article}
                    editorial
                    showExcerpt={false}
                    onClick={onSelectArticle}
                  />
                );
              })}
            </div>
          </SectionWrapper>
          <AdvertisementSection compact />
          <NewsletterSection />
        </div>
      )}
    </MainLayout>
  );
}
