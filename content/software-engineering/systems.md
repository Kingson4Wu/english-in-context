# 系统设计与可靠性英语 · Systems and reliability

系统设计先说需要满足什么，再说数据流、取舍和故障验证。日常排障先描述影响和缓解措施，再确认原因。所有数值和事件是教学模拟。

## 先澄清约束

| 意图 | 英语句型 | 中文与用法 |
| --- | --- | --- |
| 问规模 | What's the expected peak request rate? | 预期峰值请求速率是多少？说明时间范围和单位。 |
| 问场景 | Is a slightly stale result acceptable on this screen? | 这个界面能接受稍旧的数据吗？把一致性问题落到用户动作。 |
| 问优先级 | If we have to choose, what's more important here: freshness or availability? | 若必须取舍，这里优先新鲜度还是可用性？ |
| 问成功标准 | How will we measure whether the change worked? | 如何衡量改动是否有效？ |
| 问恢复 | What should users see if the downstream service is unavailable? | 下游不可用时，用户应看到什么？ |
| 说明范围 | I'll focus on the read path first and return to writes after that. | 我先讲读路径，之后再说写路径。 |

## 数据流、容量和取舍

| 术语 | 搭配 | 日常例句 |
| --- | --- | --- |
| throughput · 吞吐量 | requests per second | We need to handle 500 requests per second at peak. 峰值要处理每秒 500 个请求。 |
| tail latency · 尾部延迟 | track p95 latency | The median is steady, but p95 has increased. 中位数稳定，但第 95 百分位上升了。 |
| backlog · 积压 | drain the queue backlog | How long will it take to drain the backlog at the current rate? 按当前速率消化积压需要多久？ |
| backpressure · 背压 | apply backpressure to producers | Can we slow producers when consumers fall behind? 消费者跟不上时能否放慢生产者？ |
| failure mode · 故障模式 | identify a failure mode | What happens if a retry arrives while the first request is still running? 第一条请求还在处理时重试会怎样？ |
| graceful degradation · 平滑降级 | serve a simpler response | We could return the summary when recommendations are unavailable. 推荐不可用时可以返回摘要。 |
| single point of failure · 单点故障 | remove a single point of failure | Does this component have a failover path? 这个组件有故障转移路径吗？ |
| rollout / rollback · 渐进发布／回退 | roll out to a small segment / roll back the release | Let's start with a small segment and define when to pause or roll back. 先覆盖一小部分用户，约定暂停或回退条件。 |

p95 是分布里的百分位。约 95% 的观测值在该阈值及以下。报告时写清取样时间、对象和聚合口径。监控还应核对流量、错误与资源饱和度，避免只看平均数。 [Google SRE Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/)

## 证据与恢复

- **metrics** 是运行时数值。 **logs** 记录事件。 **traces** 记录一次请求等操作跨组件经过的路径。结合请求标识、时间窗口和对照样本，避免仅凭同时发生就下因果结论。 [OpenTelemetry Signals](https://opentelemetry.io/docs/concepts/signals/)
- **Readiness** 回答是否该接流量，**liveness** 则帮助判断是否重启容器。在 Kubernetes 中，readiness 失败可将相应端点标为未就绪，liveness 持续失败可能触发重启。是否启动探针和何时触发由配置决定。 [Kubernetes Probes](https://kubernetes.io/docs/concepts/workloads/pods/probes/)
- **Mitigated** 表示影响已缓解。 **Resolved** 用于按团队标准确认故障结束。根因仍需排查时说 **The error rate has returned to its baseline. We're still investigating the trigger.**

## 模拟对话 · 响应慢了

**On-call:** Since 14:00 UTC, p95 latency on search has doubled. The error rate is still within its usual range.  
从 UTC 14:00 起，搜索 p95 延迟翻倍了，错误率仍在通常范围内。

**Engineer:** Most of the added time appears in the read from the catalog service. Is that true for both cached and uncached requests?  
增加的时间似乎主要出现在读取目录服务时。缓存命中和未命中的请求都这样吗？

**On-call:** Only cache misses in the traces we've looked at. I'll check the database load and whether we can pause the rollout safely.  
目前查看的链路里只有缓存未命中才这样。我会检查数据库负载，以及能否安全暂停发布。

**Lead:** Let's post the impact, the current mitigation status, and a time for the next update. We can record the suspected cause separately.  
发布影响、当前缓解状态和下次更新时间。疑似原因单独记录。

## 面试练习 · 设计可扩展的搜索建议

**Prompt** — Design a typeahead service. How would you handle high read traffic and a temporary downstream failure?

> I'd clarify the response time target, freshness requirements, and peak read volume. I'd sketch the read path and decide which suggestions may be cached, including how to refresh them. If downstream reads fail, I'd consider serving recent cached suggestions within a defined freshness limit. I'd test peak load and failures and review p95 latency, error rate, and cache hit rate.

## 自练

1. 把 “The database caused the incident” 改写成观察、假设和核实计划。
2. 用英语提出两项回退或停止继续发布的条件。
3. 在面试里解释吞吐量和延迟区别。

<details>
<summary>查看参考答案</summary>

1. Slow database reads account for most of the added time in the sampled traces. The database might be the bottleneck. I'll compare slow and healthy requests and check database load before drawing a conclusion.
2. Let's pause the rollout if the error rate exceeds the agreed threshold or p95 latency stays above the target for the agreed time window.
3. Throughput tells us how much work the system completes per unit of time. Latency tells us how long an individual request takes.

</details>

[返回软件工程英语](README.md)
