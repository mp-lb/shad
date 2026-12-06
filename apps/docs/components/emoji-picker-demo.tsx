"use client";

import * as React from "react";

import { EmojiPicker } from "../../../registry/emoji-picker/emoji-picker";
import { isSingleEmoji } from "../../../registry/emoji-picker/is-single-emoji";

const samples = ["🚀", "👍🏽", "👩‍💻", "🇦🇺", "1️⃣", "🚀🚀", "abc", ":)"];

export function EmojiPickerDemo() {
  const [emoji, setEmoji] = React.useState("🚀");
  const [optional, setOptional] = React.useState("");

  return (
    <div className="flex flex-col gap-6 rounded-lg border p-6">
      <div className="flex flex-wrap items-end gap-6">
        <label className="flex flex-col gap-1">
          <span className="text-xs font-medium text-muted-foreground">
            Emoji
          </span>
          <EmojiPicker size="lg" value={emoji} onChange={setEmoji} />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs font-medium text-muted-foreground">
            Optional (clearable)
          </span>
          <EmojiPicker
            clearable
            placeholder="＋"
            value={optional}
            onChange={setOptional}
          />
        </label>
        <EmojiPicker disabled size="sm" value="🔒" onChange={() => {}} />
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium text-muted-foreground">
          isSingleEmoji
        </span>
        <div className="flex flex-wrap gap-2">
          {samples.map((sample) => (
            <code
              key={sample}
              className="rounded-md border px-2 py-1 font-mono text-sm"
            >
              {sample} → {String(isSingleEmoji(sample))}
            </code>
          ))}
        </div>
      </div>
    </div>
  );
}
