"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useSite } from "@/src/components/SiteProvider";
import { MainLayout } from "@/src/layouts/MainLayout";
import { SectionWrapper } from "@/src/layouts/SectionWrapper";
import { SocialIcons } from "@/src/components/SocialIcons";
import { ContactForm } from "@/src/components/CompanyForms";
import { CompanyHero, CompanyNewsletter } from "./CompanySections";
import "@/src/styles/company-pages.css";
function DepartmentForm() {
  const params=useSearchParams();
  const article=params.get('article')||'';
  const department = params.get('department')?.slice(0, 120) || '';
  return <ContactForm key={department} initialDepartment={article ? "Editorial" : department} article={article} />;
}

export function ContactPage() {
  const site = useSite();
  return (
    <MainLayout>
      {() => (
        <div className="company-page contact-page">
          <CompanyHero
            kind="contact"
            eyebrow="Contact Us"
            title="Let’s Start A Conversation"
            description="Send a question or flag a correction. Include the original source, the relevant passage and what needs to change. This preview does not send messages."
          />
          <SectionWrapper
            className="contact-content"
            innerClassName="company-container"
          >
            <h2>Submit Your Inquiries</h2>
            <Suspense fallback={<ContactForm />}><DepartmentForm /></Suspense>
            <div className="contact-details">
              <div>
                <h3>Locations</h3>
                <address>
                  Flat 4-A, Road-27, House-99, Block-J, Niketon, Dhaka-1213
                </address>
              </div>
              <div>
                <h3>General Enquiries</h3>
                <p>
                  <a href={`mailto:${site?.settings.email || "hello@worldlane.example"}`}>{site?.settings.email || "hello@worldlane.example"}</a>
                  <br />
                  <a href="tel:+8801553305206">+8801553305206</a>
                </p>
              </div>
              <div>
                <h3>Editorial Enquiries</h3>
                <p>
                  <a href={`mailto:${site?.settings.editorialEmail || "editorial@worldlane.example"}`}>{site?.settings.editorialEmail || "editorial@worldlane.example"}</a>
                  <br />
                  <a href="tel:+8801553305206">+8801553305206</a>
                </p>
              </div>
              <div>
                <h3>Lifestyle</h3>
                <SocialIcons variant="design" />
              </div>
            </div>
          </SectionWrapper>
          <CompanyNewsletter />
        </div>
      )}
    </MainLayout>
  );
}
