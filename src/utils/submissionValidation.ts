export const STORY_CATEGORIES = [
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
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export function wordCount(value: string) {
  return value.trim() ? value.trim().split(/\s+/u).length : 0;
}
export function validateSubmission(
  fields: Record<string, string>,
  kind: "story" | "advertising",
): string | null {
  if (!fields.name?.trim() || fields.name.length > 120)
    return "Please enter your full name (up to 120 characters).";
  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email || "") ||
    fields.email.length > 254
  )
    return "Please enter a valid email address.";
  if (
    (fields.message?.length || 0) > 25000 ||
    wordCount(fields.message || "") < 500 ||
    wordCount(fields.message || "") > 2000
  )
    return "Please write between 500 and 2,000 words.";
  if (fields.terms !== "on")
    return "Please agree to the submission terms and privacy policy.";
  if (kind === "story") {
    if (!fields.city?.trim() || fields.city.length > 120)
      return "Please enter your city or country.";
    if (!fields.title?.trim() || fields.title.length > 200)
      return "Please enter a story title (up to 200 characters).";
    if (!STORY_CATEGORIES.includes(fields.category))
      return "Please select a story category.";
    if ((fields.phone?.length || 0) > 40 || (fields.bio?.length || 0) > 1000)
      return "Please shorten your phone number or short bio.";
    if (
      ["original", "editing", "publication"].some((key) => fields[key] !== "on")
    )
      return "Please confirm each item before submitting your story.";
  }
  return null;
}
export function validateImages(
  files: { size: number; type: string }[],
): string | null {
  if (files.length > 5) return "You may upload up to 5 cover images.";
  if (files.some((file) => !IMAGE_TYPES.includes(file.type)))
    return "Please choose JPG, PNG or WEBP images.";
  if (files.some((file) => file.size <= 0 || file.size > MAX_IMAGE_BYTES))
    return "Each image must be non-empty and no larger than 10 MB.";
  return null;
}
