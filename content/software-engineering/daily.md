# 日常技术沟通 · Stand-up, Pairing and Technical Decisions

目标是让同事知道现在发生了什么、你需要什么、下一步由谁做。例中的团队、数据和时点均为教学设定。

## 一分钟同步

按「产出 → 当前工作 → 限制或阻碍 → 请求」组织。事项很简单时可以只说两句。阻碍会拖住下一步，风险可能尚未发生，分别用 `blocked on` 和 `at risk`。

| 英文 | 中文与场景 |
| --- | --- |
| I merged the pagination changes yesterday. | 昨天合并了分页改动。 |
| I’ve verified the happy path, but the empty state still needs a test. | 正常流程已验证，空状态还需要测试。 |
| I’m blocked on access to the staging database. | 我暂时拿不到预发布数据库的访问权限，这项工作因此卡住了。 |
| I can keep working on the UI while we wait for access. | 等权限期间仍可继续做界面。 |
| Friday is still the target. It depends on the staging results. | 目标仍是周五，取决于预发验证结果。 |
| Could you confirm who owns the schema change? | 能确认谁负责数据结构变更吗？ |
| I’ll post an update by 3 p.m. UTC. | 我会最迟在 15:00 UTC 发更新。 |

`Staging` 通常指上线前的验证环境，具体命名依团队而定。`I’ll check whether we can ship on Friday` 承诺的是确认能否发布。只有获得必要信息后才给发布承诺。

## 澄清技术讨论

| 对话动作 | 说法 |
| --- | --- |
| 确认发生位置 | When you say the page is slow, do you mean the first load or the interaction after it loads? |
| 暴露自己的假设 | I’m assuming the client can recover by retrying. Does that hold for this endpoint? |
| 承认还不知道 | I haven’t checked that path yet. Let me verify it before we rely on it. |
| 邀请结对 | Could we pair for 15 minutes? I can walk you through what I’ve tried. |
| 尝试缩小范围 | Can we isolate this in a smaller example? |
| 说明两个选项 | We can fix it at the caller or change the shared API contract. |
| 推荐并解释 | I’d start with the caller because it has a smaller blast radius. |
| 让决定可追溯 | I’ll note the decision, the reason, and when we’ll revisit it. |

`Blast radius` 在工程语境中表示一次变更或故障可能波及的范围。`Revisit` 指在特定条件下重看决定，例 `We’ll revisit this if two more callers need the same behavior.`

## 结对排查对话

> **Developer:** I can reproduce the empty list after switching accounts, but only with cached data.
>
> **Teammate:** Does a fresh load fix it? That would help separate a cache issue from an API issue.
>
> **Developer:** It does in my local test. I’ll check whether the cache key includes the account ID.
>
> **Teammate:** I’ll compare the API responses in staging. Let’s sync after lunch.

中文脉络为「复现与条件 → 对照 → 可验证假设 → 分工」。`It does in my local test` 的证据只覆盖本地测试，不足以断言生产环境原因。

## 选择合适的语气

| 情境 | 说法 |
| --- | --- |
| 不确定时提出猜测 | The cache key might be missing the account ID. |
| 已从日志中看到具体行为 | In the trace I checked, both accounts used the same cache key. |
| 需要同意才能扩大范围 | If we want to fix the shared cache layer, can we agree on the scope first? |
| 明确反对当前实施 | I’d hold off merging until we’ve tested account switching. |

## 练习

1. 用三句英语汇报已完成查询界面、空状态测试待补、需要同事确认测试账号。
2. 同事说「API 不稳定」。追问发生环境、触发条件和错误表现。
3. 写一句提出小范围修复，再说什么条件出现时会重看方案。

<details>
<summary>查看参考答案</summary>

1. I’ve finished the search UI. The empty state still needs a test. Could you confirm which account I should use in staging?
2. Which environment did you see it in? Does it happen on every request or only for certain inputs? What error or status code do you get?
3. I’d fix the caller first. If another caller hits the same issue, we can revisit the shared contract.

</details>

延伸练习见 [代码评审](review.md)、[故障排查](debugging.md)和[工程交接](handoff.md)。

[返回软件工程专题](README.md)
