# 技术交接与异步协作 · Technical Handoffs

目标是让接手人知道当前状态、如何核对、该做的下一步，以及在哪些情况下应该找谁。下列报表项目、角色及时间均为教学模拟。

## 一条交接消息的最小信息

| 信息 | English |
| --- | --- |
| 当前状态 | CSV export is enabled in staging. The production rollout is paused. |
| 已确认的范围 | We verified date filters for two sample reports. We haven't checked archived reports yet. |
| 查证位置 | The test results are in the release checklist. Start with the archived-report case. You can find it below the two verified cases. |
| 未解决的事 | The download behavior for archived reports is still an open question. |
| 下一步和负责人 | Could you confirm the expected behavior with Product and update the checklist by 15:00 UTC? |
| 何时升级处理 | If the behavior is still unclear by 15:00 UTC, keep the rollout paused and ping the release owner. |
| 确认接收 | Could you acknowledge the handoff and let me know if anything is missing? |

“一切正常”和“目前两项已测用例通过”传递的确定性不同。交接时尽量附可追溯的证据，并明确哪些还没看。Google 的事故管理资料给出了角色移交和维护实时记录的范例，可用于对比正式事故交接与日常项目交接。 [Google SRE Workbook 事故响应](https://sre.google/workbook/incident-response/) · [Google 文档实践](https://google.github.io/styleguide/docguide/best_practices.html)

## 区分团队协作用语

| 表达或搭配 | 用法 |
| --- | --- |
| hand over ownership | 移交负责权 |
| take over the investigation | 接手排查 |
| verify the current state | 核对当前状态 |
| pick up where we left off | 接着上次的位置做 |
| walk someone through a change | 带对方走一遍改动 |
| leave a note for the next shift | 给下个班次留记录 |
| follow up with Product | 找产品同事跟进 |
| escalate to the release owner | 将事项升级给发布负责人 |
| keep the rollout paused | 维持暂停发布 |
| confirm receipt / acknowledge the handoff | 确认收到交接 |

“I'm handing this over” 表示在移交。接手人可以回 “I’ve got the handoff” 表示收到，进一步用 “I’ll take ownership of the investigation until 17:00 UTC” 说明接管范围。

对于跨时区交接，可以同时写日期与时区，例如 “Thursday, 15:00 UTC”。接手人没确认时，按团队约定核实消息是否送达。

## 对话 · 下班前把排查移交给下一班

> **Outgoing engineer:** The rollout is paused. We've verified the new-report path in staging. The archived-report path still needs a test.
>
> **交接方：** 发布已暂停。我们在预发布环境验证了新报表流程。归档报表流程还需要测试。
>
> **Incoming engineer:** Which case should I run first, and where should I record the result?
>
> **接手方：** 我先跑哪个用例，结果记在哪？
>
> **Outgoing engineer:** Start with the archived-report example in the release checklist and record the result there. If it fails, keep the rollout paused and contact the release owner.
>
> **交接方：** 从发布清单里的归档报表用例开始，结果也记在清单里。失败的话维持暂停，并联系发布负责人。
>
> **Incoming engineer:** Got it. I'll run that case and post an update by 15:00 UTC, even if it's still being investigated.
>
> **接手方：** 明白。我会跑这个用例，最晚 15:00 UTC 发更新，即使问题还在排查也会同步。
>
> **Outgoing engineer:** Thanks. You've got the testing handoff. Product still owns the scope decision.
>
> **交接方：** 谢谢。测试交接给你了，范围仍由产品团队决定。

## 练习

用四句英语交接一个仍暂停的发布。已测新账号，通过。旧账号漏测。请接手人在 17:00 UTC 前发状态更新。只要旧账号用例失败，就继续暂停并找发布负责人。

<details>
<summary>参考答案</summary>

The rollout is still paused. The new-account test passed, but we haven't tested existing accounts yet. Could you run the existing-account case and post a status update by 17:00 UTC? If it fails, keep the rollout paused and contact the release owner.

</details>

[返回软件工程英语](README.md)
