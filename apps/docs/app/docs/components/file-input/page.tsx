import { DocsPage } from "fumadocs-ui/layouts/docs/page"

import { FileInputDemo } from "@/components/file-input-demo"
import { PageHeader } from "@/components/page-header"

export default function FileInputPage() {
  return (
    <DocsPage footer={{ enabled: false }} tableOfContent={{ enabled: false }}>
      <div className="flex flex-col gap-6">
        <PageHeader
          title="File input"
          description="Select a file to try the attachment field. Files stay in this browser."
          install="pnpm dlx shadcn@latest add https://shad.mplb.dev/r/file-input.json"
        />
        <FileInputDemo />
      </div>
    </DocsPage>
  )
}
