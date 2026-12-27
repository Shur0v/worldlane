"use client";
import { previewImages } from "@/src/utils/localMedia";
import {
  cloneElement,
  isValidElement,
  useRef,
  useState,
  type ReactNode,
  type ReactElement,
} from "react";
import { DesignIcon } from "./DesignIcon";
import { ImageCard } from "./ImageCard";
import { validateImages } from "@/src/utils/submissionValidation";
import type { AdminImage } from "@/src/utils/adminArticles";
import type { ImageSize } from "@/src/data/imagePositions";

export function AdminField({
  label,
  value,
  onChange,
  placeholder,
  children,
}: {
  label: string;
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  children?: ReactNode;
}) {
  return (
    <label className="admin-field">
      {label}
      {(isValidElement(children) &&
      ["input", "textarea", "select"].includes(String(children.type))
        ? cloneElement(children as ReactElement<{ "aria-label"?: string }>, {
            "aria-label":
              (children.props as { "aria-label"?: string })["aria-label"] ||
              label,
          })
        : children) || (
        <input
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
        />
      )}
    </label>
  );
}
export function AdminTextarea({
  label,
  value,
  onChange,
  hint,
  block = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  block?: boolean;
}) {
  return (
    <div className={`admin-textarea ${block ? "admin-block-description" : ""}`}>
      <label>
        {label}
        <span className="admin-textarea-control">
          <textarea
            aria-label={label}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={
              block
                ? "Type your description here..."
                : "Type your writer here..."
            }
          />
          <span className="admin-resize-icon" aria-hidden="true">
            <DesignIcon name="ab374" />
          </span>
        </span>
      </label>
      {hint && <p>{hint}</p>}
    </div>
  );
}
export function AdminUpload({
  image,
  onChange,
  label,
  cover = false,
  onError,
  index = 0,
  recommended,
  frame,
}: {
  image?: AdminImage | null;
  onChange: (image: AdminImage | null) => void;
  label: string;
  cover?: boolean;
  onError: (message: string) => void;
  index?: number;
  recommended?: ImageSize;
  frame?: ImageSize;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [uploaded, setUploaded] = useState<AdminImage>();
  const receive = async (file?: File) => {
    if (!file) return;
    const invalid = validateImages([file]);
    if (invalid) { onError(invalid); return; }
    try { const [image] = await previewImages([file]); setUploaded(image); onChange(image); }
    catch (error) { onError(error instanceof Error ? error.message : 'Upload failed.'); }
  };
  const crop =
    image?.design === undefined
      ? undefined
      : {
          height: "138.26%",
          width: "100%",
          left:
            image.design === 0
              ? "-1.19%"
              : image.design === 1
                ? "-.07%"
                : "-.11%",
          top:
            image.design === 0
              ? "-2.41%"
              : image.design === 1
                ? "-2.25%"
                : "-2.26%",
        };
  return (
    <div className={cover ? "admin-cover-upload" : "admin-blog-upload"}>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        aria-label={label}
        className="sr-only"
        onChange={(e) => {
          receive(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <div
        className={`admin-upload-slot ${cover ? "admin-cover-slot" : ""} ${image ? "admin-upload-filled" : ""}`}
        style={frame && image ? { height: 'auto', width: 'min(100%, 290px)', aspectRatio: frame.join(' / '), maxHeight: 'none' } : undefined}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          receive(e.dataTransfer.files[0]);
        }}
      >
        {image ? (
          <>
            <ImageCard
              src={image.src}
              alt={image.name}
              aspectRatio="auto"
              crop={crop}
              frame={frame}
            />
            <div
              className={`admin-image-actions ${cover || image.design === 0 || image.design === undefined ? "admin-image-actions-visible" : ""}`}
            >
              <button type="button" onClick={() => input.current?.click()}>
                Replace
              </button>
              <button type="button" onClick={() => onChange(null)}>
                Remove
              </button>
            </div>
          </>
        ) : (
          <button
            type="button"
            className="admin-upload-trigger"
            onClick={() => input.current?.click()}
            aria-label={label}
          >
            <span className={cover ? "admin-cover-icon" : "admin-blog-icon"}>
              <DesignIcon name={cover ? "3f9c5" : "68106"} />
            </span>
            {cover && (
              <>
                <strong>Drop files here or click to upload</strong>
                {recommended && <span className="image-upload-dimensions"><strong>{recommended.join(' × ')} px</strong><span>Recommended · {(frame || recommended).join(':')}</span></span>}
                <span>JPG, PNG or WEBP · Up to 10 MB.</span>
              </>
            )}
          </button>
        )}
      </div>
      {recommended && image && <p className="image-upload-dimensions"><strong>{recommended.join(' × ')} px</strong><span>Recommended · {(frame || recommended).join(':')}</span></p>}
      {image && uploaded?.src === image.src && uploaded.width && uploaded.height && <small>Uploaded {uploaded.width} × {uploaded.height} px
        {frame && Math.abs(uploaded.width * frame[1] / (uploaded.height * frame[0]) - 1) > .005 && ' · Ratio differs. Check the crop above.'}</small>}
      {!cover && <span className="admin-image-caption">image {index + 1}</span>}
    </div>
  );
}
