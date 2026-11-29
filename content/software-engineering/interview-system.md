# 系统设计面试 · System Design Interview Communication

练习讲清需求、设计选择和失败时的行为。以下报表导出系统、用户量和时间指标都是练习设定，实际技术面试按招聘方的题目调整。

## 先确认使用方式，再画图

| 工作意图 | English |
| --- | --- |
| 确认主流程 | Who requests a report, and how do they retrieve it? |
| 限定面试范围 | I'll focus on requesting, generating, and downloading reports. I'll leave scheduling out unless you'd like to include it. |
| 询问使用量和尖峰 | How many export requests should we expect per day? Are there bursts at month-end? |
| 确认延迟目标 | Do users need the file immediately, or can they come back later? |
| 说明主要假设 | For now, I'll assume reports are small enough to store as individual files. |
| 主动留出讨论时间 | I'll sketch the main flow first, then we can dig into reliability. |

练习前提：内部管理员提交报表导出请求，页面应尽快确认接收，大多数文件可以在几分钟内生成。为了演练尖峰，假设排队长度在月末上升。数字需用来解释选择，区分「请求已接受」和「文件已生成」两个阶段的耗时。

## 一条可以讲清楚的链路

1. **The API checks access and creates a job record.** API 核验访问权限，创建任务记录。
2. **It returns a job ID so the client can check progress.** 返回任务 ID，让客户端查询进度。
3. **A background worker generates the file and stores it.** 后台 worker 生成并保存文件。
4. **The client shows whether the job is queued, running, complete, or failed.** 客户端明确显示排队、运行、完成或失败。
5. **We verify access again at download time.** 下载时重新核验权限。

这个例子适合讨论异步处理。队列把提交和执行分开，也带来状态追踪、重复处理、积压与失败处理。判断是否需要队列时可先问用户等待时间和任务量。

## 讨论取舍与故障

| 英文搭配 | 可用句 |
| --- | --- |
| decouple submission from processing | A queue decouples submission from processing. |
| handle a burst of requests | We'll discuss worker capacity after estimating the month-end burst. |
| tolerate duplicate deliveries | If our queue can deliver a message twice, the worker needs to handle that case safely. |
| retry a transient failure | We can retry a temporary storage error, with a limit on attempts. |
| expire generated files | We can expire generated files after an agreed retention window. |
| measure queue wait time | I'd measure queue wait time separately from file generation time. |
| reduce the blast radius | We could limit concurrent exports per tenant to reduce the impact of one busy tenant. |

若题目涉及灾难恢复，可以问多久要恢复、允许丢失多久内产生的数据。RTO 关注恢复服务所容许的时间，RPO 关注故障前需要恢复到哪个数据时间点。两者由业务影响决定，表述时说清针对哪个服务和故障场景。 [AWS Well-Architected 恢复目标](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel13-bp01.html)

## 对话 · 先解释为什么异步

> **Interviewer:** Why put a queue between the API and the workers?
>
> **面试官：** 为什么在 API 和 worker 中间放队列？
>
> **Candidate:** Users can leave the page once we accept the request. The queue lets us limit how much report generation happens at once when demand spikes.
>
> **候选人：** 接收请求后，用户可以先离开页面。需求激增时，队列便于控制同时生成多少份报表。
>
> **Interviewer:** What if a worker completes the job but crashes before acknowledging the message?
>
> **面试官：** 如果 worker 执行完任务但没确认消息就崩溃呢？
>
> **Candidate:** If the queue redelivers the message, the worker should use the same job ID. I’d make publishing the result safe to repeat and define how we recover when the file is present but the job still shows as running.
>
> **候选人：** 如果队列重新投递，worker 应使用同一个任务 ID。我会让发布结果的操作可安全重复，并定义文件已存在、任务仍标为运行中时如何恢复。

## 练习

假设月末文件生成开始变慢。用三到四句英语说明你先看什么指标、怎样判断瓶颈，以及可能采取什么措施。再提一个需要面试官确认的问题。

<details>
<summary>参考答案</summary>

I'd look at queue wait time and generation time separately. If wait time rises while each job takes about the same time, I'd check worker utilization and backlog before adjusting capacity. I'd also limit per-tenant concurrency if one tenant is creating most of the backlog. How long can users wait for a report at month-end?

</details>

[返回软件工程英语](README.md)
