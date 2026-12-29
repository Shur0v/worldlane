"use client";
import { homeImageFile } from '@/src/data/homeImageFile';
import { ImageCard } from "@/src/components/ImageCard";
export function SubmissionPhotoPair() {
  return (
    <div className="submission-photo-pair">
      {["1f6a5", "fc216"].map((image, i) => (
        <div className="submission-photo-slot" key={image}>
          <ImageCard imageSection="submission-photos"
            src={'/images/home/' + homeImageFile(image)}
            alt={
              i === 0 ? "WORLDLANE fashion stories" : "The WORLDLANE creative community"
            }
            aspectRatio="auto"
            crop={
              i === 0
                ? {
                    height: "110.47%",
                    width: "100%",
                    left: "-.06%",
                    top: "-.05%",
                  }
                : undefined
            }
          />
          <span className="submission-pair-watermark" aria-hidden="true" />
        </div>
      ))}
    </div>
  );
}
export function SubmissionFeaturePhoto() {
  return (
    <div className="submission-feature-photo">
      <ImageCard imageSection="submission-photos"
        src="/images/home/80ac6.webp"
        alt="WORLDLANE style and beauty editorial"
        aspectRatio="auto"
        crop={{
          height: "257.78%",
          width: "100%",
          left: "-.01%",
          top: "-7.18%",
        }}
      />
      <span className="submission-photo-watermark" aria-hidden="true" />
    </div>
  );
}
export function SubmissionSteps({
  items,
  columns = 3,
}: {
  items: { title: string; copy: string }[];
  columns?: 3 | 4;
}) {
  return (
    <div className={`submission-steps submission-steps--${columns}`}>
      {items.map(({ title, copy }, i) => (
        <article key={title}>
          <span>{String(i + 1).padStart(2, "0")}</span>
          <h3>{title}</h3>
          <p>{copy}</p>
        </article>
      ))}
    </div>
  );
}
export function SubmissionHeading({
  title,
  subtitle,
  description,
}: {
  title: string;
  subtitle?: string;
  description?: string;
}) {
  return (
    <div className="submission-heading">
      <h2>{title}</h2>
      {subtitle && <h3>{subtitle}</h3>}
      {description && <p>{description}</p>}
    </div>
  );
}
