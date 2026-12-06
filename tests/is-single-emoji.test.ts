import assert from "node:assert/strict";
import { test } from "node:test";

import { isSingleEmoji } from "../registry/emoji-picker/is-single-emoji";

test("accepts exactly one emoji of any kind", () => {
  for (const emoji of ["🚀", "📁", "❤️", "👍🏽", "👩‍💻", "👨‍👩‍👧‍👦", "🇦🇺", "1️⃣", "#️⃣", " 🎉 "]) {
    assert.equal(isSingleEmoji(emoji), true, emoji);
  }
});

test("rejects text, several emoji and empty values", () => {
  for (const value of ["", " ", "a", "abc", ":)", "🚀🚀", "🚀 a", "1", "#", "🇦"]) {
    assert.equal(isSingleEmoji(value), false, value);
  }
});
