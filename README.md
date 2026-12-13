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

AnyPath 1.0.2 起支持 SDK v2。将上述签名命令的输入换成 `page.json`，使用不同的输出文件名，生成一个组合记录、说明和只读下载任务的页面。请在远程空间导入。修改 blocks 中的展示数量或组件顺序，递增 version 后用相同密钥重新签名，即可在客户端独立升级并回滚。允许的组件与权限由 sdk/sdk.ts 校验，系统快捷键仅向指定签名的插件开放。

1.0.3 起，启用且适用于当前平台的插件默认获得一个侧栏图标。无需常驻图标的 v2 辅助页面可以声明 `"sidebar": false`，用户仍能通过快捷导航找到它。该字段不提供后台执行权限。面向 1.0.2 客户端时请省略此字段。
