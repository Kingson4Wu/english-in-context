# 数据英语 · Data and databases

日常讨论从「一行数据代表什么」开始，再说该结果怎么算、有哪些边界。数据、日志和对话均为教学模拟。

## 数据口径说法

| 术语 | 搭配 | 例句 |
| --- | --- | --- |
| grain · 数据粒度 | at the account level | What's the grain of this table, one row per event or one per account? 这张表一行代表一个事件还是一个账号？ |
| join key · 连接键 | join on the account ID | Are both sides unique on this key? 连接两侧的键都唯一吗？ |
| duplicate · 重复记录 | deduplicate by event ID | Can we deduplicate by event ID before counting conversions? 计算转化前能否按事件 ID 去重？ |
| denominator · 分母 | define the denominator | Does the denominator include all invited users or only active users? 分母包括受邀用户还是仅活跃用户？ |
| cohort · 同批群组 | compare cohorts | Are we comparing users who signed up in the same week? 比的是同一周注册的用户吗？ |
| time window · 时间窗口 | align the time windows | Let's align the time windows and use the same timezone. 统一时间窗口和时区。 |
| missing value · 缺失值 | distinguish missing from zero | A missing value isn't necessarily zero. 缺失值未必是零。 |
| freshness · 新鲜度 | report the last successful refresh | This dashboard was last refreshed at noon UTC. 看板最后一次刷新是 UTC 中午。 |
| backfill · 回填 | backfill historical records | Can we backfill last week's data without double-counting it? 能回填上周数据且不重复计数吗？ |
| reconciliation · 对账／核对 | reconcile the two totals | Let's reconcile the totals by day and by source. 按日期和来源核对两个总数。 |

## 排查慢查询

1. **先说明症状** — The query slowed down after we extended the date range. 扩大日期范围后查询变慢。
2. **再看证据** — The plan estimates far fewer rows than the query actually processes. 执行计划的估计行数远小于实际处理行数。
3. **限定判断** — This suggests a row-estimation issue, but we'd need to check the filters and the data distribution. 这提示行数估计可能有问题，还要检查筛选和数据分布。
4. **报告验证条件** — We compared the same query and date range on a representative dataset. 用相同查询与日期范围，在有代表性的数据集上比较。

在 PostgreSQL 中，EXPLAIN 展示计划和估计，EXPLAIN ANALYZE 实际执行语句并给运行信息。执行有写入等副作用的语句前，先确认环境和安全措施。执行计划的成本估值不能直接当成毫秒。 [PostgreSQL Using EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html)

## 事务与迁移

| 工作意图 | 英语说法 | 中文 |
| --- | --- | --- |
| 确定一致性约定 | Can another job change these rows between the read and the write? | 读写之间，其他任务能改这些行吗？ |
| 明确范围 | Which updates have to commit together? | 哪些更新必须一起提交？ |
| 阐明变更顺序 | Let's add the new field, backfill it, and verify the counts before switching reads. | 先新增字段与回填，再核对计数，最后切换读取。 |
| 询问恢复方案 | Can the previous version still read the data after the migration? | 迁移后旧版本还能读取数据吗？ |
| 请求验证 | Please compare a sample of records before and after the backfill. | 请抽样比较回填前后记录。 |

隔离级别的实际表现依数据库而异。比如 PostgreSQL 在默认的 Read Committed 下，同一事务内，后一次 SELECT 可以看到第一次 SELECT 开始之后、第二次 SELECT 开始之前由其他事务提交的数据。说明数据库、隔离级别和语句顺序，再讨论预期行为。 [PostgreSQL Transaction Isolation](https://www.postgresql.org/docs/current/transaction-iso.html)

## 模拟对话 · 两张看板数字不一致

**PM:** Why does the dashboard show more conversions than the weekly report?  
为什么看板显示的转化多于周报？

**Data engineer:** The dashboard counts events. The report counts unique accounts. A single account can trigger more than one event.  
看板按事件计数，周报按唯一账号计数。同一个账号可以触发多次事件。

**PM:** Which number should we use to answer how many accounts completed setup?  
要回答多少账号完成配置，该用哪个数？

**Data engineer:** Use unique accounts, and let's agree on the cutoff and what completion means before we publish it.  
用唯一账号，发布前统一截止时间和完成的定义。

## 面试练习 · 审核转化率

**Prompt** — Two dashboards give different conversion rates for the same release. How would you investigate?

> I'd check the numerator and denominator first, then confirm the date range and timezone. Next, I'd compare how the teams handle duplicate events, late arrivals and missing records. I'd trace a few example accounts through both pipelines and share a reconciliation table that explains the difference.

## 自练

1. 把 “The dashboard is wrong” 改成一句可核对的观察和一个待确认的问题。
2. 用英语说明「连接后行数翻倍，尚不确定是重复数据还是预期的一对多」。
3. 说明为什么迁移验证应包含旧客户端读取。

<details>
<summary>查看参考答案</summary>

1. The dashboard reports 180 completions, while the weekly report shows 150. Do they use the same definition of completion?
2. The row count doubled after the join. We need to check whether that's caused by duplicate records or an expected one-to-many relationship.
3. We need to verify that the previous version can still read the migrated data, in case we have to roll back the application.

</details>

[返回软件工程英语](README.md)
