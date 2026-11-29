# 行为面试 · Behavioral Interview Communication

练习用具体经历说明你怎样协作、判断和修正。这里的报表项目与数据均为模拟，回答时请替换成自己的经历。

## 用 STAR 安排事实

| 阶段 | English | 作用 |
| --- | --- | --- |
| Situation | Our pilot was due to start on Monday, and the export format was still undecided. | 交代背景与影响 |
| Task | I was responsible for making sure admins could get the weekly report. | 说明自己的职责 |
| Action | I asked the PM to confirm the required format and worked with QA to define two acceptance tests. | 讲明做过的动作与判断 |
| Result | The team started the pilot on schedule and deferred workbook support to a later release. | 交代实际结果 |
| Reflection | Next time I'd confirm the file format with a sample before asking for an estimate. | 补充复盘和下次调整 |

STAR 是组织答案的一种方法。Amazon 的面试说明将它列为准备方式之一。实际面试按题目与招聘方提示准备。 [Amazon 面试准备示例](https://amazon.jobs/content/en-gb/how-we-hire/sde-iii-interview-prep)

## 区分团队结果与个人行动

| 沟通目标 | 可用句 |
| --- | --- |
| 说明共同完成的结果 | As a team, we shipped the pilot on schedule. |
| 界定个人贡献 | My part was to define the acceptance tests and review the sample exports. |
| 交代决定权 | The PM owned the release decision. I provided the evidence and recommended a smaller scope. |
| 坦承最初的判断 | I initially assumed the format wasn't important. The sample report showed why it mattered. |
| 说清楚如何回应分歧 | I asked what each option would cost us and restated the disagreement in terms of scope and timing. |
| 限定结果的证据 | We saw fewer manual corrections in the pilot. We didn't measure the effect after the full rollout. |
| 提供可以核实的依据 | We compared the corrected files against our original acceptance tests. |

可以分别为分歧、失误和跨团队协作准备一个故事。回答完先停一下，给面试官追问事实的空间。为每个故事记录你负责的部分、你作出判断的依据，以及后来发生了什么。结果没有可靠数字时，指出你观察到的具体变化。

## 对话 · 团队分歧与决定权

> **Interviewer:** Tell me about a time you disagreed with a teammate.
>
> **面试官：** 讲一次你与同事意见不同的经历。
>
> **Candidate:** In a reporting pilot, a teammate wanted to support Excel workbooks in the first release. I was concerned that we couldn't test that format before the pilot.
>
> **候选人：** 一次报表试点中，同事希望第一版支持 Excel 工作簿。我担心试点前来不及测试这种格式。
>
> **Interviewer:** What did you do personally?
>
> **面试官：** 你个人做了什么？
>
> **Candidate:** I asked for a real sample report. It showed that admins only needed filtered rows, so I proposed CSV for the pilot and documented what we'd defer. The PM made the decision after checking with the admins.
>
> **候选人：** 我请对方提供真实的报表示例。示例表明管理员只要筛选后的数据行，所以我建议试点用 CSV，并记录了延期的内容。产品经理与管理员确认后作了决定。
>
> **Interviewer:** What would you do differently?
>
> **面试官：** 重来一次，你会做什么调整？
>
> **Candidate:** I'd confirm what users do with the file before we compare implementation estimates.
>
> **候选人：** 我会先确认用户拿到文件后的用途，再比较实现估算。

## 练习

选择亲身经历中的一个小失误。用三到五句英语写出职责、失误造成的影响、具体补救，以及以后会怎样调整。同时准备一个能确认你个人贡献的追问。

<details>
<summary>示范答案</summary>

I was responsible for handing over the report changes before the pilot. I assumed the team knew which filters to test, so my initial note was incomplete. Once QA raised the gap, I added two examples and reviewed them with the tester. Next time I'd include sample inputs and expected outputs in the handoff.

追问示例：What did you add to the handoff, and how did you know it addressed QA's concern?

</details>

[返回软件工程英语](README.md)
