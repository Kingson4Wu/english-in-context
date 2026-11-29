# 06 · 足球统计与数据分析 · Statistics & Analytics

读数前先确认比赛、时间段、供应商和筛选条件。进球描述结果，射门、机会质量和推进数据描述不同过程。下文标为示例的数值是为计算而设，均不指向真实比赛。

## 从赛果到技术统计

| 英文 | 如何理解 |
| --- | --- |
| scoreline | 最终或某时刻的比分。 |
| goals for / goals against | 进球／失球。积分榜上的 `GF`、`GA` 常指累计数据。 |
| goal difference | 净胜球。用进球减失球，排名是否优先用它按赛事规定。 |
| shots / shots on target | 射门／射正。要查平台是否将封堵记入射门总数，另查乌龙球和门线解围口径。 |
| big chances | 明显机会。Opta 按编码定义标记，不等于所有 xG 超过某个通用阈值的射门。 |
| possession | 控球时间或比例。不同数据源可能计算不同，FIFA 的一种公开口径还分出 `in contest`。 |
| pass completion | 传球成功率，须先确认分母包括哪些传球。 |
| key pass / chance created | Opta 的 key pass 是带来未进球射门的最后一传。其 `chances created` 包含助攻及关键传球。其他站点可能另有口径。 |
| tackles / interceptions / recoveries | 抢断／拦截／夺回球权。处理同一次防守事件时看供应商定义。 |
| clearances / blocks / saves | 解围／封堵／扑救。这三类描述不同动作。 |
| duels won / aerial duels won | 地面及空中等对抗获胜／争顶获胜。比较前确认筛选范围和分母。 |
| clean sheets | 零封场次。球员和球队零封统计可能采用不同的出场资格。 |

