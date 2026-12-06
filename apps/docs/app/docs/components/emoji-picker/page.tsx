import { DocsPage } from "fumadocs-ui/layouts/docs/page";

import { EmojiPickerDemo } from "@/components/emoji-picker-demo";
import { PageHeader } from "@/components/page-header";

export default function EmojiPickerPage() {
  return (
    <DocsPage footer={{ enabled: false }} tableOfContent={{ enabled: false }}>
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Emoji Picker"
          description="A searchable emoji picker in a popover, with a strict single-emoji check for validating stored values."
          install="pnpm dlx shadcn@latest add https://shad.mp-lb.dev/r/emoji-picker.json"
        />
        <EmojiPickerDemo />
      </div>
    </DocsPage>
  );
}
