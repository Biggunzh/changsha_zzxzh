# 茜茜的长沙旅行攻略 ♡

为你对象定制的长沙两日游 Vue 展示页。韩系奶油温柔风，带信件开场动画、图片放大下载、地图跳转、景点推荐。

## ✨ 功能清单

1. **信件开场**：首页弹出信件「茜茜，请收下这份长沙旅行攻略」，背景是目录下的照片。
2. **强制爱小游戏**：点「我不原谅」→ 撒娇文案满屏随机逃窜，点它会换位置换文案，直到点底部「我愿意原谅你」才进入主页。
3. **左目录 / 右内容**：左侧 sticky 目录按天+时段分组，右侧滚动内容，当前时段自动高亮。
4. **图片点击放大 + 下载**：缩略图懒加载，点开 Lightbox 可左右切换、一键下载（webp）。
5. **地图跳转**：每个景点三个按钮——「查看位置」「导航前往」「到下一站」，调用高德地图（手机唤起 APP，PC 打开网页版）。
6. **景点推荐**：每个景点都有「💡 茜茜专属推荐理由」文案（基于攻略内容扩展）。

## 🚀 本地预览

```bash
cd changsha-travel
npm install      # 首次
npm run dev      # 开发模式  http://localhost:5173
npm run preview  # 预览构建产物 http://localhost:4173
```

## 🌐 部署到公网（让对象从外部访问）

构建后 `dist/` 是纯静态文件，可部署到任意静态托管：

```bash
npm run build    # 产出 dist/
```

推荐方式（任选其一）：
- **Vercel / Netlify**：拖拽 `dist` 文件夹上传，或连接 Git 仓库自动部署，自带全球 CDN，加载快。
- **GitHub Pages**：把 `dist` 推到 `gh-pages` 分支。
- **自己的服务器**：把 `dist` 丢到 nginx 目录，`nginx -s reload`。
- **临时给对象看**：用 `npx vite preview --host` 后做内网穿透（cpolar / frp）。

`vite.config.js` 里 `base: './'` 是相对路径，部署到子目录也不会 404。

## ⚡ 性能优化（公网不卡）

- 图片从 9.9MB 压缩到 1.9MB（webp，压缩率 19%），大图均 30KB、缩略图 20KB。
- 缩略图懒加载（`loading="lazy"`），首屏只加载可视区图片。
- 大图与缩略图分离，列表先加载小图，点开才加载大图。
- JS 仅 40KB(gzip)、CSS 4KB(gzip)，首屏极轻。
- 已原谅状态用 `sessionStorage` 记住，刷新不重弹信件。

## 🗂️ 项目结构

```
changsha-travel/
├─ src/
│  ├─ assets/
│  │  ├─ cover.jpg          # 信封背景照片（你的照片）
│  │  ├─ photos/*.webp      # 31 张攻略大图
│  │  └─ thumbs/*.webp      # 31 张缩略图
│  ├─ components/
│  │  ├─ LetterIntro.vue    # 信件开场 + 强制爱追逐
│  │  ├─ GuidePage.vue      # 主攻略页
│  │  ├─ Sidebar.vue        # 左侧目录
│  │  └─ Lightbox.vue       # 图片放大/下载
│  ├─ composables/
│  │  ├─ useImages.js       # 图片资源映射
│  │  └─ useMap.js          # 高德地图跳转
│  ├─ data/guide.json       # 攻略结构化数据
│  ├─ styles/global.css     # 韩系主题
│  └─ App.vue
└─ vite.config.js
```

## ✏️ 想改文案 / 加景点？

编辑 `src/data/guide.json`，每个 place 字段：
- `recommend`：推荐理由文案
- `amapQuery`：地图搜索词
- `lng/lat`：高德坐标（可选，没有则用搜索）
- `photos`：图片 id 数组（对应 `assets/photos/pXX.webp`）

新增图片：把图丢进 `src/assets/photos/p32.webp` + `src/assets/thumbs/p32.webp`（Vite 会自动识别）。

## 💕 给对象的小心思

- 信件落款「永远爱你的宝宝」、追逐文案都是撒娇风。
- 想换背景照片：替换 `src/assets/cover.jpg`（建议竖版，≤1MB）。
- 想改称呼：`guide.json` 的 `for` 字段 + `LetterIntro.vue` 里的「茜茜」。

祝你们长沙之行开心 💌
