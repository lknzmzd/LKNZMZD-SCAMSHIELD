"use strict";
// Optional local integration suite: requires Playwright and a Chromium installation.
const assert=require("node:assert/strict");
const http=require("node:http");
const fs=require("node:fs");
const path=require("node:path");
const {chromium}=require("playwright");
const prepare=require("../scripts/prepare.cjs");
const root=prepare();
assert.deepEqual(fs.readdirSync(root).sort(), ["404.html","_headers","analyzer.js","app.js","index.html","robots.txt","sitemap.xml","style.css"]);
assert(fs.readFileSync(require("node:path").join(root,"robots.txt"),"utf8").includes("Sitemap: https://scamshield.lknzmzd.com/sitemap.xml"));
assert(fs.readFileSync(require("node:path").join(root,"sitemap.xml"),"utf8").includes("<loc>https://scamshield.lknzmzd.com/</loc>"));
// Apply the same global header rule as Pages while testing the built assets.
const [pattern,...rules]=fs.readFileSync(path.join(root,"_headers"),"utf8").trim().split(/\r?\n/);
assert.equal(pattern,"/*");
const headers=Object.fromEntries(rules.map(line=>{
  const colon=line.indexOf(":");
  assert.ok(colon>0);
  return [line.slice(0,colon).trim(), line.slice(colon+1).trim()];
}));
assert.match(headers["Content-Security-Policy"],/frame-ancestors 'none'/);
assert.match(headers["Content-Security-Policy"],/connect-src 'none'/);
assert.equal(headers["Referrer-Policy"],"no-referrer");
const assets={"/":["index.html","text/html"],"/style.css":["style.css","text/css"],"/analyzer.js":["analyzer.js","text/javascript"],"/app.js":["app.js","text/javascript"]};
const server=http.createServer((req,res)=>{
  const asset=assets[req.url];
  if(!asset){res.writeHead(404);res.end();return;}
  res.writeHead(200,{...headers,"Content-Type":asset[1]+"; charset=utf-8"});
  res.end(fs.readFileSync(path.join(root,asset[0])));
});
(async()=>{
  let browser, checks=0;
  try {
    await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
    const origin="http://127.0.0.1:"+server.address().port;
    browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true});
    const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block"});
    const external=[],errors=[];
    await context.route("**/*",route=>{
      const address=new URL(route.request().url());
      if(address.origin!==origin){external.push(address.href);return route.abort();}
      return route.continue();
    });
    const page=await context.newPage();
    page.on("pageerror",error=>errors.push(String(error)));
    await page.goto(origin);
    const requests=[];
    page.on("request",request=>requests.push(request.url()));
    const input=page.locator("#message"), result=page.locator("#result"), button=page.locator("#analyze");
    assert.equal(await result.isVisible(),false);checks++;
    await button.click();assert.equal(await result.getAttribute("data-status"),"insufficient");checks++;
    await input.fill("Urgent! Your account is locked. Send your verification code.");
    assert.equal(await result.isVisible(),false);checks++;
    await button.click();assert.equal(await result.getAttribute("data-status"),"elevated");checks++;
    assert.match(await result.innerText(),/Sensitive information requested/);checks++;
    assert.equal(await page.evaluate(()=>document.activeElement.id),"status");checks++;
    await input.fill("Lunch at noon?");assert.equal(await result.isVisible(),false);checks++;
    await button.click();assert.equal(await result.getAttribute("data-status"),"no-indicators");checks++;
    assert.match(await result.innerText(),/does NOT mean the message is safe/);checks++;
    await input.fill('https://example.invalid <img src=x onerror="alert(1)"> PRIVATE-TEST-SENTINEL');
    await button.click();assert.equal(await result.getAttribute("data-status"),"review");checks++;
    assert.equal(await result.locator("a,img,script").count(),0);checks++;
    assert.ok(!(await result.innerText()).includes("PRIVATE-TEST-SENTINEL"));checks++;
    assert.equal(page.url(),origin+"/");checks++;
    await input.fill("a".repeat(20001));await button.click();
    assert.equal(await result.getAttribute("data-status"),"insufficient");checks++;
    assert.match(await page.locator("#count").innerText(),/shorten/);checks++;
    await page.locator("#clear").click();assert.equal(await input.inputValue(),"");checks++;
    assert.equal(await result.isVisible(),false);checks++;
    assert.equal(await page.evaluate(()=>document.activeElement.id),"message");checks++;
    assert.deepEqual(await page.evaluate(()=>[localStorage.length,sessionStorage.length]),[0,0]);checks++;
    assert.deepEqual(await context.cookies(),[]);checks++;
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));checks++;
    await page.setViewportSize({width:1280,height:800});
    await input.fill("Job offer: registration fee applies.");await button.click();
    assert.equal(await result.getAttribute("data-status"),"elevated");checks++;
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));checks++;
    assert.deepEqual(requests,[]);checks++;
    assert.deepEqual(external,[]);checks++;
    assert.deepEqual(errors,[]);checks++;
    await context.close();
    console.log("Passed "+checks+" Chromium integration checks at mobile and desktop viewport sizes.");
  } finally {if(browser)await browser.close();server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
