"use client";
import { MainLayout } from "@/src/layouts/MainLayout";
import { SectionWrapper } from "@/src/layouts/SectionWrapper";
import { Advertisement } from "@/src/components/Advertisement";
import { SubmissionForm } from "@/src/components/SubmissionForm";
import { CompanyHero, CompanyNewsletter } from "./CompanySections";
import {
  SubmissionHeading,
  SubmissionSteps,
  SubmissionPhotoPair,
} from "./SubmissionSections";
import "@/src/styles/company-pages.css";
import "@/src/styles/submission-pages.css";
const steps = [
  ["Submission received", "You will receive a confirmation after submitting."],
  [
    "Editorial review",
    "Our editors assess the story and supporting materials.",
  ],
  [
    "We may contact you",
    "We may request edits, clarification or additional assets.",
  ],
  [
    "Publication decision",
    "If selected, we will confirm next steps and publishing details.",
  ],
].map(([title, copy]) => ({ title, copy }));
const guidelines = [
  [
    "Be original",
    "Your submission should be your own work and not copied from another publication.",
  ],
  [
    "Be specific",
    "Strong stories use real details, lived experience, examples and a clear perspective.",
  ],
  [
    "Be respectful",
    "Avoid hate, harassment, defamation, misinformation or invasive personal information.",
  ],
  [
    "Use quality media",
    "Only upload images you own or have the right to share with WORLDLANE.",
  ],
];
export function SubmitStoryPage() {
  return (
    <MainLayout>
      {() => (
        <div className="company-page submission-page submit-story-page">
          <CompanyHero
            kind="submit-story"
            eyebrow="Contact Us"
            title={"Have a story\nworth telling?"}
            description="WORLDLANE welcomes original stories, personal perspectives and compelling ideas across fashion, beauty, culture, lifestyle, weddings, people and contemporary life."
          />
          <SectionWrapper
            className="submission-form-section"
            innerClassName="submission-container"
          >
            <h2>Tell Us Your Story</h2>
            <SubmissionForm kind="story" />
          </SectionWrapper>
          <SectionWrapper
            className="submission-body"
            innerClassName="submission-container"
          >
            <SubmissionHeading
              title="What Happens Next"
              subtitle="Your story goes through a thoughtful editorial review."
              description="Our team reviews every submission for fit, originality, clarity and editorial standards."
            />
            <SubmissionSteps items={steps} columns={4} />
            <SubmissionPhotoPair />
            <div className="submission-guidelines">
              <SubmissionHeading
                title="Submission Guidelines"
                subtitle="What makes a strong WORLDLANE story?"
                description="We look for original, specific and well-told stories with a clear point of view."
              />
              <div className="submission-guidelines-grid">
                {guidelines.map(([title, copy]) => (
                  <article key={title}>
                    <h3>{title}</h3>
                    <p>{copy}</p>
                  </article>
                ))}
              </div>
            </div>
            <Advertisement label small />
          </SectionWrapper>
          <CompanyNewsletter />
        </div>
      )}
    </MainLayout>
  );
}
