"use client";
import { homeImageFile } from '@/src/data/homeImageFile';
import { useSite } from "@/src/components/SiteProvider";
import Link from "next/link";
import { MainLayout } from "@/src/layouts/MainLayout";
import { SectionWrapper } from "@/src/layouts/SectionWrapper";
import { ImageCard } from "@/src/components/ImageCard";
import { Advertisement, useAdvertisementsEnabled } from "@/src/components/Advertisement";
import { CompanyHero, CompanyNewsletter } from "./CompanySections";
import "@/src/styles/company-pages.css";
const disciplines = [
  "Photographers",
  "Filmmakers",
  "Stylists",
  "Illustrators",
  "Designers",
  "Makeup Artists",
  "Art Directors",
  "Creative Producers",
];
export function CareerPage() {
  const adsEnabled = useAdvertisementsEnabled();
  const site = useSite();
  return (
    <MainLayout>
      {() => (
        <div className="company-page career-page">
          <CompanyHero
            kind="career"
            eyebrow="Careers & Contributors"
            title={"Make Something\nWorth Keeping"}
            description="WORLDLANE is built by people who believe the best work comes from those who care deeply about craft, vision, and collaboration."
          />
          {!!site?.jobs.length && <SectionWrapper className="career-opportunities" innerClassName="company-container"><h2>Open Opportunities</h2>{site.jobs.map(job => <article key={job.id}><h3>{job.title}</h3><p>{job.description}</p><p>{job.fields.location} · {job.fields.type} · Apply by {job.fields.deadline}</p><Link className="company-button" href={`/contact?department=${encodeURIComponent(`Career: ${job.title}`)}`}>Apply</Link></article>)}</SectionWrapper>}
          <SectionWrapper
            className="career-work"
            innerClassName="company-container"
          >
            <div className="career-grid">
              <div>
                <h2>We work with</h2>
                <ol>
                  {disciplines.map((discipline, i) => (
                    <li key={discipline}>
                      <span>{String(i + 1).padStart(2, "0")}</span>
                      {discipline}
                    </li>
                  ))}
                </ol>
              </div>
              <div className="career-work-copy">
                <ImageCard
                  src="/images/home/09190.webp"
                  alt="Creative collaborators working together in a studio"
                  className="career-work-image"
                  aspectRatio="auto"
                />
                <p>
                  Every project at WORLDLANE starts with a point of view. We
                  collaborate with artists and makers who bring a distinct
                  perspective to their discipline. Writers, photographers,
                  filmmakers, stylists, and other creative professionals are
                  welcome to introduce themselves and share selected portfolio
                  work. We review every submission.
                </p>
              </div>
            </div>
          </SectionWrapper>
          <SectionWrapper
            className="career-create"
            innerClassName="company-container"
          >
            <div className="career-grid">
              <div className="career-collage">
                {["7ff62", "c5788", "5dfc2", "da245"].map((image, i) => (
                  <ImageCard
                    key={image}
                    src={'/images/home/' + homeImageFile(image)}
                    alt={
                      [
                        "Jewellery details",
                        "WORLDLANE cover personality",
                        "Contemporary fashion portrait",
                        "Fashion editorial silhouette",
                      ][i]
                    }
                    aspectRatio="auto"
                  />
                ))}
              </div>
              <div className="career-create-copy">
                <h2>Create With Us</h2>
                <h3>
                  If you believe your skills could contribute to WORLDLANE, we want
                  to hear from you.
                </h3>
                <p>
                  Send us your portfolio and tell us what you would like to
                  create. The most interesting collaborations often come from
                  unexpected places.
                </p>
                <Link
                  href="/contact?department=Contributors"
                  className="company-button"
                >
                  Share Your Information
                </Link>
              </div>
            </div>
          </SectionWrapper>
          {adsEnabled && <SectionWrapper
            className="company-showcase"
            innerClassName="company-container"
          >
            <Advertisement label small />
          </SectionWrapper>}
          <CompanyNewsletter />
        </div>
      )}
    </MainLayout>
  );
}
