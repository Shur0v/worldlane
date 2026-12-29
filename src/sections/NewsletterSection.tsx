"use client";
import React from "react";
import Image from "next/image";
import { SectionWrapper } from "@/src/layouts/SectionWrapper";
import { NewsletterBox } from "@/src/components/NewsletterBox";
import { ImageCard } from "@/src/components/ImageCard";
import { useSite } from '@/src/components/SiteProvider';
export function NewsletterSection({ preview = false }: { preview?: boolean } = {}) {
  return (
    <SectionWrapper
      id={preview ? undefined : "subscribe"}
      className="editorial-section newsletter-section"
    >
      <NewsletterContent />
    </SectionWrapper>
  );
}

export function NewsletterContent({
  title = "Get the latest stories from Worldlane",
}: {
  title?: React.ReactNode;
}) {
  const site = useSite();
  return (
    <div className="newsletter-grid">
      <div className="newsletter-art">
        <ImageCard
          src="/images/home/9cd24.webp"
          alt="A gallery wall of fashion and editorial photography"
          aspectRatio="auto"
          className="newsletter-image"
          sizes="(max-width: 767px) 100vw, (max-width: 1364px) 40vw, 520px"
          imageSection="newsletter"
          useFrame={false}
        />
        <Image className="newsletter-wordmark" src="/images/branding/worldlane-logo.svg"
          width={136} height={36} alt="Worldlane" />
      </div>
      <div className="newsletter-copy">
        <div className="newsletter-label">Weekly newsletter</div>
        <h2>{site?.settings.newsletterTitle || title}</h2>
        <p>
          Receive practical guides, destination updates and new resources for your next move abroad.
        </p>
        <NewsletterBox />
      </div>
    </div>
  );
}
