# 编程面试 · Coding Interview Communication

重点是让面试官听见你的题意、假设、推理和自测。不同公司的流程和评估内容可能不同，面试前以邀请函及招聘方的说明为准。 [Amazon 软件开发面试说明示例](https://www.amazon.jobs/content/en-gb/how-we-hire/interview-prep/software-development-topics)

## 开始时先问清

| 任务 | English |
| --- | --- |
| 复述输入和输出 | Let me restate the problem. We take a list of IDs and return the first ID we encounter for a second time. |
| 确定无答案时的行为 | What should I return if there's no duplicate? |
| 确认数据特性 | Can IDs repeat more than twice? Can the input be empty? |
| 确认输入限制 | Is there an upper bound on the number of IDs? |
| 明确能否修改输入 | May I modify the input, or should I preserve it? |
| 先跑一遍具体例子 | Let me walk through a small example before I code. |

本练习将「第一个重复 ID」定义为**从左到右扫描时，最先看到第二次的 ID**。例如 [4, 7, 7, 4] 返回 7。若按首次出现顺序选择重复 ID，答案则是 4。实际面试中可以用这个例子帮双方对齐定义。

## 讲解解法与复杂度

| 表达 | 怎么用 |
| --- | --- |
| start with a straightforward solution | 先讲一个容易理解的初版解法 |
| keep a set of IDs we’ve already seen | 在集合中保存已经看过的 ID |
| return as soon as we find a match | 找到匹配后立刻返回 |
| make one pass over the input | 顺序遍历一次 |
| state the loop invariant | 说明循环中持续成立的条件 |
| trade extra space for fewer repeated scans | 用额外空间减少重复扫描 |
| use O(n) additional space in the worst case | 最坏情况下用 O(n) 额外空间 |
| assume average constant-time hash lookups | 明示哈希查找平均常数时间的假设 |

这道题可以从左到右把未见过的 ID 放入哈希集合，第一次发现当前 ID 已在集合中时返回它。循环处理第 i 个 ID 前，集合含已处理前缀中的 ID。设 n 为输入长度，在哈希集合查询和插入平均常数时间、ID 的哈希和比较成本有界的假设下，扫描平均 O(n)，最坏情况下可保存 O(n) 个不同 ID。讨论哈希表的实际复杂度时，应说明实现和输入前提。 [MIT OpenCourseWare 哈希基础](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/resources/lecture-4-hashing/)

## 对话 · 发现题意可能有歧义

> **Interviewer:** Return the first duplicate ID.
>
> **面试官：** 返回第一个重复 ID。
>
> **Candidate:** For [4, 7, 7, 4], would you expect 7, because its second occurrence comes first?
>
> **候选人：** 对这个输入，您期望返回 7 吗？因为它的第二次出现更早。
>
> **Interviewer:** Yes. Return None if there is no duplicate.
>
> **面试官：** 是的。如果没有重复就返回 None。
>
> **Candidate:** I'll scan the list once and keep a set of IDs I've seen. Before adding an ID, I'll check whether it is already in the set.
>
> **候选人：** 我会扫描列表一次，用集合记录见过的 ID。加入前先检查它是否已在集合里。
>
> **Interviewer:** How would you test it?
>
> **面试官：** 你会怎么测试？
>
> **Candidate:** I'd start with an empty list, a list without duplicates, and a case where the second occurrences arrive in a different order from the first ones.
>
> **候选人：** 我会先测空列表、无重复列表，还有一组第二次出现顺序和第一次出现顺序不同的输入。

## 卡住时怎样说清当前思路

- “I think I’ve missed a case. Let me trace the loop on this input.” 发现可能漏边界，边检查边说。
- “I’m adding the current ID too early. I need to check whether it’s already in the set.” 指出具体出错时机和修正动作。
- “I can explain why the approach works, then compare it with a sort-based option.” 先证明当前解法，再讨论替代。排序会丢失初始顺序，若要用排序方法须额外处理原始索引。

## 练习

用四句话讲明方案。包括题意、数据结构、复杂度和一个测试。补充一个可区分两种「第一个重复」定义的输入。

<details>
<summary>参考答案</summary>

I'll return the ID whose second occurrence comes first. I'll scan left to right and store previously seen IDs in a hash set. Assuming average constant-time set operations, the scan takes O(n) time on average and uses O(n) extra space in the worst case. For [4, 7, 7, 4], I expect 7, because I see it for the second time before I see 4 again.

</details>

[返回软件工程英语](README.md)
