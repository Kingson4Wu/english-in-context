# 可观测性与故障定位 · Observability in an Incident

本章模拟 API 延迟升高。练习用英语把「用户可见影响」「信号」「暂定假设」和「验证步骤」分开，并做一次简短交接。

## 信号分别能回答什么

| 词语 | 可以怎么问 | 含义和使用边界 |
| --- | --- | --- |
| metric | Is p95 latency up for all traffic or only for a single region? | 指标汇总数据。明确测量区间和分组。 |
| log | Do we have structured logs for the timed-out requests? | 日志记录事件。用字段筛选，并注意敏感信息。 |
| trace / span | Which span accounts for most of the latency in these traces? | trace 描述一个请求或操作的路径；span 表示其中一段工作。 |
| correlation | Can we correlate that log entry with the request’s trace ID? | 用共用标识关联同一请求的信号。关联到同一请求并不自动证明谁造成故障。 |
| sampling | Do our traces include enough requests from the affected cohort? | 抽样可能遗漏部分请求。不能用未看到来证明不存在。 |
| user impact | Are users waiting longer, or are requests actually failing? | 延迟、失败和受影响范围都要说明。 |
| time window / baseline | Let’s compare the same endpoint over the same time window. | 尽量使用可比口径。单点尖峰也要结合流量看。 |

OpenTelemetry 对 traces、metrics、logs 等 signals 分别说明。具体采样策略、字段名、告警机制与仪表盘口径以各团队实现为准。 [OpenTelemetry Signals](https://opentelemetry.io/docs/concepts/signals/) · [Traces and spans](https://opentelemetry.io/docs/concepts/signals/traces/)

## 用证据而非猜测推进讨论

> **Observation:** Checkout p95 rose from 320 ms to 620 ms in the EU region at 09:20 UTC. The error rate is currently unchanged.  
> **Hypothesis:** A slow inventory call may be contributing. The sampled traces we reviewed show long spans there.  
> **Next check:** I’ll compare the EU inventory-call timings against another region and look for a matching increase in traffic. I’ll update the incident thread in ten minutes.

**p95** 是第 95 百分位。可用 **roughly 95% of the observed requests were at or below that latency** 向非技术同事解释测量窗口内的数值。多个窗口或群组的 p95 不能直接平均得到整体 p95。

## 练习

Dashboard 显示 EU 区请求延迟增大，但你只看到两条有明显慢数据库 span 的 trace。写一条事故更新，保留地区范围、假设和下一步，别把两条 trace 写成根因证据。

<details>
<summary>参考答案</summary>

> We’re seeing higher latency in the EU region. Two sampled traces show a slow database span, so the database is one hypothesis. I’ll check a broader sample and compare database timings across regions before drawing a conclusion.

若尚不知道出现的时刻、受影响端点或用户是否失败，可在更新里说明正核对这些信息。

</details>

[排障与事故通报](debugging.md) · [练发布前后的观察](release-delivery.md)
