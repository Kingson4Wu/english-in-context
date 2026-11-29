# 32 · 测试与验收：区分通过检查和满足用户需要

| English | 中文 |
|---|---|
| What are the acceptance criteria for this change? | 这项改动的验收标准是什么？ |
| The automated tests passed, but the user flow still needs review. | 自动化测试通过了，但用户流程仍需检查。 |
| I can reproduce the issue with these steps. | 按这些步骤我能复现问题。 |
| The actual result differs from the expected result. | 实际结果与预期不同。 |
| Which environment did you test this in? | 你在哪个环境测试的？ |
| Could you include the build number in the report? | 能否在报告里写上构建版本号？ |
| This issue affects only newly created accounts in our test. | 在我们的测试中，问题只影响新建账号。 |
| We haven’t verified the behavior after an upgrade yet. | 我们还未验证升级后的行为。 |

**短对话**

- **PM:** Is it ready for acceptance? / 可以验收了吗？
- **QA:** The main flow passed, but the upgrade path is unverified. / 主流程通过了，但升级路径还没验证。
- **PM:** What do you need to complete that? / 还需要什么才能完成？
- **QA:** A test account created on the previous version. / 需要一个在上一版本中创建的测试账号。

**重点词汇：** reproduce 复现，reproduce an issue；regression 回归问题，a regression test；expected 预期的，expected behavior；verify 验证，verify a result。

**相关语法** [G02](grammar-02.md) yet 与完成状态；[G17](grammar-17.md) only 的修饰范围。

**练习 32：** 说明主流程通过，但还没测升级；请求一个旧版本账号。

<details>
<summary>查看参考答案</summary>

The main flow passed, but we haven’t tested the upgrade path yet. Could you provide an account created on the previous version?

</details>

[返回科技职场专题](README.md)
