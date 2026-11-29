# 前端英语 · Frontend engineering

用英语描述用户操作、页面状态、浏览器证据和前后端边界。下面的对话、指标与故障都为教学模拟。

## 从现象到验证

| 工作意图 | 英语说法 | 中文与使用提示 |
| --- | --- | --- |
| 交代环境 | I can reproduce it on mobile Safari in the staging build. | 我在预发布版本的移动端 Safari 上能复现。附版本或设备时更容易排查。 |
| 描述用户动作 | Open the filter panel, select a date range, and tap Apply. | 打开筛选面板、选日期、点应用。按动作顺序说明。 |
| 区分预期与实际 | I expected the list to show an empty state, but the spinner never stopped. | 预期显示空列表提示，实际一直加载。空数据与失败要分开。 |
| 框定复现范围 | So far, I've only seen it after navigating back. | 目前只在返回页面之后遇到。这里描述已观察到的范围。 |
| 分清响应与呈现 | The API returns the filtered results, but the UI still shows the previous list. | API 返回了筛选结果，界面仍显示旧列表。 |
| 提出可检验假设 | Could an earlier response be overwriting the latest results? | 会不会是较早请求的响应覆盖了最新结果？ |
| 请求同事核对 | Could you confirm which response belongs to the most recent request? | 能否确认哪条响应对应最近发出的请求？ |
| 说明改动边界 | This change keeps the filters in the URL. It doesn't change the API contract. | 改动把筛选条件保存在 URL 里，API 约定不变。 |

## 状态、布局与可访问性

| 术语 | 常见搭配 | 工作中的例句 |
| --- | --- | --- |
| rendering · 渲染 | render on the client / render on the server | Which part is rendered on the server? 哪一部分在服务端渲染？ |
| hydration · 水合 | hydration mismatch | The client rendered different text during hydration. 客户端水合时渲染出了不一样的文字。 |
| state · 状态 | derive state from the URL | Can we derive the selected tab from the URL? 能否根据 URL 推导选中的选项卡？ |
| stale response · 过时响应 | ignore stale responses | Let's ignore responses from requests the user has already superseded. 用户发出新请求后，忽略已被替代请求的响应。 |
| loading / empty / error state · 加载／空／错误状态 | handle each state separately | A successful response with no results should show the empty state. 请求成功但没有结果时应显示空状态。 |
| overflow · 溢出 | horizontal overflow | The table causes horizontal overflow at narrow widths. 窄屏上这张表造成横向溢出。 |
| focus order · 焦点顺序 | restore focus to the trigger | Return focus to the button when the dialog closes. 关闭对话框后让焦点回到触发按钮。 |
| accessible name · 无障碍名称 | give the icon button an accessible name | A screen reader should announce what this button does. 屏幕阅读器应能读出按钮的用途。 |
| keyboard interaction · 键盘交互 | verify keyboard behavior | Can I open and close this control using only a keyboard? 能否只用键盘开关这个控件？ |
| layout shift · 布局偏移 | reserve space for the image | Reserve space so the button doesn't move when the image loads. 给图片预留空间，避免加载后按钮移位。 |

先用原生语义元素处理能由浏览器提供的行为。若用原生按钮，可再验证名称、焦点和键盘操作；加 ARIA 属性不会自动给自定义控件补齐交互。不同框架的水合细节各有区别。 [W3C ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/)

## 讨论前端性能

- **LCP · Largest Contentful Paint**。用来判断视口中符合条件的主要内容何时画出。说 `LCP got worse on the product page` 时补充设备、样本和对比周期。
- **INP · Interaction to Next Paint**。关注用户交互到下一次绘制的延迟。若只量了一个点击，说明量的是这个点击，整页 INP 可另核实。
- **CLS · Cumulative Layout Shift**。衡量意外布局偏移。怀疑按钮跳动时，描述是图片填充造成位移，还是用户主动展开了面板。
- **lab data / field data**。一次本地测试有助于定位原因，用户实际体验还要看现场数据。可以说 `The trace gives us a lead. Let's check whether field data shows the same pattern.` [web.dev Web Vitals](https://web.dev/articles/vitals)

## 模拟对话 · 筛选结果跳回旧值

**Frontend:** When I switch filters quickly, the list briefly shows the latest results and then jumps back.  
快速切换筛选时，列表先短暂显示最新结果，然后跳回去。

**Backend:** Do both requests return the expected result for their own filter?  
两次请求各自返回的内容符合自己的筛选条件吗？

**Frontend:** Yes. The older request finishes last. I think its response is overwriting the current view.  
符合。较早发出的请求最后才完成。我怀疑它的响应覆盖了当前界面。

**Reviewer:** Can we associate each response with its request and render only the latest result? Please add a test with the responses arriving out of order.  
能否把响应关联到各自的请求，只渲染最新结果？请补一个响应乱序返回的测试。

## 面试练习 · 设计一张可筛选列表

**Prompt** — How would you build a searchable list that works on mobile and remains usable when requests are slow?

**回答顺序** — 问清条件和数据量，描述状态，说明乱序策略，最后说怎么验证。

> I'd start by clarifying whether the filters need to survive a reload or be shareable. I'd make the loading, empty and error states explicit, and ignore results that belong to an outdated request. I'd verify keyboard access, test the relevant narrow layouts, and simulate slow and out-of-order responses.

## 自练

1. 用一句话报告「折叠区关闭后焦点去了页面顶部」，再提出一条具体修复请求。
2. 本地测试 LCP 快了 200 毫秒。用英语报告结果并说明仍要验证什么。
3. 用 `expected` 和 `actual` 写两句指向可观察界面的故障说明。

<details>
<summary>查看参考答案</summary>

1. When I close the panel, focus jumps to the top of the page. Could we restore focus to the button that opened it?
2. LCP improved by 200 milliseconds in our local test. We still need to check whether real users see a similar improvement.
3. I expected the selected filters to remain visible after navigating back. Instead, the filters were cleared.

</details>

[返回软件工程英语](README.md)
