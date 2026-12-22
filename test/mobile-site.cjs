const { chromium, webkit, devices, expect } = require("@playwright/test");

const profiles = [
  { device: "Pixel 5", engine: chromium },
  { device: "iPhone 13", engine: webkit },
];

async function verifyMobileSite(profile, site) {
  const browser = await profile.engine.launch();
  try {
    const page = await browser.newPage(devices[profile.device]);
    const menu = page.locator("#navbarNav");
    const toggle = page.getByRole("button", { name: "Toggle navigation" });
    const missingAssets = new Set();

    page.on("response", (response) => {
      const type = response.request().resourceType();
      if (new URL(response.url()).origin === site.origin && response.status() >= 400 && ["stylesheet", "script", "image"].includes(type)) {
        missingAssets.add(response.url());
      }
    });

    const initialUrl = new URL("/", site);
    if (process.env.GITHUB_SHA) {
      initialUrl.searchParams.set("v", process.env.GITHUB_SHA);
    }
    const response = await page.goto(initialUrl.href);
    expect(response.status()).toBe(200);

    const destinations = [
      { label: "Research", path: "/research/", heading: "Research", body: "Long-term care and access to services" },
      { label: "CV", path: "/cv/", heading: "CV", body: "Soongsil University" },
      { label: "About", path: "/", heading: "Myungsik Shin", body: "I study how long-term care and income support policies shape later life" },
    ];

    await expect(page.getByRole("heading", { name: "Myungsik Shin", level: 1 })).toBeInViewport();
    const avatar = page.locator('img[src*="profile-placeholder"]');
    await expect(avatar).toBeInViewport();
    await expect.poll(() => avatar.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);

    await expect(toggle).toBeInViewport();
    await expect(menu).toBeHidden();
    await toggle.tap();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(menu.getByRole("link")).toHaveCount(3);
    await toggle.tap();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(menu).toBeHidden();

    for (const destination of destinations) {
      await toggle.tap();
      await expect(toggle).toHaveAttribute("aria-expanded", "true");
      await menu.getByRole("link", { name: destination.label, exact: true }).tap();
      await expect(page).toHaveURL(new URL(destination.path, site).href);
      await page.waitForLoadState("load");
      await expect(page.getByRole("heading", { name: destination.heading, level: 1 })).toBeInViewport();
      await expect(page.getByText(destination.body, { exact: false }).first()).toBeVisible();
      await expect(menu).toBeHidden();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, destination.label + " horizontal overflow").toBeLessThanOrEqual(1);
    }

    expect([...missingAssets], "Missing same-origin stylesheets, scripts, or images").toEqual([]);
    console.log(profile.device + " (" + profile.engine.name() + "): About, Research, CV, avatar, touch navigation, and layout passed.");
  } finally {
    await browser.close();
  }
}

async function main() {
  const site = new URL(process.env.PAGE_URL);
  for (const profile of profiles) {
    await verifyMobileSite(profile, site);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
