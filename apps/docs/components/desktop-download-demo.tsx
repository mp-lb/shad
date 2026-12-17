import { getDesktopDownloads } from "@mp-lb/desktop-kit/downloads";
import { DesktopDownloadButton } from "../../../registry/desktop-download/DesktopDownloadButton";

export async function DesktopDownloadDemo() {
  const release = await getDesktopDownloads("forum", {
    fetch: (url, init) => fetch(url, { ...init, next: { revalidate: 300 } }),
  });

  return release.downloads.length ? (
    <DesktopDownloadButton {...release} />
  ) : (
    <a href={release.releaseUrl}>Check for Forum releases</a>
  );
}
