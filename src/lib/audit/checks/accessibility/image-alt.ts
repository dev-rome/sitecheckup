import { cannotTell, type Check } from "@/lib/audit/checks/check";
import type { Selection } from "@/lib/audit/page/element-text";
import { isHidden } from "@/lib/audit/page/hidden";

/** A short name for an image in the evidence: its file name, else "an image". */
function imageName(img: Selection): string {
  const src = img.attr("src") ?? "";
  const file = src.split(/[?#]/)[0].split("/").pop();
  return file ? `“${decodeURIComponent(file).slice(0, 40)}”` : "an image";
}

/**
 * Does every image have a text description (WCAG 1.1.1)? An image passes with
 * any `alt`, including `alt=""`, which correctly marks a decorative image, or
 * with an `aria-label`/`aria-labelledby`/`title`. Hidden images, and images
 * marked decorative with role="presentation" or "none", are skipped.
 */
export const imageAlt: Check = {
  id: "image-alt",
  name: "Images are described",
  category: "accessibility",
  source: "our-check",
  run(page) {
    const images = page
      .$('img, input[type="image" i]')
      .toArray()
      .map((node) => page.$(node))
      .filter(
        (img) =>
          !isHidden(img) &&
          !/^(presentation|none)$/i.test(img.attr("role") ?? ""),
      );
    const missing = images.filter(
      (img) =>
        img.attr("alt") === undefined &&
        !img.attr("aria-label")?.trim() &&
        !img.attr("aria-labelledby") &&
        !img.attr("title")?.trim(),
    );

    if (images.length === 0 && page.scriptBuilt) {
      return cannotTell(
        "This page shows its content using scripts, which we don’t run.",
      );
    }
    if (missing.length === 0) {
      return {
        status: "passed",
        title: "Images have descriptions",
        details:
          images.length === 0
            ? "There are no images on the page."
            : images.length === 1
              ? "The one image has a description or is marked decorative."
              : `All ${images.length} images have a description or are marked decorative.`,
      };
    }
    const count = missing.length;
    return {
      status: "serious",
      title: `${count} image${count === 1 ? " has" : "s have"} no description`,
      meaning:
        "Blind visitors using screen readers hear nothing (or a file name) where these images are.",
      fix: 'Add a short description (alt text) to each image, or alt="" if it’s only decoration.',
      details: `Missing: ${missing.slice(0, 5).map(imageName).join(", ")}${count > 5 ? ` and ${count - 5} more` : ""}.`,
    };
  },
};
