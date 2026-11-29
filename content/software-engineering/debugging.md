# 排障与事故通报英语 · Debugging and Incident Updates

目标是把现象、证据、推测、缓解措施和后续动作分开。对话中的日志、时间及影响均为模拟。

## 报告可复现的问题

**模板**

- **Environment** · Staging, build 248, Chrome on Android.
- **Steps to reproduce** · Sign in, submit a search, and switch accounts before the results appear.
- **Expected behavior** · Results should belong to the active account.
- **Actual behavior** · The list sometimes shows results from the previous account.
- **Frequency and evidence** · Reproduced 3 out of 5 attempts in staging. See the internal trace linked in the issue.

`Reproduce` 表示按条件复现。`I couldn’t reproduce it locally` 表示本地没重现，不能据此断定线上没有问题。内部工单里只记录适合分享的脱敏信息。 [GitHub issue 模板](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/syntax-for-issue-forms)

## 从观察走到假设

| 表达 | 使用场景 |
| --- | --- |
| The timeouts started shortly after the deploy. | 描述时序。 |
| That timing suggests a possible link, but we haven’t confirmed the cause. | 明确相关线索的局限。 |
| Can we check whether requests to the old version fail too? | 提出可区分假设的对照。 |
| The logs show retries, but they don’t tell us why the upstream timed out. | 分清可见证据和未知原因。 |
| The trace shows where that request spent most of its time. | 用单次请求链路定位时间开销。 |
| Error rate returned to baseline after the rollback. | 报告恢复迹象和已执行动作。 |
| We’re still investigating what caused the regression. | 说明缓解后仍需理解回归原因。 |

常见可观测性词汇包括 `metrics`（指标）、`logs`（日志）、`traces`（请求链路）。发布前后对比只能提供线索，需要适当证据检验原因。 [OpenTelemetry signals](https://opentelemetry.io/docs/concepts/signals/)

## 事故更新对话

> **On-call engineer:** Some users can’t complete checkout. The error rate rose at 10:12 UTC. We’re checking whether the latest deploy contributed.
>
> **Incident lead:** Please roll it back if the rollback checks pass. I’ll post the next update in 20 minutes.
>
> **On-call engineer:** The rollback is complete, and the error rate is back at baseline. We’ll monitor it for another 15 minutes before closing the incident.

用户通报顺序可用「谁受影响 → 当前状态 → 已做或正在做 → 下一次更新时间」。角色名称依组织流程而变。 [Google SRE incident response](https://sre.google/workbook/incident-response/)

## 修复、缓解、恢复和复盘

- `mitigate the impact` 是先减轻影响，例如关闭部分流量或暂缓发布。
- `roll back the deploy` 是回退版本，省略为 `roll back`。名词用 `rollback`。
- `restore service` 表示服务恢复。可补恢复判据，例如 `Checkout success has held at its normal level for 15 minutes`。
- `follow up on the contributing factors` 是后续复盘可能的多项因素。复盘可写 `At the time, the alert covered only one region`，保持具体。
- `prevent recurrence` 是减少再次发生的风险。行动项写负责人、期限和验证方式。

## 练习

1. 发版十分钟后接口超时上升。写一句观察和一句待验证的假设。
2. 回退已缓解影响，怀疑原因仍未确认。写两句面向同事的更新。
3. 把 `It’s broken. We’re fixing it ASAP.` 改成说明用户影响和下一次更新时间的更新。

<details>
<summary>查看参考答案</summary>

1. API timeouts increased about ten minutes after the deployment. We’re checking whether requests to the previous version behave differently.
2. Error rates returned to baseline after the rollback. We’re still validating the cause and will review the traces this afternoon.
3. Some users can’t submit checkout. We’re investigating and will share another update by 14:30 UTC.

</details>

练口头通报见[工程听力](listening.md)。

[返回软件工程专题](README.md)
