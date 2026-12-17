import { DocsPage } from "fumadocs-ui/layouts/docs/page"

import { DataJobsDemo } from "@/components/data-jobs-demo"
import { PageHeader } from "@/components/page-header"

export default function DataJobsPage() {
  return (
    <DocsPage footer={{ enabled: false }} tableOfContent={{ enabled: false }}>
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Data jobs"
          description="Select a job, simulate a run, then copy or download the JSON report. This example uses local data."
          install="pnpm dlx shadcn@latest add https://shad.mplb.dev/r/data-jobs.json"
        />
        <DataJobsDemo />
      </div>
    </DocsPage>
  )
}
