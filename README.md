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
