import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import pack from '../src/worksheets/catalogue.json' with {type:'json'};

for (const width of [320,1280]) {
  test(`worksheet previews, downloads and planned topics ${width}`,async({page})=>{
    await page.setViewportSize({width,height:900});
    await page.goto(width === 320 ? "/spiel/#arbeitsblaetter" : "/#arbeitsblaetter");
    await expect(page.getByRole("heading",{name:"Arbeitsblätter",exact:true})).toBeVisible();
    await expect.poll(()=>page.locator('.ws-hero-art').evaluate((e:HTMLImageElement)=>e.naturalWidth)).toBeGreaterThan(0);
    const grid=page.getByRole('grid',{name:'Malbrett'});
    for(const task of pack.interactive){
      await page.getByRole('button',{name:task.title,exact:true}).click();
      await expect(grid.locator('[aria-selected=true]')).toHaveCount(0);
      for(const square of task.targetSquares) await grid.locator(`[data-square="${square}"]`).click();
      await expect(page.locator('.ws-feedback')).toContainText('Deine Spur passt');
    }
    await page.getByRole('button',{name:'Neu malen',exact:true}).click();
    await grid.locator('[data-square="a8"]').focus();await page.keyboard.press('ArrowRight');
    await expect(grid.locator('[data-square="b8"]')).toBeFocused();await page.keyboard.press('Space');
    await expect(grid.locator('[data-square="b8"]')).toHaveAttribute('aria-selected','true');
    await page.getByRole('button',{name:'Beispiel zeigen',exact:true}).click();
    await expect(page.locator('.ws-feedback')).toContainText('Beispiel eingeblendet');
    await page.getByRole('button',{name:'Zu den 5 Blättern',exact:true}).click();
    await expect(page).toHaveURL(/#arbeitsblaetter$/);
    if(width === 1280) await expect(page.locator('#sections a[href="#arbeitsblaetter"]')).toHaveAttribute("aria-current","page");
    for (let i=0;i<5;i++) {
      await page.getByLabel("Blatt auswählen").selectOption(String(i));
      const img=page.locator(".ws-paper-preview");
      await expect.poll(()=>img.evaluate((el:HTMLImageElement)=>el.naturalWidth)).toBeGreaterThan(0);
      const [download]=await Promise.all([page.waitForEvent("download"),page.getByRole("link",{name:"Einzelblatt herunterladen",exact:true}).click()]);
      expect(download.suggestedFilename()).toBe(`ChessClue-01-Blatt-${i+1}.pdf`);
      expect(await download.failure()).toBeNull();
    }
    for (const link of await page.locator(".ws-downloads a[target=_blank]").all()) {
      const response=await page.request.get((await link.getAttribute("href"))!);
      expect(response.status()).toBe(200);expect((await response.body()).subarray(0,5).toString()).toBe("%PDF-");
    }
    const [certificate]=await Promise.all([page.waitForEvent('download'),page.getByRole('link',{name:'Zertifikat herunterladen',exact:true}).click()]);
    expect(certificate.suggestedFilename()).toBe('ChessClue-Zertifikat-Grundpruefung.pdf');expect(await certificate.failure()).toBeNull();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.screenshot({path:test.info().outputPath("worksheets.png"),fullPage:true});
    const audit = new AxeBuilder({page});
    audit.include(width === 1280 ? [".studio-play", ".worksheets"] : ".worksheets");
    expect((await audit.analyze()).violations).toEqual([]);
    await page.getByLabel("Lernthema").selectOption("mini-02");
    await expect(page.locator(".ws-planned")).toContainText("noch keine PDFs");
    await expect(page.locator('.ws-downloads')).toHaveCount(0);
    await expect(page.getByRole('link',{name:'Zertifikat herunterladen',exact:true})).toBeVisible();
    await page.getByLabel("Lernthema").selectOption("mini-01");
    await expect(page.getByLabel("Blatt auswählen")).toHaveValue("0");
    await page.getByText("Aufträge als Text",{exact:true}).click();
    await expect(page.locator('.ws-sheet details')).toContainText("Feld-Detektiv");
    expect(await page.evaluate(()=>Object.keys(localStorage).filter(k=>/mission|mastery|score|recall/.test(k)))).toEqual([]);
  });
}
