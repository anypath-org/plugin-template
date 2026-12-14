import { mkdir, writeFile } from "node:fs/promises";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";

const [framework, dir] = process.argv.slice(2);
if (!dir || !["vue", "react"].includes(framework))
  throw Error("用法 node render.mjs <vue|react> <输出目录>");
function view(element) {
  return element("div", null, [
    element("input", { key: "name", name: "name", placeholder: "输入名字" }),
    element("button", { key: "btn", "data-action": "greet" }, "打招呼"),
    element("output", { key: "out" }, ""),
  ]);
}
const html =
  framework === "react"
    ? renderToStaticMarkup(createElement(() => view(createElement)))
    : await renderToString(createSSRApp({ render: () => view(h) }));
await mkdir(dir);
const manifest = {
  apiVersion: 1,
  view: "script",
  id: "org.example.hello." + framework,
  name: "你好 · " + framework,
  description: "一个预渲染的小工具",
  version: "1.0.0",
  permissions: [],
  engines: { anypath: ">=1.0.7" },
};
const code =
  'anypath.on("greet",({name})=>anypath.render(anypath.template.replace("</output>",()=>"你好，"+anypath.escape(name)+"</output>")));';
for (const [file, data] of Object.entries({
  "manifest.json": JSON.stringify(manifest, null, 2),
  "index.html": html,
  "main.js": code,
  "style.css": "",
}))
  await writeFile(dir + "/" + file, data);
