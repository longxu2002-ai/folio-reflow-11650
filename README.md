# 装订前的最后一页
一道独立的专家级 SVG 加载动画题。模拟印务编辑在排版完成后又收到一张插页的情况。页签保留稳定标识；纸页翻转发生在确认排版的瞬间。

## 离线运行
下载完整目录并解压。保留 reference/index.html 与同级 press.js，直接用现代 Chrome 或 Edge 打开前者，UTF-8，无构建、服务器、网络或素材下载。输入表已内置，无须选择本地文件。浏览器需支持 SVG、Web Animations 和 ES2020。

先按一次「回放下一事件」，观察 4/4 退到 2/5。再按一次注入旧回调。继续点至第 12 步，期间会暂停、失败、重试、删页。复位后可自行选位置改稿，选择自动排版或手动确认。重试仅重新入队，还需确认或启动自动排版。演示从初稿开始，手动改稿会退出演示。刷新重置，不保存相册。

## 材料
1. [委托及编号](brief/commission.md)
2. [页表和事件](inputs/run.csv) · [轮廓与依赖图](inputs/layout.svg)
3. [参考入口](reference/index.html) · [队列与动画](reference/press.js)
4. [验收与复测](rubric/acceptance.md) · [自动化检查](rubric/check.cjs) · [实测记录](evidence/results.json) · evidence 下的宽窄屏 PNG

[SOURCES.md](SOURCES.md) 记录文件来源与 SHA-256。[LICENSE.md](LICENSE.md) 说明使用权。

## 内置离线自测
在 reference/index.html 展开「离线自测 · 全部 13 个状态」，按「从初稿运行自测」。只需支持 SVG 与 Web Animations 的现代浏览器，断网即可，无需安装 Node、Playwright 或特定版本的 Chrome。自测直接触发成品复位与回放按钮，按 inputs/run.csv 独立给出的 13 行预期，比对页序、版号、已确认 ID 前缀、计数、进度条、状态以及迟到回调被忽略的记录。应见 13 / 13 通过，最终 R3 的四页全部完成；任一行出现 × 即失败。可重复运行。
