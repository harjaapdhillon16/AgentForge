import { expect, test } from "@playwright/test";

test("home page exposes the hackathon value proposition", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Hire specialized AI agents/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /Browse agents/i })).toBeVisible();
  await expect(page.getByText(/0G Router inference completed/i)).toBeVisible();
});
