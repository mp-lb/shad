import { DocsPage } from "fumadocs-ui/layouts/docs/page";
import { DesktopDownloadDemo } from "@/components/desktop-download-demo";
import { PageHeader } from "@/components/page-header";

export default function DesktopDownloadPage() {
  return (
    <DocsPage footer={{ enabled: false }} tableOfContent={{ enabled: false }}>
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Desktop Download"
          description="Recommend a desktop installer and link to Linux installation instructions for MAP Lab releases."
          install="pnpm dlx shadcn@latest add https://shad.mplb.dev/r/desktop-download.json"
        />
        <p>For Electron or Tauri releases, pass the downloads and release URL from Desktop Kit to the button.</p>
        <pre><code>{`import { getDesktopDownloads } from "@mp-lb/desktop-kit/downloads";

const release = await getDesktopDownloads("forum");
<DesktopDownloadButton {...release} />`}</code></pre>
        <DesktopDownloadDemo />
      </div>
    </DocsPage>
  );
}
