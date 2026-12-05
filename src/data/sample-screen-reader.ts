import type { ScreenReaderView } from "@/lib/report";

/**
 * What a screen reader announces on Joe's made-up home page. Plain data, so
 * the page doesn't ship an HTML parser; a test runs the real engine on
 * `JOE_HOME_PAGE` and checks it gives exactly this list.
 */
export const sampleScreenReader: ScreenReaderView = {
  items: [
    { role: "landmark", says: "Banner landmark" },
    { role: "link", says: "Link, Joe’s Plumbing home" },
    { role: "landmark", says: "Navigation landmark, Main menu" },
    { role: "link", says: "Link, Services" },
    { role: "link", says: "Link, Prices" },
    { role: "link", says: "Link, Contact" },
    { role: "landmark", says: "Main landmark" },
    { role: "heading", level: 1, says: "Heading level 1, Same-day repairs" },
    {
      role: "image",
      says: "Image",
      problem: "No description, so a screen reader may read out the file name.",
    },
    { role: "link", says: "Link, 24/7 Emergency" },
    { role: "link", says: "Link, Regular service" },
    {
      role: "heading",
      level: 2,
      says: "Heading level 2, Family owned since 1998",
    },
    {
      role: "image",
      says: "Image",
      problem: "No description, so a screen reader may read out the file name.",
    },
    {
      role: "image",
      says: "Image",
      problem: "No description, so a screen reader may read out the file name.",
    },
    { role: "image", says: "Image, Joe and his team outside the shop" },
    { role: "link", says: "Link, click here" },
    { role: "heading", level: 2, says: "Heading level 2, Recent jobs" },
    {
      role: "image",
      says: "Image",
      problem: "No description, so a screen reader may read out the file name.",
    },
    {
      role: "image",
      says: "Image",
      problem: "No description, so a screen reader may read out the file name.",
    },
    {
      role: "image",
      says: "Image",
      problem: "No description, so a screen reader may read out the file name.",
    },
    {
      role: "image",
      says: "Image",
      problem: "No description, so a screen reader may read out the file name.",
    },
    {
      role: "image",
      says: "Image",
      problem: "No description, so a screen reader may read out the file name.",
    },
    { role: "image", says: "Image, Joe’s Plumbing van" },
    { role: "link", says: "Link, click here" },
    { role: "heading", level: 2, says: "Heading level 2, Get a free estimate" },
    {
      role: "field",
      says: "Edit text, Email",
      problem: "Only a placeholder, which disappears as you type.",
    },
    { role: "button", says: "Button, Send" },
    { role: "landmark", says: "Content info landmark" },
  ],
  more: 0,
};
