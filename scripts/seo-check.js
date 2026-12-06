import {readFileSync,readdirSync,statSync} from "node:fs";
import {join,resolve,relative,sep} from "node:path";
import assert from "node:assert/strict";
const root=resolve(import.meta.dirname,"..","dist");
const files=[];
function walk(dir){for(const item of readdirSync(dir)){const path=join(dir,item);if(statSync(path).isDirectory())walk(path);else if(item==="index.html")files.push(path);}}
walk(root);
const urls=new Set(), titles=new Set();
for(const file of files){
  const html=readFileSync(file,"utf8");
  const route=relative(root,file).split(sep).slice(0,-1).join("/");
  const expected="https://www.ordercontactsonline.com/"+(route?route+"/":"");
  const canonical=html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  const title=html.match(/<title>([^<]+)<\/title>/)?.[1];
  assert.equal(canonical,expected);
  assert(title&&!titles.has(title),"missing or repeated title: "+file);
  titles.add(title);urls.add(expected);
  for(const script of html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)){
    const data=JSON.parse(script[1]);
    assert.equal(data["@context"],"https://schema.org");
  }
  for(const link of html.matchAll(/href="(\/[^"#?]*)(?:#[^"]*)?"/g)){
    const path=link[1];
    const target=path.endsWith("/")?join(root,path,"index.html"):join(root,path);
    assert(statSync(target).isFile(),"broken local link "+path+" in "+file);
  }
}
const sitemap=readFileSync(join(root,"sitemap.xml"),"utf8");
const listed=new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]));
assert.deepEqual([...listed].sort(),[...urls].sort(),"sitemap differs from pages");
const robots=readFileSync(join(root,"robots.txt"),"utf8");
assert(robots.includes("User-agent: *")&&robots.includes("Allow: /")&&robots.includes("Sitemap:"));
assert(!robots.includes("Disallow: /"));
assert(readFileSync(join(root,"404.html"),"utf8").includes('name="robots" content="noindex"'));
const headers=readFileSync(join(root,"_headers"),"utf8");
assert(headers.includes("X-Content-Type-Options: nosniff")&&headers.includes("X-Frame-Options: DENY"));
console.log("SEO checks passed: "+files.length+" unique pages, canonical URLs, JSON-LD, links, sitemap, robots.");
