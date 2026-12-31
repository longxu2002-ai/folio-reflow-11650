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
