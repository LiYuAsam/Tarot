# Tarot

A tarot reading app for the web and VS Code, featuring card draws, card meanings, and AI-ready prompts.

## 项目简介

这是一个塔罗主题的小应用，当前支持两种使用方式：

- 作为独立网页运行
- 打包为 VS Code 插件，在编辑器内以 Webview 形式打开

项目目前包含抽牌、牌阵展示、牌义查看，以及便于复制给 AI 使用的解读提示词。

## 功能特性

- 支持多种塔罗牌阵抽取
- 支持查看单张牌详情与正逆位信息
- 支持牌库浏览
- 支持生成 AI 解读提示词
- 支持封装为 VS Code 插件

## 目录结构

```text
tarot/
  src/                # React 页面源码
  dist/               # 前端构建产物
  build/
    extension/        # VS Code 插件工程
    package-extension.sh
  index.html
  package.json
  vite.config.js
```

## 本地开发

本机 Node 通过 `nvm` 管理时，建议先切换版本：

```bash
nvm use 24.14.1
```

安装依赖：

```bash
npm install
```

启动开发环境：

```bash
npm run dev
```

构建网页：

```bash
npm run build
```

## VS Code 插件构建

先安装扩展侧依赖：

```bash
cd build/extension
npm install
```

然后回到项目根目录执行：

```bash
cd ../..
npm run build:extension
```

打包 `.vsix`：

```bash
npm run package:extension
```

如果你使用类 Unix 环境，也可以直接运行：

```bash
./build/package-extension.sh
```

## 在 VS Code 中测试

有两种方式：

1. 使用 `Install from VSIX...` 安装打包好的扩展
2. 直接打开 `build/extension`，按 `F5` 启动 Extension Development Host

安装后可通过命令面板执行：

```text
Tarot: Open Tarot
```

## 技术栈

- React
- TypeScript
- Vite
- Less
- VS Code Webview API

## 后续可扩展方向

- 增加更多牌阵与解读模板
- 接入 AI API，直接在插件内生成解读
- 增加侧边栏视图入口
- 增加多语言支持

## License

MIT

## GitHub Pages

项目根目录下已经添加了 GitHub Pages 自动部署工作流：

```text
.github/workflows/deploy-pages.yml
```

首次启用时，在 GitHub 仓库里完成下面几步：

1. 打开 `Settings -> Pages`
2. 把 `Source` 切换为 `GitHub Actions`
3. 推送一次 `main` 分支，等待 Actions 构建并发布

如果仓库地址保持为 `https://github.com/LiYuAsam/Tarot`，默认页面地址通常是：

```text
https://liyuasam.github.io/Tarot/
```

本地手动构建前，如果 Node 通过 `nvm` 管理，先执行：

```bash
nvm use 24.14.1
npm run build
```
