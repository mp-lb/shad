import assert from "node:assert/strict";
import { test } from "node:test";

import { arcnetDesktopInstallers } from "../registry/desktop-download/arcnet-desktop-installers";
import {
  recommendDesktopDownload,
  renderDesktopDownload,
} from "../registry/desktop-download/desktop-download";

const downloads = arcnetDesktopInstallers("app").map((installer) => ({
  ...installer,
  url: `https://example.com/${installer.name}`,
}));

const recommended = (userAgent: string, macArch?: "arm64" | "x64", options = downloads) =>
  recommendDesktopDownload(options, userAgent, macArch)?.url.slice("https://example.com/".length);

test("lists every installer ArcNet releases", () => {
  assert.deepEqual(
    arcnetDesktopInstallers("app").map(({ name }) => name),
    [
      "app-arm64.dmg",
      "app-x64.dmg",
      "app-windows-x64.exe",
      "app-linux-amd64.deb",
      "app-linux-x86_64.rpm",
      "app-linux-x86_64.AppImage",
      "app-linux-x86_64.flatpak",
      "app-linux-arm64.deb",
      "app-linux-aarch64.rpm",
      "app-linux-aarch64.AppImage",
      "app-linux-aarch64.flatpak",
    ],
  );
});

test("recommends the Mac build for the chip, Apple Silicon when unknown", () => {
  assert.equal(recommended("Macintosh; Intel Mac OS X 10_15_7"), "app-arm64.dmg");
  assert.equal(recommended("Macintosh; Intel Mac OS X 10_15_7", "x64"), "app-x64.dmg");
  assert.equal(recommended("Macintosh", "arm64"), "app-arm64.dmg");
});

test("recommends Windows, and Linux by architecture and distro", () => {
  assert.equal(recommended("Windows NT 10.0"), "app-windows-x64.exe");
  assert.equal(recommended("X11; Linux x86_64"), "app-linux-x86_64.AppImage");
  assert.equal(recommended("X11; Ubuntu; Linux x86_64"), "app-linux-amd64.deb");
  assert.equal(recommended("X11; Fedora; Linux x86_64"), "app-linux-x86_64.rpm");
  assert.equal(recommended("X11; Linux aarch64"), "app-linux-aarch64.AppImage");
  assert.equal(recommended("X11; Fedora; Linux aarch64"), "app-linux-aarch64.rpm");
});

test("falls back when the platform is unsupported or its package is missing", () => {
  assert.equal(recommended("Linux; Android"), undefined);
  assert.equal(recommended("X11; Linux armv7l"), undefined);
  const withoutRpm = downloads.filter(({ format }) => format !== "rpm");
  assert.equal(recommended("Fedora Linux x86_64", undefined, withoutRpm), undefined);
  const flatpakOnly = downloads.filter(({ format }) => format === "flatpak");
  assert.equal(recommended("Linux x86_64", undefined, flatpakOnly), "app-linux-x86_64.flatpak");
  const debOnly = downloads.filter(({ format }) => format === "deb");
  assert.equal(recommended("Linux x86_64", undefined, debOnly), "app-linux-amd64.deb");
  const intelMac = downloads.filter(({ name }) => !name.includes("arm64.dmg"));
  const appleSiliconMac = downloads.filter(({ url }) => !url.endsWith("x64.dmg"));
  assert.equal(recommended("Macintosh", "arm64", intelMac), "app-x64.dmg");
  assert.equal(recommended("Macintosh", "x64", appleSiliconMac), undefined);
});

test("keeps downloads accessible before enhancement and escapes input", () => {
  const html = renderDesktopDownload(
    [{ ...downloads[0]!, label: "<macOS>" }, { ...downloads[2]!, url: "javascript:alert(1)" }],
    "https://example.com/releases",
  );

  assert.match(html, /href="https:\/\/example.com\/releases"/);
  assert.match(html, /<details>/);
  assert.match(html, /&lt;macOS&gt;/);
  assert.match(html, /data-arch="arm64"/);
  assert.doesNotMatch(html, /javascript:/);
  assert.match(renderDesktopDownload([], "https://example.com"), /currently unavailable/);
});

test("only links MAP Lab trust guidance for its own RPMs", () => {
  const url = "https://github.com/mp-lb/releases/releases/download/v1/app.rpm";
  const rpm = { ...downloads[0]!, format: "rpm" as const, url };
  assert.match(renderDesktopDownload([rpm], url), /mplb.dev\/linux.html/);
  assert.doesNotMatch(renderDesktopDownload(downloads, url), /mplb.dev\/linux.html/);
});
