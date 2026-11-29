# AI 工程英语 · AI, retrieval and evaluation

讨论模型时，把「我觉得更好」换成任务、数据、指标、误差类型和发布门槛。例子和数字均为教学模拟。

## 描述模型与数据

| 表达 | 中文与用法 |
| --- | --- |
| What task is the model supposed to perform? | 模型究竟要完成什么任务？先定义任务与成功条件。 |
| We need a baseline before we compare prompts. | 对比提示词前要有基线。基线可以是现有版本或简单规则。 |
| Did any test examples make it into training or tuning? | 测试样例是否进入训练或调参？警惕数据泄漏。 |
| This evaluation set underrepresents short queries. | 评估集对短查询覆盖不足。 |
| Can we break the results down by language and query type? | 能否按语言和查询类型拆分结果？ |
| The average improved, but the error rate rose on one slice. | 总体平均变好，但某个子集的错误率上升。 |

训练、验证和测试集承担不同用途。通常用训练集学习、验证集选择方案，并让测试集保有独立性。重复根据测试集调方案会削弱它作为独立检查的意义。 [Google ML Crash Course 数据集划分](https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets)

## 检索、生成与调用

| 术语 | 搭配 | 工作中可以怎么说 |
| --- | --- | --- |
| retrieval · 检索 | retrieve relevant passages | Did the retriever find the policy we needed? 检索器找到了所需的政策吗？ |
| context · 上下文 | provide enough context | Is the relevant paragraph actually in the context sent to the model? 对应段落真的传给模型了吗？ |
| grounded answer · 有依据的答案 | ground an answer in the source | The answer cites a source, but that source doesn't support the claim. 有引用，但来源不足以支持这个说法。 |
| unsupported claim · 缺乏依据的陈述 | flag an unsupported claim | Let's flag answers that introduce a deadline the source doesn't mention. 标出自行加入截止日期的答案。 |
| structured output · 结构化输出 | validate the output against a schema | The shape is valid. We still need to check the values. 格式正确，还需核对字段值。 |
| tool call · 工具调用 | validate tool arguments | Was the correct tool selected, and were the arguments valid? 是否选了正确的工具，参数是否有效？ |
| fallback · 降级路径 | return a safe fallback | What should we return if the model cannot verify the answer? 模型无法核实时返回什么？ |
| latency and cost · 延迟和成本 | report cost per successful task | Can we measure cost per successful task, including retries? 能否把重试也计入每个成功任务的成本？ |

## 评测结果怎么讲

- **Precision** 是预测为正的样本里，真正为正的比例。 **Recall** 是所有真实正样本里，被判为正的比例。要先说清哪个类别是正类。
- 假设系统标记 20 条内容，15 条确实符合目标条件，共有 30 条真实正样本。可以说：**Precision was 75%, and recall was 50% on this set.** 只在这组数据上成立。
- **Rubric** 是评分标准。例如能否给出受来源支持的答案，缺证据时是否承认无法确定，格式是否符合任务要求。
- **Regression set** 用来捕捉已知失败重现，**held-out set** 则用于更独立地检查泛化效果。如果反复用留出集的结果挑选版本，这组样本就参与了迭代。比较候选方案时，可锁定输入和评分标准并报告分项结果。用模型评分时，仍要对边界样本做人审抽查及校准。 [Google 分类指标](https://developers.google.com/machine-learning/crash-course/classification/accuracy-precision-recall) · [OpenAI Evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices)

## 模拟对话 · 新版本回答更完整了吗

**PM:** The overall score went up. Are we ready to release?  
总体分数上升了，可以发布吗？

**Engineer:** The candidate did better on exact policy questions, but it made more unsupported claims when the policy wasn't in the retrieved context.  
候选版在有明确条款的问题上更好，但当检索上下文没有相应政策时，产生了更多无依据的陈述。

**PM:** Can we tell whether the retriever missed the evidence or the model ignored it?  
能否判断是检索没找到证据，还是模型没用它？

**Engineer:** Let's label both stages on the same examples, check the disagreement cases by hand, and agree on the release criteria.  
我们给同一批例子的两个阶段分别标注，人工查看分歧样本，再约定发布标准。

## 面试练习 · 怎么评估一个知识库助手

**Prompt** — How would you evaluate an assistant that answers questions from an internal knowledge base?

> I'd define success as giving a correct answer supported by the available source, or saying the answer cannot be verified. I'd sample representative questions, including some without an answer in the corpus. I'd report retrieval coverage and answer correctness separately, inspect unsupported claims, and compare latency and cost against the current version on the same cases.

## 自练

1. 把 “This prompt is better” 改成可核对的英语结论。
2. 问清某个坏案例失败在检索还是生成。
3. 如果任务成功率提高、尾部延迟也增加，如何提出发布前的下一步？

<details>
<summary>查看参考答案</summary>

1. On the same evaluation set, the new prompt answered more policy questions correctly without increasing unsupported claims.
2. Did the retriever miss the relevant passage, or did the model receive it and still give the wrong answer?
3. The success rate improved, but p95 latency also increased. Let's compare both against the agreed release criteria and examine the slowest cases.

</details>

[返回软件工程英语](README.md)
