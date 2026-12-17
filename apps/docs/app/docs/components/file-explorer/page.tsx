import { DocsPage } from "fumadocs-ui/layouts/docs/page"

import { FileExplorerDemo } from "@/components/file-explorer-demo"
import { PageHeader } from "@/components/page-header"

export default function FileExplorerPage() {
  return (
    <DocsPage footer={{ enabled: false }} tableOfContent={{ enabled: false }}>
      <div className="flex flex-col gap-6">
        <PageHeader
          title="File explorer"
          description="Inspect file retention and storage usage across two sample pages."
          install="pnpm dlx shadcn@latest add https://shad.mplb.dev/r/file-explorer.json"
        />
        <FileExplorerDemo />
      </div>
    </DocsPage>
  )
}