按 Opta 的定义，射正通常包含进球、门将做出的相关扑救和数据上认定的最后一道防守封堵。普通封堵更多会归入 `blocked shot`。单纯打中门框弹开时，通常算偏出。射正率的分母也要明确。用「射正 ÷ 包括封堵在内的总射门」计算的自定义比例，不能直接当成 Opta 表里的 `shooting accuracy`。出处：[Opta 事件定义](https://www.statsperform.com/opta-event-definitions/) · [FIFA 控球口径](https://www.fifatrainingcentre.com/en/fwc2022/efi-metrics/efi-metric--possession-control.php)

## xG、xA 与射后模型

**Expected goals，xG**。给已经发生的射门一个模型估计的进球概率，常用输入包括距离、角度、身体部位、进攻来源。特定数据源还可加入防守者、门将位置等输入。0.20 xG 是模型估计同类机会的长期进球概率约 20%，不代表本次已经得到 0.20 个实际进球。球队 xG 通常把一组纳入统计的射门值加总。 [Opta xG 说明](https://theanalyst.com/articles/what-is-expected-goals-xg) · [Hudl Statsbomb xG](https://support.hudl.com/s/article/expected-goals?language=en_US&topic=Statsbomb_Global_Football_Data_Glossary)

**Non-penalty xG，npxG**。排除点球的射门 xG。比较两个页面之前确认是否包含点球、加时以及是否排除乌龙球。比赛中的点球通常计入比赛事件，决胜点球大战一般另列。具体数据说法以页面或供应商口径为准。

**Expected assists，xA**。Opta 用该指标估计传球成为进球助攻的概率，接球者即使没有实际射门，某些传球也可能得到 xA。某些分析中另有把助攻型传球与后续射门 xG 对应的指标。先看定义，再比较榜单。 [Opta xA 说明](https://theanalyst.com/articles/what-are-expected-assists-xa)

**Expected goals on target，xGOT**。Opta 的射后指标，用射前机会质量与球最终在球门范围内的落点来评估已射正球的威胁。不要和射前 xG 直接混算。不同供应商的 `post-shot xG` 定义和输入也可能不同。 [Opta xGOT 说明](https://theanalyst.com/articles/what-are-expected-goals-on-target-xgot)

教学数据：球队 A 的四次射门依次为 0.44、0.24、0.08、0.04 xG，总计 0.80 xG。若最终 0–1 告负，可以说 `Team A scored no goals from chances worth 0.80 xG in total.` 由这一个合计值无法推出「应该进一球」，也无法推出「没进球的概率就是 20%」。这个单场结果可由扑救、射门处理、运气与模型限制共同影响。

## 进攻推进、逼抢与每 90 分钟

| 指标 | 读数要问什么 |
| --- | --- |
| progressive passes / carries | 什么距离、方向、起点或终点才被纳入？不同模型的阈值可能不同。 |
| entries into the final third / penalty area | 统计传球、带球还是两者？一次进攻多次进出如何计数？ |
| possession won in the final third / high turnovers | 哪个区域内、哪些事件算作夺回球权？`high turnovers` 可以是某一平台的专门指标。 |
| PPDA | 常用来粗略观察对方在指定区域完成或尝试多少次传球后，己方产生一次纳入计数的防守动作。低值通常表示该口径下每次防守动作对应的对手传球少。区域、动作类别与比分局势都会影响结果。 |
| per 90 | 用统计数值除以出场分钟再乘 90。方便比较出场时间不同的人，但替补对手状态、位置、角色和样本量仍可能不同。 |
| xG per shot | 总 xG 除以射门数，用同一分母口径比较平均射门机会质量。无法说明机会分布的形状。 |

阅读战术报告时，把 `pressed high` 与数据分开。单看 PPDA 无法看出谁启动、后排如何封传球线，或队伍为什么改动压迫策略。可结合[战术章](04-tactics.md)的视频观察和 [FIFA Football Language](https://www.fifatrainingcentre.com/en/resources-tools/football-language/index.php)定义中的行为指标。

## 用英语讲数字

| 英文 | 中文 |
| --- | --- |
| `They had more of the ball but created few clear chances.` | 他们控球更多，但没有创造太多明显机会。 |
| `Most of their threat came from set pieces.` | 他们主要靠定位球制造威胁。读表时先确认供应商的定位球筛选。 |
| `Their shot volume rose after half-time.` | 下半场他们的射门量上升。 |
| `She averaged 0.40 non-penalty xG per 90.` | 她每 90 分钟平均取得 0.40 非点球预期进球。 |
| `The numbers cover league games only.` | 数据只包括联赛。 |
| `The sample is too small to infer a trend.` | 样本太小，暂时无法判断趋势。 |
| `It depends on how the provider defines an assist.` | 这取决于数据供应商如何定义助攻。 |

## 练习

以下均为自写的演算与阅读场景。

1. 一位球员踢了 225 分钟，累计 1.00 npxG。每 90 分钟 npxG 是多少？
2. 一队有十脚射门，其中四脚射正、三次普通封堵。按「射正 ÷ 总射门」和「射正 ÷ 排除普通封堵后的射门」分别算比例。假设没有乌龙球。
3. 队伍 1 的 xG 是 0.80，队伍 2 的是 1.40，比分 1–0。写一句同时说明赛果和机会质量的英文，避免因果断言。
4. 听见 `She had no assists but led the team in xA.`，听者应如何理解？
5. 从带日期和来源的真实赛后页面选一项数据。用英语注明时间范围，再提出一个数据未回答的战术问题。

<details>
<summary>参考答案</summary>

1. `1.00 ÷ 225 × 90 = 0.40`。
2. 自定义比例是 40%。排除普通封堵后的比例约 57.1%。记录分母后再和供应商数据比较。
3. `Team 1 won 1–0 despite producing less xG than Team 2 in this model.`
4. 她在所述样本内没有实际助攻，但模型依据其传球估计的助攻概率合计是队内最高。须先查采用何种 xA 模型。
5. 参考句式是 `These passing numbers cover the first half only. They don't tell us who was free between the lines.` 用你实际打开的数据替换示范信息。

</details>

[返回足球目录](README.md) · [战术分析](04-tactics.md) · [比赛新闻](07-news.md)
