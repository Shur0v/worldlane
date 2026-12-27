"use client";
import { MainLayout } from "@/src/layouts/MainLayout";
import { SectionWrapper } from "@/src/layouts/SectionWrapper";
import {
  Advertisement,
  AdvertisementSection,
} from "@/src/components/Advertisement";
import { SubmissionForm } from "@/src/components/SubmissionForm";
import { CompanyHero } from "./CompanySections";
import { NewsletterSection } from "./NewsletterSection";
import {
  SubmissionPhotoPair,
  SubmissionFeaturePhoto,
  SubmissionSteps,
  SubmissionHeading,
} from "./SubmissionSections";
import "@/src/styles/company-pages.css";
import "@/src/styles/submission-pages.css";
const steps = [
  [
    "Choose placement",
    "Select a section, position, device preference and campaign dates.",
  ],
  [
    "Build your campaign",
    "Add brand details, creative, destination link and call-to-action.",
  ],
  [
    "Preview & submit",
    "Review how your ad will appear, then submit it for WORLDLANE approval.",
  ],
  [
    "WORLDLANE review",
    "Our team checks creative quality, policy compliance and availability.",
  ],
  [
    "Confirm & schedule",
    "Complete payment or booking requirements and lock approved dates.",
  ],
  [
    "Go live & track",
    "The campaign publishes automatically and performance can be monitored.",
  ],
].map(([title, copy]) => ({ title, copy }));
const contexts = [
  ["Fashion", "Reach style-led audiences"],
  ["Beauty", "Beauty and wellness environments"],
  ["Culture", "Arts, ideas and cultural coverage"],
  ["Lifestyle", "High-visibility homepage placements"],
  ["Weddings", "Reach style-led audiences"],
  ["Magazine", "Beauty and wellness environments"],
  ["Video", "Video-first placements"],
  ["Stories", "Story-driven editorial pages"],
];
const accepted = [
  "Accurate, transparent brand messaging",
  "High-quality creative assets",
  "Relevant and functioning destination links",
  "Content that respects copyright and trademarks",
  "Campaigns compliant with applicable laws",
];
const rejected = [
  "Illegal, fraudulent or deceptive offers",
  "Hate, harassment or discriminatory content",
  "Explicit or inappropriate sexual content",
  "Malicious links, unsafe downloads or impersonation",
  "Creative that risks audience trust or brand safety",
];
const requirements = [
  "Use high-resolution JPG, PNG, WEBP or supported MP4",
  "Follow the exact dimensions shown for your selected placement",
  "Keep text readable and avoid misleading interface elements",
  "Use a relevant destination URL and clear call-to-action",
  "Optimize creative for desktop, tablet and mobile where required",
];
const workflow =
  "From idea to live campaign, a simple, managed workflow gives advertisers control while keeping WORLDLANE’s editorial standards protected.";
export function AdvertizePage() {
  return (
    <MainLayout>
      {() => (
        <div className="company-page submission-page advertize-page">
          <AdvertisementSection wrapperClassName="submission-top-showcase" />
          <CompanyHero
            kind="advertize"
            eyebrow="ADVERTISE WITH WORLDLANE"
            title={
              "Where influential\nbrands meet a culture-\nforward audience."
            }
            description="Premium digital advertising across fashion, beauty, culture, lifestyle, weddings, video and editorial stories — with placements designed to feel intentional, relevant and beautifully integrated."
          >
            <div className="advertize-hero-actions">
              <a href="#advertising-request" className="company-button">
                Create
              </a>
              <a href="#advertising-options">View Options</a>
            </div>
          </CompanyHero>
          <SectionWrapper
            id="advertising-request"
            className="submission-form-section advertising-form-section"
          >
            <h2>Send Advertise Request</h2>
            <SubmissionForm kind="advertising" />
          </SectionWrapper>
          <SectionWrapper
            className="submission-body"
            innerClassName="submission-container"
          >
            <SubmissionHeading
              title="Advertise Your Business"
              description={workflow}
            />
            <SubmissionSteps items={steps} />
            <SubmissionPhotoPair />
            <div id="advertising-options">
              <SubmissionHeading
                title="Choose the Context That Fits Your Brand"
                description="Available inventory can include premium banners, in-content placements and category-specific positions."
              />
              <div className="advertising-contexts">
                {contexts.map(([title, copy]) => (
                  <article key={title}>
                    <h3>{title}</h3>
                    <p>{copy}</p>
                  </article>
                ))}
              </div>
            </div>
            <Advertisement label small />
            <div className="advertising-policy">
              <SubmissionHeading
                title="Advertising Policy"
                subtitle="Clear standards. Better advertising."
                description="All advertising is reviewed before publication. WORLDLANE may request changes, reject creative, or pause a live campaign when needed."
              />
              <div className="advertising-policy-grid">
                {[
                  ["We accept", accepted],
                  ["We do not accept", rejected],
                ].map(([title, list]) => (
                  <div key={title as string}>
                    <h3>{title}</h3>
                    <ul>
                      {(list as string[]).map((text) => (
                        <li key={text}>{text}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
            <SubmissionFeaturePhoto />
            <div className="advertising-requirements">
              <SubmissionHeading
                title="Advertise Your Business"
                description={workflow}
              />
              <ol>
                {requirements.map((text, i) => (
                  <li key={text}>
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    <p>{text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </SectionWrapper>
          <AdvertisementSection compact wrapperClassName="submission-bottom-showcase" />
          <div className="submission-newsletter">
            <NewsletterSection />
          </div>
        </div>
      )}
    </MainLayout>
  );
}
