# 发布、灰度与回滚 · Release Delivery and Rollback

本章用一次搜索排序服务的灰度发布，模拟如何逐步放量。目标是用英语说清发布前置条件、继续或停止的触发信号，以及上线失败后的措施。示例阈值按练习设定。

## 发布评审怎么说

| 词语 | 英文表达 | 中文要点 |
| --- | --- | --- |
| deploy / enable | We’ll deploy the new binary today and enable the feature tomorrow. | 部署版本和开启功能可以在不同时间发生。 |
| canary / control | Let’s compare canary traffic against the control before increasing exposure. | 用小范围、有限时间的新版与对照比较，再决定是否扩大。 |
| ramp up / hold | Hold at five percent until we have enough requests to compare. | 将流量维持在 5%，待样本够了再看。 |
| gate / threshold | An error rate above one percent for five minutes will block promotion. | 超过阈值持续指定时长则阻止进入下一阶段。 |
| rollback / roll forward | Can we roll back the service, or do we need a forward fix for the migrated data? | 停止、回退和前滚修复是不同动作。服务版本可回退时，数据未必可一起回退。 |
| compatibility | Can old and new instances both read the schema during the rollout? | 发布过程中，新旧实例能否读取当前结构？ |
| health check / smoke test | The health check passed. Let’s still run a smoke test against the checkout flow. | 健康检查和关键用户路径的冒烟验证各有覆盖。 |

Google SRE Workbook 区分 canary 与 control，并以监控信号判断是否继续。比较错误率时核对样本量、负载与时间范围，避免把不同区域或不同类型请求直接当成等价对照。 [Google SRE Workbook](https://sre.google/workbook/canarying-releases/)

## 发布岗对话

> **Release lead:** We’re at five percent in the same region as the control. The canary error rate rose to 1.4%, and the control is steady at 0.3%.  
> **On-call engineer:** That’s above our threshold. How long has it been there, and how many requests have we seen?  
> **Release lead:** Six minutes, with 8,000 requests in the canary. I’m pausing promotion and turning off the flag.  
> **On-call engineer:** I’ll verify recovery on the dashboard. The migration will stay in place while we check compatibility.

最后两句分别说明停止发布、关闭功能和验证恢复。仅关闭 feature flag 时，部署的程序版本与已执行的数据迁移可能继续保留。

## 练习

本次发布说明写了 **stop if p95 exceeds 500 ms for ten minutes**。现在 p95 达到 510 ms，但只持续三分钟，错误率稳定，采样量达到要求。英语回答两句：说清当前是否触发规则，给出下一步并说明会继续看哪个条件。

<details>
<summary>参考答案</summary>

> We’re above the latency threshold, but we haven’t met the ten-minute stop condition yet. Hold at the current exposure and continue monitoring p95 and the error rate before promoting the release.

练习里的阈值独立于生产流程。若出现其他停止条件，应按事先约定触发，不能只盯这一个数字。

</details>

[练习跨团队发布](team-simulation.md) · [排障与事故通报](debugging.md)
