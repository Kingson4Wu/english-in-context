# 代码评审英语 · Pull Requests and Review Comments

目标是写清变更范围和验证证据，区分合并前必须处理的风险与可选建议。对话和代码场景均为模拟。不同团队的标签和合并门槛以本团队约定为准。

## PR 描述怎么写

| 项目 | 模拟例句 |
| --- | --- |
| 背景 | On an empty response, the results panel keeps showing the loading state. |
| 改动 | This PR switches the panel to the empty state once the request completes. |
| 范围 | The change only affects the search results panel. |
| 验证 | I added a test for an empty response and checked the flow in staging. |
| 风险或缺口 | The fallback for slow responses is unchanged. I haven’t tested it on a slow mobile network. |
| 请重点看 | Could you focus the review on the state transitions? |

写 `I verified X` 时说明环境或证据。只跑完单元测试可以写 `The unit tests passed`，系统级验证仍需另交代。GitHub 的评审可提交评论、批准或请求改动。 [GitHub PR 评审流程](https://docs.github.com/en/pull-requests/how-tos/review-pull-requests/reviewing-proposed-changes-in-a-pull-request)

## 评论的分量

| 力度 | 可以直接说 |
| --- | --- |
| 提问 | What behavior do we want if the request is cancelled? |
| 可选建议 | Consider renaming this variable to make its scope clearer. |
| 小问题 | Nit: could we use the same name as the adjacent component? |
| 需要先解决 | Please handle cancellation before merging. A late response can overwrite the results for the new query. |
| 建议独立处理 | This looks useful, but it can be tracked in a follow-up. |
| 同意有范围 | Looks good to me for the cases we covered. I haven’t checked the migration path. |

用观察和具体影响来解释拒绝或请求。例如 `This can return stale results when two requests finish out of order` 比 `This is wrong` 更容易行动。`Nit` 常用于轻微可选问题，若某条意见会阻止合并，应直接写出。 [Google Engineering Practices](https://google.github.io/eng-practices/review/reviewer/comments.html)

## 回复评审

> **Reviewer:** Please cover the case where the second request finishes before the first. Otherwise an older response can overwrite the current results.
>
> **Author:** Good catch. I’ve added a test for that order and made the UI ignore the older response.
>
> **Reviewer:** Thanks. Can you link the test in the PR description?
>
> **Author:** Done. I’ve also added a note about the cancellation path we still need to test.

- `Good catch` 是认可对方指出的具体问题。
- `I addressed this in the latest commit` 表示已处理，可以补哪个测试证明。
- `I read the requirement differently. Could we confirm it with the owner?` 可用来处理需求理解分歧。
- `Could you take another look?` 用于明确请求复审。

## 练习

1. 把 `Fix the error handling` 改成说明触发条件、用户影响和改动建议的评论。
2. 作者认为重命名可以另开任务。用英语肯定建议，并明确本次是否要做。
3. 写一个三句 PR 摘要，说明修复空结果的加载状态、已有测试、仍待验证的行为。

<details>
<summary>查看参考答案</summary>

1. When the request times out, the button stays disabled. Could we restore the enabled state and show a retry message?
2. That name would be clearer. It doesn’t affect the behavior of this fix, so I’d like to handle it in a separate PR. Is that okay with you?
3. This PR clears the loading state when search returns no results. I added a test for an empty response. I still need to verify the behavior on a slow connection.

</details>

更多对话见[日常技术沟通](daily.md)和[排查问题](debugging.md)。

[返回软件工程专题](README.md)
