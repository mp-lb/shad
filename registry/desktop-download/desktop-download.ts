import { detectMacArch } from "./detect-mac-arch";

export type DesktopDownload = {
  url: string;
  label: string;
  platform: "macos" | "windows" | "linux" | "ios";
  format?: "deb" | "rpm" | "appimage" | "flatpak";
  arch?: "arm64" | "x64";
};

const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ]!,
  );

const icon = (path: string) =>
  `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;

const downloadIcon = icon("M12 3v12m-5-5 5 5 5-5M5 15v5h14v-5");
const chevron = icon("m6 9 6 6 6-6");

export const renderDesktopDownload = (
  downloads: readonly DesktopDownload[],
  releaseUrl: string,
) => {
  const available = downloads.filter(
    ({ url }) => URL.canParse(url) && new URL(url).protocol === "https:",
  );

  if (!available.length)
    return '<p class="desktop-download-status" role="status">Desktop downloads are currently unavailable.</p>';

  const fallback =
    URL.canParse(releaseUrl) && new URL(releaseUrl).protocol === "https:"
      ? releaseUrl
      : available[0]!.url;

  const choices = available
    .map(
      ({ url, label, platform, format, arch }) =>
        `<li><a href="${escapeHtml(url)}" data-platform="${escapeHtml(platform)}" data-format="${escapeHtml(format ?? "")}" data-arch="${escapeHtml(arch ?? "")}">${escapeHtml(label)}</a></li>`,
    )
    .join("");

  return `<div class="desktop-download" data-desktop-download>
    <div class="desktop-download-actions">
      <a class="desktop-download-primary" href="${escapeHtml(fallback)}">${downloadIcon}<span>All downloads</span></a>
      <details>
        <summary aria-label="Choose a desktop download">${chevron}</summary>
        <ul aria-label="Desktop downloads">${choices}</ul>
      </details>
    </div>
    <small data-download-details>Choose your operating system</small>
    ${available.some(({ format, url }) => format === "rpm" && url.startsWith("https://github.com/mp-lb/releases/")) ? '<small><a href="https://mplb.dev/linux.html">Linux installation and RPM verification</a></small>' : ""}
  </div>`;
};

// Picks the installer for the visitor's OS, architecture and Linux distro.
// Mac browsers don't say which chip they run on, so pass macArch when it's
// known (see detectMacArch); otherwise show both options.
export const recommendDesktopDownload = <
  Option extends Pick<DesktopDownload, "platform" | "format" | "arch">,
>(
  options: readonly Option[],
  userAgent: string,
  macArch?: DesktopDownload["arch"],
) => {
  if (/iPhone|iPad|iPod/i.test(userAgent))
    return options.find(({ platform }) => platform === "ios");
  if (/Android|Mobile|CrOS/i.test(userAgent)) return undefined;
  if (/Windows/i.test(userAgent) && !/ARM|aarch64/i.test(userAgent))
    return options.find(({ platform }) => platform === "windows");

  if (/Macintosh|Mac OS X/i.test(userAgent)) {
    if (!macArch) return undefined;
    const mac = options.filter(({ platform }) => platform === "macos");
    const find = (arch: DesktopDownload["arch"]) =>
      mac.find((option) => (option.arch ?? "arm64") === arch);
    // Apple Silicon runs Intel builds through Rosetta; not the other way round.
    return macArch === "x64" ? find("x64") : (find("arm64") ?? find("x64"));
  }

  if (!/Linux/i.test(userAgent)) return undefined;
  const arch = /aarch64|arm64/i.test(userAgent)
    ? "arm64"
    : /ARM/i.test(userAgent)
      ? undefined
      : "x64";

  const linux = options.filter(
    (option) => option.platform === "linux" && (option.arch ?? "x64") === arch,
  );

  if (/Fedora|RHEL|Red Hat|CentOS|SUSE|Rocky|AlmaLinux/i.test(userAgent))
    return linux.find(({ format }) => format === "rpm");
  if (/Ubuntu|Debian|Linux Mint/i.test(userAgent))
    return linux.find(({ format }) => format === "deb");

  // Linux browsers rarely name their distro: an AppImage runs on any. A
  // Flatpak is never recommended: only people who use Flatpak want one.
  return (
    linux.find(({ format }) => format === "appimage") ??
    linux.find(({ format }) => format === "deb") ??
    linux.find(({ format }) => format !== "flatpak")
  );
};

export const enhanceDesktopDownload = (
  root: HTMLElement,
  userAgent = navigator.userAgent,
) => {
  const details = root.querySelector("details");
  const summary = details?.querySelector("summary");

  const primary = root.querySelector<HTMLAnchorElement>(
    ".desktop-download-primary",
  );

  const label = primary?.querySelector("span");
  const hint = root.querySelector("[data-download-details]");
  if (!details || !summary || !primary || !label || !hint) return;

  const options = Array.from(
    root.querySelectorAll<HTMLAnchorElement>("a[data-platform]"),
    (link) => ({
      platform: link.dataset.platform as DesktopDownload["platform"],
      format: (link.dataset.format || undefined) as DesktopDownload["format"],
      arch: (link.dataset.arch || undefined) as DesktopDownload["arch"],
      link,
    }),
  );

  const recommend = (macArch?: DesktopDownload["arch"]) => {
    const preferred = recommendDesktopDownload(options, userAgent, macArch);
    if (!preferred) return preferred;
    primary.href = preferred.link.href;
    primary.setAttribute(
      "aria-label",
      `Download for ${preferred.link.textContent}`,
    );
    label.textContent = "Download";
    hint.textContent = preferred.link.textContent;
    return preferred;
  };

  // Mac browsers don't say which chip they run on, so look closer.
  recommend();
  if (/Macintosh|Mac OS X/i.test(userAgent) && !/Mobile|iPhone|iPad|iPod/i.test(userAgent))
    void detectMacArch(navigator, root.ownerDocument).then((arch) => {
      if (arch) recommend(arch);
    });

  const dismiss = (event: Event) => {
    if (event.target instanceof Node && !details.contains(event.target))
      details.open = false;
  };

  const closeOnEscape = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || !details.open) return;
    details.open = false;
    summary.focus();
  };

  root.ownerDocument.addEventListener("click", dismiss);
  details.addEventListener("keydown", closeOnEscape);

  return () => {
    root.ownerDocument.removeEventListener("click", dismiss);
    details.removeEventListener("keydown", closeOnEscape);
  };
};
