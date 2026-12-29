import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const width of [320,1280]) {
  test(`worksheet previews, downloads and planned topics ${width}`,async({page})=>{
    await page.setViewportSize({width,height:900});
    await page.goto(width === 320 ? "/spiel/#arbeitsblaetter" : "/#arbeitsblaetter");
    await expect(page.getByRole("heading",{name:"Arbeitsblätter",exact:true})).toBeVisible();
    if(width === 1280) await expect(page.locator('#sections a[href="#arbeitsblaetter"]')).toHaveAttribute("aria-current","page");
    for (let i=0;i<5;i++) {
      await page.getByLabel("Blatt auswählen").selectOption(String(i));
      const img=page.locator(".ws-sheet img");
      await expect.poll(()=>img.evaluate((el:HTMLImageElement)=>el.naturalWidth)).toBeGreaterThan(0);
      const [download]=await Promise.all([page.waitForEvent("download"),page.getByRole("link",{name:"Einzelblatt herunterladen",exact:true}).click()]);
      expect(download.suggestedFilename()).toBe(`ChessClue-01-Blatt-${i+1}.pdf`);
      expect(await download.failure()).toBeNull();
    }
    for (const link of await page.locator(".ws-downloads a[target=_blank]").all()) {
      const response=await page.request.get((await link.getAttribute("href"))!);
      expect(response.status()).toBe(200);expect((await response.body()).subarray(0,5).toString()).toBe("%PDF-");
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.screenshot({path:test.info().outputPath("worksheets.png"),fullPage:true});
    const audit = new AxeBuilder({page});
    audit.include(width === 1280 ? [".studio-play", ".worksheets"] : ".worksheets");
    expect((await audit.analyze()).violations).toEqual([]);
    await page.getByLabel("Lernthema").selectOption("mini-02");
    await expect(page.locator(".ws-planned")).toContainText("noch keine PDFs");
    await expect(page.locator('.worksheets a[download]')).toHaveCount(0);
    await page.getByLabel("Lernthema").selectOption("mini-01");
    await expect(page.getByLabel("Blatt auswählen")).toHaveValue("0");
    await page.getByText("Aufträge als Text",{exact:true}).click();
    await expect(page.locator('.ws-sheet details')).toContainText("Feld-Detektiv");
    expect(await page.evaluate(()=>Object.keys(localStorage).filter(k=>/mission|mastery|score|recall/.test(k)))).toEqual([]);
  });
}
