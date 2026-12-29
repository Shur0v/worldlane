"use client";
import { homeImageFile } from '@/src/data/homeImageFile';
import { ImageCard } from "@/src/components/ImageCard";
import { SectionWrapper } from "@/src/layouts/SectionWrapper";
import { NewsletterContent } from "./NewsletterSection";
import { useManagedPage } from '@/src/components/SiteProvider';
export function CompanyHero({
  kind,
  eyebrow,
  title,
  description,
  children,
}: {
  kind: "contact" | "career" | "subscription" | "advertize" | "submit-story";
  eyebrow: string;
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  const page = useManagedPage(`/${kind}`);
  return (
    <section className={`company-hero company-hero--${kind}`}>
      <ImageCard
        src={'/images/home/' + homeImageFile(kind === "career" ? "95fb9" : "d98fc")}
        alt={
          kind === "career"
            ? "WORLDLANE fashion contributors"
            : "WORLDLANE editorial fashion photography"
        }
        aspectRatio="auto"
        className="company-hero-image"
        useFrame={false}
        crop={
          kind === "career"
            ? {
                height: "169.65%",
                width: "99.99%",
                left: ".01%",
                top: "-29.84%",
              }
            : {
                height: "155.92%",
                width: "101.07%",
                left: ".02%",
                top: "-3.09%",
                transform: "scaleX(-1)",
              }
        }
        priority
        sizes="100vw"
      />
      <div className="company-hero-shade" />
      <SectionWrapper innerClassName="company-container">
        <div className="company-hero-copy">
          <p className="company-eyebrow">{eyebrow}</p>
          <h1>{page?.content?.heading || title}</h1>
          <div className="company-hero-rule" />
          <p className="company-hero-description">{page?.content?.intro || description}</p>
          {children}
        </div>
      </SectionWrapper>
      <span className="company-watermark" aria-hidden="true" />
    </section>
  );
}
export function CompanyNewsletter() {
  return (
    <SectionWrapper className="company-newsletter">
      <div className="company-newsletter-inner">
        <NewsletterContent
          title={
            <>
              Your Next Story
              <br />
              Could Start Here
            </>
          }
        />
      </div>
    </SectionWrapper>
  );
}
