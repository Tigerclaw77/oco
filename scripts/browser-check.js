import {chromium} from "playwright";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({headless:true, executablePath:"C:/Program Files/Google/Chrome/Application/chrome.exe"});
const origin = "http://127.0.0.1:4173";
const errors = [];
try {
  for(const [name,width,height] of [["mobile",390,844],["desktop",1440,900]]) {
    const context = await browser.newContext({viewport:{width,height},deviceScaleFactor:1});
    const page = await context.newPage();
    page.on("pageerror",e=>errors.push(name+": "+e.message));
    await page.goto(origin,{waitUntil:"networkidle"});
    assert.equal(await page.title(),"Contact Lens Supply Calculator | OrderContactsOnline");
    assert.equal(await page.locator("h1").count(),1);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,name+" horizontal overflow");
    const audit = await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze();
    assert.deepEqual(audit.violations.map(v=>v.id+" ("+v.nodes.length+")"),[],name+" accessibility");
    await page.screenshot({path:name+".png",fullPage:true});
    await page.getByRole("button",{name:/Calculate my plan/}).click();
    assert.match(await page.locator("#total-boxes").innerText(),/10 boxes/);
    await page.locator("#od-price").fill("75");
    await page.locator("#os-price").fill("80");
    await page.locator("#start").fill("2026-01-01");
    await page.getByRole("button",{name:/Calculate my plan/}).click();
    assert.match(await page.locator("#purchase-cost").innerText(),/\$775\.00/);
    assert.match(await page.locator("#reorder-detail").innerText(),/March 13, 2027/);
    await page.locator("#os-price").fill("75");
    await page.locator("#same-prescription").check();
    await page.getByRole("button",{name:/Calculate my plan/}).click();
    assert.match(await page.locator("#total-boxes").innerText(),/9 boxes pooled/);
    await page.locator("#same-prescription").uncheck();
    await page.locator("#horizon").selectOption("360");
    await page.getByRole("button",{name:/Calculate my plan/}).click();
    assert.match(await page.locator("#total-boxes").innerText(),/8 boxes/);
    await page.getByLabel("Every 2 weeks").check();
    await page.locator("#days").selectOption("1");
    await page.locator("#od-pack").fill("6");
    await page.locator("#os-pack").fill("6");
    await page.getByRole("button",{name:/Calculate my plan/}).click();
    assert.match(await page.locator("#total-boxes").innerText(),/10 boxes/);
    await page.getByLabel("Every 4 weeks").check();
    await page.getByRole("button",{name:/Calculate my plan/}).click();
    assert.match(await page.locator("#total-boxes").innerText(),/6 boxes/);
    await page.getByLabel("Every 30 days").check();
    await page.getByRole("button",{name:/Calculate my plan/}).click();
    assert.match(await page.locator("#total-boxes").innerText(),/4 boxes/);
    await context.close();
  }
  const guideContext=await browser.newContext();
  const page=await guideContext.newPage();
  for(const path of ["/guides/pack-duration/","/guides/order-online/","/guides/fsa-hsa/","/guides/prescription-parameters/","/disclosure/","/robots.txt","/sitemap.xml"]) {
    const response=await page.goto(origin+path);
    assert.equal(response.status(),200,path);
  }
  await page.goto(origin+"/guides/fsa-hsa/");
  const fsaAudit=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze();
  assert.deepEqual(fsaAudit.violations.map(v=>v.id+" ("+v.nodes.length+")"),[],"FSA accessibility");
  await page.locator("#balance").fill("300");
  await page.locator("#box-price").fill("75");
  await page.getByRole("button",{name:/Estimate boxes/}).click();
  assert.match(await page.locator("#fsa-result").innerText(),/4 boxes/);
  assert.deepEqual(errors,[]);
  await guideContext.close();
  console.log("Browser checks passed: mobile, desktop, calculator interactions, FSA, 7 routes.");
} finally {await browser.close();}
