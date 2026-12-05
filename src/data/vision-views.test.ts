import { describe, expect, it } from "vitest";
import { generalViews, joeViews } from "./vision-views";

const withoutNotes = (views: typeof joeViews) =>
  views.map(({ id, label, filter }) => ({ id, label, filter }));

describe("vision views", () => {
  it("shows the same five views, in the same order, for Joe and a real site", () => {
    expect(withoutNotes(generalViews)).toEqual(withoutNotes(joeViews));
    expect(generalViews).toHaveLength(5);
    expect(generalViews[0].filter).toBe("none");
  });

  it("gives every view a note", () => {
    for (const { note } of [...joeViews, ...generalViews]) {
      expect(note.trim()).not.toBe("");
    }
  });

  it("says nothing about what's on a real site, which we haven't looked at", () => {
    for (const { note } of generalViews) {
      expect(note).not.toMatch(/joe|button|your/i);
    }
  });
});
