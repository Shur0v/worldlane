"use client";
import { MainLayout } from "@/src/layouts/MainLayout";
import { SectionWrapper } from "@/src/layouts/SectionWrapper";
import { ImageCard } from "@/src/components/ImageCard";
import {
  AdvertisementSection,
  Advertisement,
} from "@/src/components/Advertisement";
import { SubscriptionForm } from "@/src/components/CompanyForms";
import { CompanyHero } from "./CompanySections";
import { NewsletterSection } from "./NewsletterSection";
import "@/src/styles/company-pages.css";
const benefits = [
  [
    "The Essential Edit",
    "The strongest stories from Fashion, Beauty, Culture, Lifestyle and WORLDLANE People — selected by our editors.",
  ],
  [
    "Made for Your Inbox",
    "A concise edition designed to be read, saved and returned to — not another stream of notifications.",
  ],
  [
    "First to Know",
    "New magazine issues, special projects, events & selected WORLDLANE announcements before they appear elsewhere.",
  ],
];
const promises = [
  ["No Paywall", "Every WORLDLANE story will be freely accessible."],
  ["No Spam", "Only the editions and updates you choose."],
  ["One Click Out", "Unsubscribe, whenever you like."],
];
const questions = [
  [
    "Is WORLDLANE subscription paid?",
    "No. WORLDLANE is free to read and the newsletter is free to receive.",
  ],
  [
    "How often will I get emails?",
    "The WORLDLANE Weekly is sent every Thursday, with an option for major updates only.",
  ],
  [
    "Can I change my interests later?",
    "Yes, you can update your email preferences via the link in any WORLDLANE email.",
  ],
  [
    "Will my email be shared?",
    "Your contact info is only for WORLDLANE communications and subscriptions.",
  ],
];
export function SubscriptionPage() {
  return (
    <MainLayout>
      {() => (
        <div className="company-page subscription-page">
          <AdvertisementSection wrapperClassName="subscription-top-showcase" />
          <CompanyHero
            kind="subscription"
            eyebrow="ADVERTISE WITH WORLDLANE"
            title="The week in culture, style, people and ideas."
            description="A considered selection of WORLDLANE stories delivered to your inbox. No paywall, no noise — just the stories worth making time for."
          >
            <p className="subscription-free-label">Free · Cancel Anytime</p>
          </CompanyHero>
          <SectionWrapper
            className="subscription-content"
            innerClassName="subscription-container"
          >
            <div className="subscription-block">
              <h2>Why Subscribe</h2>
              <p>A quieter way to keep up.</p>
            </div>
            <div className="subscription-benefits">
              {benefits.map(([title, text], i) => (
                <div key={title}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              ))}
            </div>
            <div className="subscription-photo-pair">
              <div className="subscription-photo-slot">
                <ImageCard
                  src="/images/home/1f6a5.webp"
                  alt="WORLDLANE fashion stories"
                  aspectRatio="auto"
                  crop={{
                    height: "110.47%",
                    width: "100%",
                    left: "-.06%",
                    top: "-.05%",
                  }}
                />
                <span
                  className="subscription-pair-watermark"
                  aria-hidden="true"
                />
              </div>
              <div className="subscription-photo-slot">
                <ImageCard
                  src="/images/home/fc216.webp"
                  alt="The WORLDLANE creative community"
                  aspectRatio="auto"
                />
                <span
                  className="subscription-pair-watermark"
                  aria-hidden="true"
                />
              </div>
            </div>
            <div className="subscription-signup">
              <h2>Make WORLDLANE Yours</h2>
              <SubscriptionForm />
            </div>
            <Advertisement className="subscription-inline-showcase" label small />
            <div className="subscription-block">
              <h2>Free to Subscribe</h2>
              <p>
                WORLDLANE does not sell access to its journalism. Subscription
                simply brings our editorial work to you in a more considered
                format.
              </p>
              <div className="subscription-promises">
                {promises.map(([title, text]) => (
                  <div key={title}>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="subscription-feature-photo">
              <ImageCard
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
              <span className="company-watermark" aria-hidden="true" />
            </div>
            <div className="subscription-questions">
              <h2>Questions</h2>
              <p>
                From idea to live campaign, a simple, managed workflow gives
                advertisers control while keeping WORLDLANE’s editorial standards
                protected.
              </p>
              <div>
                {questions.map(([question, answer]) => (
                  <article key={question}>
                    <h3>{question}</h3>
                    <p>{answer}</p>
                  </article>
                ))}
              </div>
            </div>
          </SectionWrapper>
          <AdvertisementSection compact wrapperClassName="subscription-bottom-showcase" />
          <NewsletterSection />
        </div>
      )}
    </MainLayout>
  );
}
