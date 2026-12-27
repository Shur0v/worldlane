"use client";
import { useState } from "react";
import Link from "next/link";
export function ContactForm({
  initialDepartment = "", article = "",
}: {
  initialDepartment?: string; article?: string;
}) {
  const [department, setDepartment] = useState(initialDepartment);
  const [draft, setDraft] = useState("");
  return (
    <form
      className="company-form contact-form"
      onChange={() => setDraft("")}
      onSubmit={(e) => {
        e.preventDefault();
        setDraft("Message preview complete. This demo sends no messages.");
      }}
    >
      <div className="company-form-grid">
        <label>
          Name
          <input
            name="name"
            autoComplete="name"
            placeholder="Jane"
            required
            maxLength={120}
          />
        </label>
        <label>
          Email
          <input
            name="email"
            type="email"
            autoComplete="email"
            placeholder="Jane"
            required
            maxLength={254}
          />
        </label>
        <label>
          Subject
          <input defaultValue={article ? "Correction for "+article.slice(0,175) : ""} name="subject" placeholder="Jane" required maxLength={200} />
        </label>
        <label>
          Department
          <input
            name="department"
            placeholder="Jane"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            required
            maxLength={120}
          />
        </label>
      </div>
      <label>
        Message
        <textarea
          name="message"
          placeholder="Write your thought here..."
          required
          maxLength={10000}
        />
      </label>
      <button className="company-button" type="submit">
        Send Message
      </button>
      {draft && (
        <p className="company-form-status" role="status">
          {draft}
        </p>
      )}
    </form>
  );
}
export const subscriptionInterests = [
  "Fashion",
  "Beauty",
  "Culture",
  "Lifestyle",
  "People & Voices",
  "Weddings",
  "Magazine",
  "Video",
  "Stories",
];
export function SubscriptionForm() {
  const [complete, setComplete] = useState(false);
  return (
    <form
      className="company-form subscription-form"
      onChange={() => setComplete(false)}
      onSubmit={(e) => {
        e.preventDefault();
        setComplete(true);
      }}
    >
      <div className="company-form-grid">
        <label>
          Full Name
          <input
            name="name"
            placeholder="Your full name"
            autoComplete="name"
            required
            maxLength={120}
          />
        </label>
        <label>
          Email
          <input
            name="email"
            type="email"
            placeholder="Give your email address"
            autoComplete="email"
            required
            maxLength={254}
          />
        </label>
      </div>
      <fieldset>
        <legend>What Would You Like To Read?</legend>
        <div className="subscription-interests">
          {subscriptionInterests.map((interest) => (
            <label key={interest}>
              <input type="checkbox" name="interests" value={interest} />
              {interest}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="subscription-consent">
        <label>
          <input name="consent" type="checkbox" required />I agree to receive
          emails from WORLDLANE. I can unsubscribe at any time.
        </label>
        <label>
          <input name="terms" type="checkbox" required />
          <span>
            By subscribing, I agree to WORLDLANE{" "}
            <Link href="/contact?department=Privacy">Privacy Policy</Link> and{" "}
            <Link href="/contact?department=Terms">Terms</Link>.
          </span>
        </label>
      </div>
      <button className="company-button">Subscribe Free</button>
      {complete && (
        <p className="company-form-status" role="status">
          Subscription preview complete. This demo sends no emails.
        </p>
      )}
    </form>
  );
}
