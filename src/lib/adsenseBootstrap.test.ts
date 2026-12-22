import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";

// Runs the inline bootstrap from index.html against a fake window location.
const html = readFileSync(resolve(__dirname, "../../index.html"), "utf8");
const body = html.match(/<script id="pyro-adsense-bootstrap">([\s\S]*?)<\/script>/)?.[1] ?? "";
const run = (hostname: string, pathname: string, opts: { native?: boolean; framed?: boolean } = {}) => {
  const top = {};
  const w = {
    location: { hostname, pathname },
    Capacitor: opts.native ? { isNativePlatform: () => true } : undefined,
    self: opts.framed ? {} : top,
    top,
  };
  new Function("window", "document", body)(w, document);
};
const adScript = () => document.querySelector('script[src*="adsbygoogle.js"]');
const fcScript = () => document.querySelector('script[src^="https://fundingchoicesmessages.google.com/i/pub-8441862030200888"]');

describe("index.html static AdSense bootstrap", () => {
  beforeEach(() => {
    document.getElementById("pyro-adsense-script")?.remove();
    document.getElementById("pyro-google-fc-script")?.remove();
  });

  it("exists in index.html", () => {
    expect(body).toContain("pyro-adsense-script");
  });

  it.each(["/", "/invata/clasa-9", "/pseudocod/simulator", "/simulatoare/factorial"])(
    "loads Google's consent tag and AdSense on public page %s",
    (path) => {
      run("pyroskill.info", path);
      expect(fcScript()).not.toBeNull();
      expect(adScript()).not.toBeNull();
    },
  );

  it("does not load either script on tutorials, but still loads both on public lessons", () => {
    for (const path of ["/tutoriale/elevi", "/tutoriale/profesori/notare-ai"]) {
      run("pyroskill.info", path);
      expect(document.getElementById("pyro-google-fc-script")).toBeNull();
      expect(document.getElementById("pyro-adsense-script")).toBeNull();
    }

    run("pyroskill.info", "/invata/clasa-9");
    expect(document.getElementById("pyro-google-fc-script")).not.toBeNull();
    expect(document.getElementById("pyro-adsense-script")).not.toBeNull();
  });

  it.each(["/auth", "/account", "/teacher", "/test/123", "/algolab/index.html", "/invata-fake"])(
    "does not load on private or interface page %s",
    (path) => {
      run("pyroskill.info", path);
      expect(adScript()).toBeNull();
      expect(fcScript()).toBeNull();
    },
  );

  it("never loads inside the native apps", () => {
    run("pyroskill.info", "/invata", { native: true });
    run("localhost", "/");
    expect(adScript()).toBeNull();
  });

  it("never loads inside an iframe or on preview hosts", () => {
    run("pyroskill.info", "/invata", { framed: true });
    run("id-preview--x.lovable.app", "/invata");
    expect(adScript()).toBeNull();
  });

  it("loads each script only once", () => {
    run("pyroskill.info", "/invata");
    run("pyroskill.info", "/invata");
    expect(document.querySelectorAll('script[src*="adsbygoogle.js"]')).toHaveLength(1);
  });
});
