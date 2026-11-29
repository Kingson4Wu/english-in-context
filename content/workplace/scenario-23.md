# 23 · 研究、数据和 AI：说清楚结果支持多大的结论

**对象与目标：** 产品、工程、经理和业务伙伴。避免把受访者看法、相关关系或一次模型测试说成普遍事实。

**表达顺序：** 观察 → 样本与方法 → 可以支持的解释 → 不能支持的结论 → 下一步。

| 核心表达 | 中文与用法 |
|---|---|
| We observed [a recurring issue] in [this sample]. | 在这个样本中，我们观察到反复出现的问题。 |
| This suggests [a usability issue], but it doesn’t establish [how common it is]. | 这提示可能存在可用性问题，但不能确定普遍程度。 |
| The result depends on [the evaluation set and scoring criteria]. | 结果取决于评估集和评分标准。 |
| Before generalizing, we should [test with another user group]. | 推广结论前，应在另一类用户中测试。 |

**原创对话**

**Manager:** The model scored 90%. Are we ready to launch?  
模型得分 90%，可以上线了吗？

**You:** It answered 90 of our 100 test questions correctly under the current rubric. That doesn’t yet tell us how it performs on all customer questions.  
按当前评分标准，它正确回答了 100 道测试题中的 90 道。这还不能说明对所有客户问题的表现。

**Manager:** What else do we need?  
还需要什么？

**You:** We should review the failure types and test questions from the workflows we haven’t covered.  
应检查错误类型，并补测尚未覆盖的工作流程。

**Manager:** So what can we conclude today?  
今天能得出什么结论？

**You:** It meets our target on this test set. I recommend a limited evaluation in the intended workflow before making a wider release decision.  
它在这个测试集上达到目标。我建议先在预期流程中做有限评估，再决定是否扩大上线。

**三个易混表达：**

- “Users said they would use it.” 用户表示愿意使用，不等于“Users used it.” 用户实际使用了。
- “X is associated with Y.” X 与 Y 相关，不等于“X caused Y.” X 导致 Y。
- “The answer sounds plausible.” 答案听起来合理，不等于“The answer is supported by the source.” 答案有来源支持。

**语气提示：** 清楚表达局限不等于没有观点。可以同时说：“The evidence is limited, but the cost of this test is low, so I recommend proceeding with the test.” 把结论力度与行动建议分开。

**练习 23：** 改写“Our AI is 95% accurate, so customers can trust it.”。设定：内部 200 题评估中 190 题通过评分；未测试所有客户场景；建议先审查错误类型，再做有限试点。

**相关语法** [G05](grammar-05.md) · [G16](grammar-16.md)

<details>
<summary>查看参考答案</summary>

The system passed 190 of 200 questions in our internal evaluation under the current scoring criteria. We haven’t tested all customer workflows, so we shouldn’t present that as a general accuracy guarantee. I recommend reviewing the failure types first, then running a limited pilot in the intended workflow.

**检查点：** 题目、范围、评分口径与限制清楚；没有泛化为所有场景都可靠。

</details>

[返回科技职场专题](README.md)
