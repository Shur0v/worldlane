"use client";
import { useEffect, useRef, useState } from "react";
import { DesignIcon } from "./DesignIcon";
import {
  STORY_CATEGORIES,
  validateSubmission,
  validateImages,
} from "@/src/utils/submissionValidation";
const DRAFT_KEY = "icona-story-draft-v1";
function textFields(data: FormData) {
  return Object.fromEntries(
    [...data.entries()].filter(
      (entry): entry is [string, string] => typeof entry[1] === "string",
    ),
  );
}
export function SubmissionForm({ kind }: { kind: "story" | "advertising" }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState<
    "idle" | "success" | "error" | "draft"
  >("idle");
  const [feedback, setFeedback] = useState("");
  useEffect(() => {
    if (kind !== "story") return;
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const draft = JSON.parse(raw);
      if (!draft || typeof draft !== "object") return;
      for (const [name, value] of Object.entries(draft)) {
        const field = formRef.current?.elements.namedItem(name);
        if (field instanceof HTMLInputElement && field.type === "checkbox")
          field.checked = value === "on";
        else if (
          (field instanceof HTMLInputElement && field.type !== "file") ||
          field instanceof HTMLTextAreaElement ||
          field instanceof HTMLSelectElement
        )
          field.value = typeof value === "string" ? value : "";
      }
    } catch {
      /* Leave the form usable when browser storage is unavailable. */
    }
  }, [kind]);
  const addImages = (newFiles: File[]) => {
    const combined = [...files, ...newFiles].filter(
      (file, i, all) =>
        all.findIndex(
          (other) =>
            other.name === file.name &&
            other.size === file.size &&
            other.lastModified === file.lastModified,
        ) === i,
    );
    const error = validateImages(combined);
    if (error) {
      setFeedback(error);
      setStatus("error");
      return;
    }
    setFiles(combined);
    setStatus("idle");
  };
  const saveDraft = () => {
    if (!formRef.current) return;
    try {
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify(textFields(new FormData(formRef.current))),
      );
      setFeedback(
        "Draft saved on this device. Reattach cover images when you return.",
      );
      setStatus("draft");
    } catch {
      setFeedback(
        "Your browser could not save this draft. Please keep a copy of your story.",
      );
      setStatus("error");
    }
  };
  return (
    <form
      ref={formRef}
      className={`company-form submission-form submission-form--${kind}`}
      onChange={() => setStatus("idle")}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const validation =
          validateSubmission(textFields(data), kind) || validateImages(files);
        if (validation) {
          setFeedback(validation);
          setStatus("error");
          return;
        }
        setFeedback(kind === "story" ? "Story preview complete. This demo sends no submissions." : "Advertising request preview complete. This demo sends no requests.");
        setStatus("success");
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
          Email Address
          <input
            name="email"
            placeholder="name@example.com"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
          />
        </label>
        {kind === "story" && (
          <>
            <label>
              Phone Number
              <input
                name="phone"
                placeholder="Optional"
                type="tel"
                autoComplete="tel"
                maxLength={40}
              />
            </label>
            <label>
              City / Country
              <input
                name="city"
                placeholder="Where are you based?"
                autoComplete="address-level2"
                required
                maxLength={120}
              />
            </label>
            <label>
              Story Title
              <input
                name="title"
                placeholder="Give your story a clear title"
                required
                maxLength={200}
              />
            </label>
            <label>
              Category
              <span className="submission-select">
                <select
                  name="category"
                  aria-label="Category"
                  defaultValue=""
                  required
                >
                  <option value="" disabled>
                    Select category
                  </option>
                  {STORY_CATEGORIES.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
                <span aria-hidden="true">
                  <DesignIcon name="f540b" />
                </span>
              </span>
            </label>
            <label className="submission-bio">
              Short Bio
              <input
                name="bio"
                placeholder="One or two lines about you"
                maxLength={1000}
              />
            </label>
          </>
        )}
      </div>
      <label className="submission-message">
        Message
        <textarea
          name="message"
          aria-label="Message"
          aria-describedby={`submission-${kind}-word-hint`}
          placeholder={
            kind === "story"
              ? "Write or paste your story here..."
              : "Describe us about the advertise and your target"
          }
          required
          maxLength={25000}
        />
        <span
          id={`submission-${kind}-word-hint`}
          className="submission-word-hint"
        >
          500–2,000 words.
        </span>
      </label>
      {kind === "story" && (
        <div className="submission-uploads">
          <span>Upload Cover Picture</span>
          <label
            className="submission-dropzone"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              addImages([...e.dataTransfer.files]);
            }}
          >
            <input
              type="file"
              name="images"
              aria-label="Upload cover pictures"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="sr-only"
              onChange={(e) => {
                e.stopPropagation();
                addImages([...(e.target.files || [])]);
                e.target.value = "";
              }}
            />
            <span className="submission-upload-icon">
              <DesignIcon name="3f9c5" />
            </span>
            <strong>Drop files here or click to upload</strong>
            <span>
              JPG, PNG or WEBP · Up to 10 MB each · You may upload up to 5
              images
            </span>
          </label>
          {files.length > 0 && (
            <ul className="submission-file-list">
              {files.map((file, i) => (
                <li key={`${file.name}-${file.lastModified}`}>
                  <span>{file.name}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${file.name}`}
                    onClick={() => {
                      setFiles(files.filter((_, j) => j !== i));
                      setStatus("idle");
                    }}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      <fieldset className="submission-confirmations">
        <legend>Before you submit</legend>
        {kind === "story" && (
          <>
            <label>
              <input name="original" type="checkbox" required />I confirm this
              is my original work or I have permission to submit it.
            </label>
            <label>
              <input name="editing" type="checkbox" required />I give WORLDLANE
              permission to edit my submission for clarity, length and style.
            </label>
            <label>
              <input name="publication" type="checkbox" required />I understand
              submission does not guarantee publication.
            </label>
          </>
        )}
        <label>
          <input name="terms" type="checkbox" required />I agree to WORLDLANE’s
          Submission Terms and Privacy Policy.
        </label>
      </fieldset>
      <div className="submission-actions">
        {kind === "story" && (
          <button
            className="submission-draft-button"
            type="button"
            onClick={saveDraft}
          >
            Save As Draft
          </button>
        )}
        <button
          className="company-button"
          disabled={status === "success"}
        >
          {status === "success" ? "Preview Complete" : kind === "story" ? "Submit Story" : "Submit Request"}
        </button>
      </div>
      {status !== "idle" && (
        <p
          className="company-form-status"
          role={status === "error" ? "alert" : "status"}
        >
          {feedback}
        </p>
      )}
    </form>
  );
}
