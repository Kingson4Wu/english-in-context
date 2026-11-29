# 综合实战 · Decide Whether to Roll Out AI Search

这是一个自写的团队模拟，用来练跨岗位沟通。数字、系统和结论均为题设。

## 情境

你的团队计划为帮助中心加上 AI 搜索摘要。新界面正常显示，但慢网络下摘要可能晚于传统结果。离线评测中，多数常见问题回答改善，转人工场景才测了几个。产品希望本周给客服团队试用，工程师还要确认回退方案。

| 角色 | 希望知道什么 | 说法 |
| --- | --- | --- |
| 前端 | 摘要失败时页面如何呈现 | If the summary times out, should we keep the search results visible? |
| 后端 | 请求的超时和负载边界 | How long should we wait before falling back? |
| 数据 | 样本如何分层、指标怎么定义 | Can we report escalation cases separately? |
| AI 工程 | 线上行为和离线评测如何对应 | The offline score improved, but we haven't measured this in production. |
| 产品 | 先试哪一批、怎么决定扩大 | Can we start with the support team and agree on a stop condition? |

## 示例对话

> **Product:** Can we enable the summary for the support team on Thursday?
>
> **Frontend:** We can show the results first and add the summary when it's ready. If the summary fails, the results stay on screen.
>
> **AI engineer:** The held-out set looks better overall. We still have too few escalation cases to draw a conclusion for that group.
>
> **Backend:** Let's agree on a timeout and a rollback owner before the pilot.
>
> **Product:** Agreed. We'll limit the pilot to support and review fallback failures and escalation cases before expanding it.

用中文复述顺序：提出试点 → 说明降级行为 → 交代证据缺口 → 明确依赖与负责人 → 设定扩大范围之前要看什么。`Fall back to search results` 与 `roll back the release` 指两件事。前者是请求失败时使用仍可工作的路径，后者是撤回已推出的变更。

## 练习

1. 你是前端。用两句说明搜索结果先展示，摘要失败时用户仍能查看原始结果。
2. 你是数据同事。解释为什么整体分数不足以批准自动处理升级类请求，并给一个下一步。
3. 你负责会后总结。写三句包含试点范围、上线前需要确认的事，以及扩大范围的判据。
4. 用面试口吻解释一个决策取舍：为什么先做限定试点？

<details>
<summary>查看参考答案</summary>

1. We’ll render the search results first. If the summary fails to load, users can still use the original results.
2. The overall score doesn’t tell us how the model performs on escalation cases. I’d collect and review a separate set of those cases before enabling automatic handling.
3. We agreed to limit the pilot to the support team. Before launch, we’ll confirm the timeout and who can turn the feature off. We’ll review fallback failures and escalation cases before expanding the pilot.
4. A limited pilot lets us observe real usage while controlling the impact of failures. It gives us a way to validate the fallback and collect escalation examples before a wider release.

</details>

## 延伸练习

- 用[业务与产品](product.md)补一个面向业务的验收条件。
- 用[系统设计](systems.md)把回退负责人和验证方式说清楚。
- 用[AI 与评估](ai.md)说明要补的评测样本和结果边界。
- 用[工程交接](handoff.md)写一条接手人能执行的会后记录。

[返回软件工程专题](README.md)
