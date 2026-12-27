# AnyPath 插件模板

用 HTML、CSS 和 JavaScript 写 AnyPath 插件，用自己的密钥签名，在客户端导入即可使用，不需要审核。需要 Git 和 Node.js 22.18 或更高版本。

## 五分钟上手

```sh
git clone https://github.com/anypath-org/plugin-template
cd plugin-template
npm ci --ignore-scripts
umask 077
mkdir -p dist "$HOME/.config/anypath"
key="$HOME/.config/anypath/author.key"
node sdk/sign.mjs keygen "$key"
node --experimental-strip-types sdk/build.mjs web-tool dist/note.json
node --experimental-strip-types sdk/sign.mjs pack "$key" dist/note.json dist/note-signed.json
```

在客户端打开「插件中心 → 导入插件」，选择 `dist/note-signed.json`，核对指纹和权限后安装。

密钥只生成一次，请妥善备份：同一插件的后续版本必须用同一把。各命令都不会覆盖已有文件，重新打包前先删除 `dist` 里的旧文件。

## 改成自己的插件

1. 复制 `web-tool`，在 `manifest.json` 中换成自己的 `id`（小写点分名称，如 `com.example.note`）、名称和说明。
2. 修改 `index.html`、`style.css` 和 `main.js`。打包时会合并成一份文档，最多 512 KiB。
3. 只声明用得到的权限。
4. 发布新版本时提高 `version`，用同一把密钥签名。

```js
await anypath.ready;
anypath.onTheme((theme) => (document.documentElement.dataset.theme = theme));
await anypath.storage.set("保存在当前空间");
await anypath.request("clipboard.write", "每次由用户确认");
```

页面在隔离的框架中运行：可以访问 HTTPS 接口，读不到宿主页面和本机文件，不能加载包外的脚本，也不能用 `eval`、Worker、WebAssembly 和表单提交。类型声明在 [sdk/anypath-web.d.ts](sdk/anypath-web.d.ts)，全部接口、限制和图标写法见[开发插件](https://github.com/anypath-org/anypath/blob/main/docs/platform.md#开发插件)。

## 示例

| 目录 | 内容 | 最低版本 |
|---|---|---|
| [web-tool](web-tool/) | 网页视图：便签，保存和复制文字。新插件建议从这里开始 | 1.0.10 |
| [device-tool](device-tool/) | 网页视图：列出账号内设备共享的文件夹 | 1.0.10 |
| [text-tool](text-tool/) | 脚本视图：在受限解释器中处理文字，不能联网 | 1.0.7 |
| [page.json](page.json) | 组合页面：只有文字，直接签名，无需 build | 1.0.7 |
| [frameworks](frameworks/) | 用 React 或 Vue 预渲染脚本视图 | 1.0.7 |

带本机程序的原生插件目前只接受 AnyPath 官方发布者签名。

## 检查与分发

```sh
npm test
node --experimental-strip-types sdk/compat.mjs dist/note.json 1.0.11 windows x64
node --experimental-strip-types sdk/index.mjs dist/registry.json dist/note-signed.json
```

`npm test` 打包并验证全部示例，`compat.mjs` 检查能否在指定版本和平台安装。

可以直接分发签名后的 JSON 文件，也可以把 `registry.json` 放在允许跨域 GET 的 HTTPS 静态站点，用户在「插件中心 → 插件设置 → 插件来源」填写它的地址。请另外公布公钥指纹，供用户核对。

使用框架示例：

```sh
npm --prefix frameworks ci
node frameworks/render.mjs react hello-react
node --experimental-strip-types sdk/build.mjs hello-react dist/react.json
```

## 许可

见 [LICENSE](LICENSE) 和 [NOTICE](NOTICE)，`sdk/` 采用 MIT。
