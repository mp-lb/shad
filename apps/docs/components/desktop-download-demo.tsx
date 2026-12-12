import { arcnetDesktopInstallers } from "../../../registry/desktop-download/arcnet-desktop-installers";
import { DesktopDownloadButton } from "../../../registry/desktop-download/DesktopDownloadButton";

const releaseUrl = "https://github.com/mp-lb/releases/releases/latest";
const downloads = arcnetDesktopInstallers("forum").map(({ name, ...installer }) => ({
  ...installer,
  url: `${releaseUrl}/download/${name}`,
}));

export function DesktopDownloadDemo() {
  return <DesktopDownloadButton downloads={downloads} releaseUrl={releaseUrl} />;
}
