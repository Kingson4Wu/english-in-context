# 产品需求与业务取舍 · Product Requirements and Trade-offs

练习把「做个导出功能」变成开发、设计和测试都能判断的任务。下文的报表功能、客户和日期均为教学模拟。

## 从请求问到实际任务

| 工作意图 | English |
| --- | --- |
| 确认使用者与场景 | Who needs the export, and what will they do with it? |
| 了解当前替代做法 | How do they get the data today? |
| 核实频率和限制 | How often does this happen? Is there a deadline we need to meet? |
| 复述已确认的需求 | Let me check my understanding. Team admins need a weekly copy of the filtered results. |
| 识别尚未决定的事 | Do we need Excel support at launch, or can it follow later? |
| 明确场景边界 | Does this apply to archived reports as well? |

“A request” 是对方提出的要求，“a constraint” 是明确限制，“an assumption” 是目前用于推理、仍可验证的前提。尽量用一个具体问题确认请求背后的用途。

## 描述范围、验收与决策

| 表达或搭配 | 用法 |
| --- | --- |
| define the scope / narrow the scope | 定义或缩小范围 |
| be in scope for this release | 属于本次发布范围 |
| defer something to a later release | 把功能延期到后续版本 |
| meet the acceptance criteria | 满足验收标准 |
| agree on a success metric | 就结果指标达成一致 |
| get sign-off from the product owner | 请产品负责人正式确认，以团队实际流程为准 |
| be blocked on a dependency | 因依赖项卡住 |
| leave a decision open | 暂未做决定 |
| confirm the owner and due date | 确认负责人和截止时间 |

验收标准描述可以核实的行为。可用 “Given …, when …, then …” 写一个具体例子，三段分别对应初始条件、动作和预期结果。 [Agile Alliance 对 Given–When–Then 的介绍](https://agilealliance.org/glossary/given-when-then/)

> Given a team admin has filtered the report to March, when they select Export CSV, then the CSV contains only rows matching those filters.
>
> 假设团队管理员把报表筛选到三月，当其选择导出 CSV 时，文件只应包含符合筛选条件的数据。

这条标准只覆盖一个情境。导出失败、权限变化和空结果等边界需要单独确认。结果指标可以另写，例如用实际工作流程检验管理员是否减少了手工抄表。指标的目标值与计算口径需共同确定。

## 对话 · 第一版做什么

> **PM:** A customer asked for Excel export. They prepare a weekly report and copy the rows by hand today.
>
> **产品经理：** 有客户想导出 Excel。他们每周做报表，现在得手动复制数据。
>
> **Engineer:** Do they need an Excel workbook, or would a CSV that opens in Excel work for the first release?
>
> **工程师：** 他们必须拿到 Excel 工作簿吗？第一版能否先提供在 Excel 中打开的 CSV？
>
> **PM:** Let's confirm that with them. They do need the exported rows to match the selected filters.
>
> **产品经理：** 我们跟客户确认一下。导出的数据行确实需要和当前筛选条件一致。
>
> **Engineer:** I can estimate the CSV option today. The delivery date depends on when we get the sample report and confirm the file format.
>
> **工程师：** 我今天可以估算 CSV 方案。交付日期取决于我们何时拿到示例报表并确认文件格式。
>
> **PM:** I'll own the format decision and follow up tomorrow. Please add the filter behavior to the acceptance criteria.
>
> **产品经理：** 格式决定由我负责，明天跟进。请把筛选行为写进验收标准。

## 容易过度承诺的句子

- “We can look into it today.” 表示今天可以开始调查。明确承诺时可以说 “I’ll look into it today and update you by 16:00 UTC.” 这个承诺的交付物是状态更新。
- “Friday is our target, pending QA.” 周五是目标，仍取决于 QA 验证。
- “The estimate assumes the export uses the existing filters.” 给估算加上前提，方便日后复核。
- “Which matters more for this release, the date or Excel formatting?” 让对方指出优先级，避免自己猜优先顺序。

## 练习

客户说「导出必须好用」。问一个用途问题和一个可测试的行为问题。然后写一条验收标准，最后写一句含前提的估算说明。

<details>
<summary>参考答案</summary>

- What do customers need to do with the export after downloading it?
- Should the downloaded file include all rows or only the rows that match the current filters?
- Given an admin has applied a date filter, when they download the CSV, then every exported row matches that filter.
- I can share an estimate after we confirm the expected file format and whether the existing filters can be reused.

</details>

[返回软件工程英语](README.md)
