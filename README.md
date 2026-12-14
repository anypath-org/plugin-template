# AnyPath 计数插件模板

将 manifest.json 改为自己的标识、名称和功能。使用 Node.js 22.18 或更新版本。作者密钥仅在首次使用时生成，后续升级须使用同一把密钥。下面的命令不会覆盖已有密钥和文件。

```sh
umask 077
mkdir -p "$HOME/.config/anypath" dist
key="$HOME/.config/anypath/author.key"
node sdk/sign.mjs keygen "$key"
node --experimental-strip-types sdk/test.mjs
node --experimental-strip-types sdk/sign.mjs pack "$key" manifest.json dist/plugin.json
node --experimental-strip-types sdk/index.mjs dist/registry.json dist/plugin.json
```

在「插件中心 → 导入插件」选择 dist/plugin.json，核对签名指纹与授权。详见[开发文档](https://docs.anypath.org/#sdk)。

## 独立页面插件

AnyPath 1.0.7 起组合页面使用 API 1。将上述签名命令的输入换成 `page.json`，使用不同的输出文件名，生成一个组合记录、说明和只读下载任务的页面。请在远程空间导入。修改 blocks 中的展示数量或组件顺序，递增 version 后用相同密钥重新签名，即可在客户端独立升级并回滚。允许的组件与权限由 sdk/sdk.ts 校验，系统快捷键仅向指定签名的插件开放。

1.0.3 起，启用且适用于当前平台的插件默认获得一个侧栏图标。无需常驻图标的辅助页面可以声明 `"sidebar": false`，用户仍能通过快捷导航找到它。该字段不提供后台执行权限。

## 兼容检查

清单统一使用 apiVersion 1。可选 platforms、architectures、engines.anypath 和 changelog。执行 `node --experimental-strip-types sdk/compat.mjs page.json 1.0.7 android arm64` 检查指定目标，省略系统和架构可查看全部组合。旧版本保留独立文件，生成注册表时传入所有版本。

### API 1 脚本工具

脚本工具从 AnyPath 1.0.7 开始可用。声明 `view: "script"` 和 `apiVersion: 1`。使用 Node.js 22.18 或更新版本，在模板仓库根目录运行下列命令。密钥仅首次生成，后续更新保持 ID 和密钥不变，提高 version。输出文件不能预先存在。

```bash
mkdir -p dist
node --experimental-strip-types sdk/build.mjs text-tool dist/tool.json
node --experimental-strip-types sdk/compat.mjs dist/tool.json 1.0.7 android arm64
node sdk/sign.mjs keygen "$HOME/anypath-demo.pem"
node --experimental-strip-types sdk/sign.mjs pack "$HOME/anypath-demo.pem" dist/tool.json dist/tool-signed.json
```

在插件中心导入 tool-signed.json，核对发布者指纹、权限并确认。浏览器需 HTTPS 或 localhost。宿主需支持 Worker、WebAssembly 和 Web Crypto。首次打开脚本工具按需加载随客户端提供的解释器。模板中的 React 和 Vue 示例仅在开发机构建阶段预渲染 HTML，界面交互使用 SDK。浏览器 DOM、框架挂载生命周期、网络和任意模块导入不可用。

| 文件 | 要求 |
|---|---|
| manifest.json | 身份、版本、说明、兼容范围、权限及可选受限 wasm |
| index.html | 初始视图，最多 16,384 个 UTF-16 代码单元 |
| style.css | 简单类选择器，最多 8,192 个代码单元 |
| main.js | 同步 JavaScript 事件处理程序，最多 40,960 个代码单元 |

合并后的 UTF-8 清单不超过 48 KiB。支持 div、span、p、strong、b、i、em、small、code、pre、br、h2 至 h4、ul、ol、li、label、input、textarea、button、output。最多 320 个节点，深度限制为 14。样式支持简单的颜色、字号、字重、对齐、圆角、内外间距和弹性布局。初始模板和动态渲染都执行相同过滤。输入框用 name 指定字段，按钮用 data-action 指定操作。

```html
<input name="name" placeholder="名字">
<button data-action="hello">打招呼</button>
```

```js
anypath.on("hello", ({ name }) => {
  anypath.render("<p>你好，" + anypath.escape(name) + "</p>");
});
```

- `anypath.template` 为初始 HTML。`render(html)` 更新视图，最多 24,576 个代码单元。`notice(text)` 显示短消息。请用 `escape` 处理任意文本。
- `storage.get()` 读取当前空间内本插件的字符串，`storage.set(text)` 最多保存 16,384 个代码单元。清单声明 storage。卸载会清除该插件的数据。
- `request(operation, value, callback)` 在按钮操作中请求一次能力。清单必须含对应权限名。取消返回 null。clipboard.read 读取文字，clipboard.write 复制 value 并返回 ok，file.pick 读取所选 UTF-8 文本，qr.scan 通过选图或拍摄返回二维码文字。除复制外，value 传空字符串。系统限制可能影响相机和剪贴板可用性。不要把密码、密钥交给插件。
- `calculate(a,b)` 仅在清单给出有效的受限 WASM 时可用。静态类型见 sdk/anypath.d.ts。第三方不能注入原生代码、注册系统快捷键、调用任意系统命令或直接读取目录。

### 可选的 React 和 Vue 模板

在框架示例目录安装构建依赖，然后从模板根目录运行以下命令。生成的 HTML 通过 data-action 绑定 SDK 操作，不会分发框架运行时。

```bash
npm --prefix frameworks ci
node frameworks/render.mjs react hello-react
node frameworks/render.mjs vue hello-vue
node --experimental-strip-types sdk/build.mjs hello-react react.json
node --experimental-strip-types sdk/build.mjs hello-vue vue.json
```
