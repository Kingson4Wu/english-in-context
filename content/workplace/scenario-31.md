# 31 · 文档和代码评审：区分必须修改与可选建议

| English | 中文 |
|---|---|
| Could you explain the reasoning behind this approach? | 能否解释这种做法背后的考虑？ |
| This comment is a suggestion, not a blocker. | 这条是建议，不阻止当前推进。 |
| We need to address this before merging the change. | 合并改动前需要处理这一点。 |
| Would a smaller function make this easier to test? | 函数拆小一些会不会更便于测试？ |
| I may be missing some context here. | 这里可能有些背景是我不了解的。 |
| Could you add an example of the expected behavior? | 能否补一个预期行为的例子？ |
| I’ve addressed the required changes and replied to the remaining comments. | 必需修改已完成，其余评论也已回复。 |
| Thanks for catching that edge case. | 谢谢你发现那个边界情况。 |

**短对话**

- **Reviewer:** This could fail when the input is empty. / 输入为空时，这里可能失败。
- **Author:** Good catch. I’ll add a check and a test. / 发现得好，我会加上检查和测试。
- **Reviewer:** The naming comment is optional. / 命名那条是可选建议。
- **Author:** Understood. I’ll handle the failure case first. / 明白，我先处理失败情况。

**重点词汇：** blocker 阻碍项，a release blocker；edge case 边界情况，handle an edge case；rationale 理由，explain the rationale；address 处理，address a comment。

**相关语法** [G05](grammar-05.md) could 表示可能性；[G08](grammar-08.md) 被动语态说明状态。

**练习 31：** 写两条评审意见：缺少空输入处理必须修复；变量命名只是建议。

<details>
<summary>查看参考答案</summary>

Please handle empty input before merging this change. The variable naming comment is optional and doesn’t block the merge.

</details>

[返回科技职场专题](README.md)
