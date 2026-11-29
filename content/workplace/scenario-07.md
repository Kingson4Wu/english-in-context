# 07 · 复盘：把事实、原因假设和改进行动分开

**场景：** 一次发布延期。你需要推动改进，而不是急于认定谁导致了问题。

**表达顺序：** 事实 → 影响 → 原因假设 → 验证方法 → 改进行动。

| 可替换句型 | 中文与使用提示 |
|---|---|
| What we know so far is [the failure started after the configuration change]. | 目前已知故障发生在配置变更之后。时间先后不自动等于因果。 |
| One possible explanation is [a missing validation step]. | 一个可能的解释是缺少验证步骤。 |
| What evidence would help us confirm that? | 什么证据能帮助我们确认这一点？ |
| Let’s try [a pre-release check] and review the results after [two releases]. | 先尝试发布前检查，两次发布后看结果。 |

**示范对话**

**Sam:** The release was delayed by one day. What do we know about the cause?  
这次发布延迟了一天。关于原因，我们目前知道什么？

**Leo:** The staging environment used a different configuration from production.  
预发布环境与生产环境的配置不同。

**Nina:** Did that cause the failure?  
是这个差异导致失败的吗？

**Leo:** It’s our leading hypothesis. We still need to reproduce the failure with that configuration.  
这是目前最主要的假设。我们还需要用那份配置复现故障。

**Sam:** Let’s verify that first. Then we can decide what check to add.  
先验证，再决定增加什么检查。

**语言点：** “The change caused the failure.” 表示已经确认因果；“The change may have contributed to the failure.” 表示可能是影响因素。不要为了显得自信而去掉必要的限定。

**练习 07：** 把下面三条分别写成英文，并标注事实、假设、行动：支持请求本周增加 30%；可能因为新入口让更多用户发现了功能；下周按用户群分析请求来源。

**相关语法** [G07](grammar-07.md) · [G18](grammar-18.md)

<details>
<summary>查看参考答案</summary>

**Fact:** Support requests increased by 30% this week.  
**Hypothesis:** The new entry point may have helped more users discover the feature.  
**Action:** Next week, we’ll analyze where the requests came from, broken down by user group.

**自检：** may have 表示可能发生的过去情况。还应核查比较周期和统计口径，不能仅凭请求量增加判定体验变差。

</details>

[返回科技职场专题](README.md)
