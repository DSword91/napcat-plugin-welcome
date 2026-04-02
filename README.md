# napcat-plugin-welcome

NapCat 原生插件，新成员入群时自动发送欢迎消息。

支持自定义欢迎文本、附带图片，自动 @ 新成员。

> 需要 NapCat ≥ 4.14.0，使用 `plugin_onevent` API 接收群成员增加通知。

## 效果

```
@新成员 欢迎加入！🎉

有问题随时在群里问~
[图片]
```

## 工作原理

- 监听 `group_increase` 事件（新成员入群通知）
- 自动在群内发送 @ 新成员 + 自定义欢迎消息
- 支持可选的欢迎图片（本地文件路径）
- 支持多群独立启用

## 安装

### 方法一：下载发行包（推荐）

1. 去 [Releases](https://github.com/DSword91/napcat-plugin-welcome/releases) 页面下载最新的 `napcat-plugin-welcome.zip`
2. 解压到 NapCat 的 `plugins` 目录下（保持文件夹名为 `napcat-plugin-welcome`）
3. 在 NapCat WebUI 的插件管理页面启用该插件

目录结构应该长这样：

```
napcat/
└── plugins/
    └── napcat-plugin-welcome/
        ├── index.mjs
        └── package.json
```

### 方法二：从源码构建

```bash
git clone https://github.com/DSword91/napcat-plugin-welcome.git
cd napcat-plugin-welcome
npm install
npm run build
```

构建后 `dist/` 目录下生成 `index.mjs` 和 `package.json`，把整个 `dist/` 目录的内容复制到 NapCat 的 `plugins/napcat-plugin-welcome/` 下即可。

## 配置

在 NapCat WebUI 的插件配置面板可以修改这些选项：

| 配置项 | 默认值 | 说明 |
|--------|--------|------|
| 启用的群号 | （空） | 多个群号用逗号分隔 |
| 欢迎消息 | `欢迎加入！🎉\n\n有问题随时在群里问~` | 支持 `\n` 换行，自动 @ 新成员 |
| 欢迎图片路径 | （空） | 本地图片文件路径，留空则不发送图片 |

### 图片配置说明

将图片文件放在 NapCat 能访问到的路径，然后在配置中填入绝对路径即可。

例如：`/path/to/welcome.gif`

支持 jpg、png、gif 等常见图片格式。

## 注意事项

- 本插件使用 `plugin_onevent` 生命周期钩子（而非 `plugin_onmessage`），因为入群通知属于 notice 事件而非 message 事件
- 需要 NapCat ≥ 4.14.0 才支持 `plugin_onevent`

## 兼容性

- NapCat ≥ 4.14.0

## License

MIT
