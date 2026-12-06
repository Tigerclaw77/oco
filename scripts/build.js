import {cpSync, mkdirSync, rmSync, statSync, readdirSync, readFileSync} from "node:fs";
import {join, resolve} from "node:path";
const root = resolve(import.meta.dirname, "..");
const dist = join(root, "dist");
rmSync(dist, {recursive:true, force:true});
mkdirSync(dist);
for (const name of ["index.html","404.html","_headers","styles.css","calculator.js","fsa.js","robots.txt","sitemap.xml","googled0e686bd107e2b0b.html","guides","disclosure"]) cpSync(join(root,name),join(dist,name),{recursive:true});
const pages = [];
function walk(dir) {for (const item of readdirSync(dir)) {const path=join(dir,item);if(statSync(path).isDirectory()) walk(path);else if(item==="index.html") pages.push(path);}}
walk(dist);
for(const page of pages) {const html=readFileSync(page,"utf8");if(!html.includes('name="description"')||!html.includes('rel="canonical"')||!html.includes('href="#main"')) throw new Error("Missing page metadata or skip link: "+page);}
console.log("Built "+pages.length+" static pages in dist/");
