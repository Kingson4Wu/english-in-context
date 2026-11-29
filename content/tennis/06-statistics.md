# 06 · 网球比赛数据 · Tennis Statistics

读统计时先问「谁的什么机会，赢了多少」。确认比赛、场地、轮次、时间窗口和数据提供者，再比较同名指标。除注明官方例子外，本章数字与英语句子都是教学模拟。 [ATP 数据排行榜](https://www.atptour.com/en/stats/leaderboard?boardType=serve) · [WTA 2026 Stats Zone](https://www.wtatennis.com/stats/2026)

## 发球和接发球的分母

| 指标 | 分子 ÷ 分母 | 用英文说 |
| --- | --- | --- |
| first-serve percentage / first serves in | 一发进的分数 ÷ 发球总分数 | `She landed 60 percent of her first serves.` |
| first-serve points won | 一发进后拿下的分数 ÷ 一发进的分数 | `She won 75 percent of her first-serve points.` |
| second-serve points won | 一发没进后拿下的分数 ÷ 所有进入二发的分数，双误计为该类失分 | `He won half of his second-serve points.` |
| service points won / serve points won | 发球时赢分 ÷ 发球总分 | `She won 64 percent of her service points.` |
| first-serve return points won | 对手一发进时接发方赢分 ÷ 对手一发进的分数 | `He won eight of 30 points against first serves.` |
| second-serve return points won | 对手进入二发时接发方赢分 ÷ 对手进入二发的分数，包含对手双误获分 | `She won 14 of 25 points against second serves.` |
| return points won | 对方发球时赢分 ÷ 对方发球总分 | `He won 40 percent of his return points.` |
| aces / double faults | 计数。一个 ace 是发球直接得分且对手未触球；一个双误是该分丢分。 | `She hit six aces and served three double faults.` |

这里按 ATP 公报的分数分组。重发而未完成的发球不单独形成比赛分。专门的发球轨迹分析可能只筛选成功进区的二发，需确认分母是否仍含双误。 `First-serve percentage` 描述发球成功落入区内的比例，`first-serve points won` 描述进区后赢分的比例。不要把两个数互换。 [ATP 官方鹿特丹公报](https://www.atptour.com/-/media/2213e5dc1b6f4b57abc8599c72eea7dc.pdf) · [ATP 接发指标](https://www.atptour.com/en/stats/leaderboard?boardType=return)

教学例。球员有 50 个发球分，30 分一发进、赢 22 分；其余 20 分进入二发，赢 10 分，其中双误 3 分。于是：

- 一发进球率 30 ÷ 50 = 60%。
- 一发得分率 22 ÷ 30 ≈ 73.3%。
- 二发得分率 10 ÷ 20 = 50%。即使只有 17 个二发进区，仍用 20 个作为这个指标的分母。
- 总发球得分率 (22 + 10) ÷ 50 = 64%。两个分组的分母不同，不能直接平均两个得分率。

## 保发、破发和关键分

| 指标 | 分子 ÷ 分母 | 读法 |
| --- | --- | --- |
| service games won / hold percentage | 保住的发球局 ÷ 发过的标准局 | `She held eight of nine service games.` |
| return games won / break percentage | 赢下的接发局 ÷ 接过发球的标准局 | `He broke in three of ten return games.` |
| break points saved | 发球方挽救的破发点 ÷ 发球方面对的破发点 | `She saved four of five break points.` |
| break points converted | 接发方兑现的破发点 ÷ 接发方获得的破发点 | `He converted two of six break points.` |
| tie-breaks won | 赢下的抢分局 ÷ 打过的同类抢分局 | `She won two of her three tie-breaks.` |
| deciding sets won | 赢下的决胜盘 ÷ 打过的决胜盘 | `He went three and one in deciding sets.` |

同一局可能出现多个破发点，一次兑现最多产生一个破发局。双方面对的是同一组破发点时，发球方挽救数与接发方兑现数相加等于该组破发点总数。 `0/0` 表示没有机会或未面对机会，与 `0/4` 没兑现四次机会不同。在汇总表查看如何处理抢分局、比赛中途退赛和替代决胜盘的抢分制。 `Under Pressure Rating` 是 ATP 的复合指标，使用破发点、抢分局及决胜盘相关比例。这样的指标总结的是比赛结果，不直接测量心态。 [ATP Serve/Return/Under Pressure 排行榜与说明](https://www.atptour.com/en/stats/leaderboard?boardType=serve)

## 看懂制胜球、失误和速度

- `Winners` 与 `unforced errors` 常成对出现，但不一定加总到总分。对手的受迫失误、双误等可用另外字段记录。比较数据时先核对是否含发球直接得分、双误和其他分类。
- `Forced error` 表示被对手施压后发生的失误；`unforced error` 表示记分者认为该球可按通常水平处理。两者之间有判断空间。看回合录像可以分析深度、速度、站位和时间压力，表格不直接提供统一的认定。
- `Average first-serve speed` 是一发速度的平均值，`fastest serve` 是观测到的最高速度。核对是否包含出界发球、设备来源以及 km/h 或 mph。
- `Net points won` 是记为上网分的赢分比例，分母为被记录为上网的分数。 `Rally length` 标的是一分中计入的击球拍数，请确认发球和不同类型的失误是否计入。
- `Total points won` 将双方所有比分按分加总，而比赛按分、局、盘层级决定胜负。一名球员可以赢下整场却拿到较少总分。举例：先以 0–6 输盘（每局 0–4），再各以 6–4 赢两盘（每个胜局赢 4–2，每个负局输 0–4）。后两盘每盘赢 24 分、丢 28 分，仍各赢六局。整场共赢 48 分、丢 80 分，却以 2–1 赢盘。

[ATP 比赛统计实例，2025 多伦多单打决赛](https://www.atptour.com/en/scores/stats-centre/live/2025/421/ms001) · [ATP 2025 澳网决赛技术分析](https://www.atptour.com/en/news/australian-open-2025-final-brain-game)

## 官方公报实读

[ATP 2025 鹿特丹赛前公报](https://www.atptour.com/-/media/2213e5dc1b6f4b57abc8599c72eea7dc.pdf)把赛事已打比赛的数据列为分数。以表中 Carlos Alcaraz 当时的一列为例，263 个发球分中一发进 161 个，一发进后赢 126 分。其余 102 个进入二发，赢 57 分。读法：

> Alcaraz landed 161 of 263 first serves and won 126 of those points.

这是公报发布时的赛事统计窗口。正式引用时保留日期和范围，避免把表中累计值说成某一场、赛季或职业生涯数据。读历史战报时也可用 [WTA 统计公报](https://wtafiles.wtatennis.com/pdf/publications/2026MG/2026WTA_ByTheNumbers_May.pdf)找 `serve points won` 或 `return games won`，再比较它的样本下限和具体更新日。

## 练习

1. 一名球员一发进 24/40，一发进时赢 18 分，进入二发的分里赢 7 分。求一发进球率、一发得分率、二发得分率和总发球得分率。
2. 甲在乙的发球中得到七次破发机会，兑现三次。乙挽救多少？甲的破发点兑现率多少？能否从这些数字计算甲的接发局赢局率？
3. 某场比赛球员甲打出 12 个 ace，乙打出 5 个。写一句只报告事实的英语，再说需要哪一项统计判断谁的发球总得分率更高。
4. 看见 `She faced no break points in the final`，为什么不该把她的该场破发点挽救率写成 100%？
5. 两名球员在不同场地和不同对手面前分别取得 71% 和 68% 的一发得分率。写一句限制结论的英文。

<details>
<summary>参考答案</summary>

1. 24 ÷ 40 = 60%；18 ÷ 24 = 75%；7 ÷ 16 = 43.75%；(18 + 7) ÷ 40 = 62.5%。
2. 乙挽救四次。甲兑现 3 ÷ 7 ≈ 42.9%。还需要知道甲接过多少标准发球局。
3. `Player A hit 12 aces, compared with five for Player B.` 需要比较双方各自的 `service points won`。
4. 她没有面临破发点。分母为零，记录未面对机会即可。
5. `She won a higher share of first-serve points in this sample, but the surfaces and opponents were different.`

</details>

[返回网球专题](README.md) · [规则与计分](05-rules.md) · [战术与回合分析](04-tactics.md)
