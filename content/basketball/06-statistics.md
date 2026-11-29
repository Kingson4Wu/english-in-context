# 06 · 统计与数据分析 · Basketball Statistics & Analytics

本章的比分、算例和练习均为教学模拟，另有来源的项目会标注平台。同名指标在不同数据站可能有不同分母或过滤条件。

## 1. How to Read a Basketball Box Score

Box score（比赛技术统计表）记录一场比赛中球员和球队的主要数据。理解 box score 是阅读 NBA 数据分析的基础。

### 1.1 Basic Box Score Statistics

| Abbreviation | Full term | 中文 | 含义 |
|---|---|---|---|
| PTS | Points | 得分 | 球员得到的总分 |
| REB | Rebounds | 篮板 | 总篮板 |
| AST | Assists | 助攻 | NBA box score 指直接促成队友运动战进球的传球。另有独立的 FT Assist 追踪指标，FIBA 技术统计也有特定罚球助攻认定 |
| STL | Steals | 抢断 | 防守者造成对手失误并改变球权，拨球后由队友控制也可能计入 |
| BLK | Blocks | 盖帽 | 防守者触球并改变一次投篮出手。只迫使对手投短不计 |
| TOV / TO | Turnovers | 失误 | 进攻方失去球权 |
| PF | Personal Fouls | 个人犯规 | 计入球员 PF 的犯规 |
| MIN | Minutes | 出场时间 | 球员上场时间 |
| FG | Field Goals | 投篮 | 通常指两分球和三分球的投篮统计 |
| FGM | Field Goals Made | 投篮命中数 | 命中的运动战投篮 |
| FGA | Field Goals Attempted | 投篮出手数 | 运动战出手数，具体记录有归属例外。例如 NBA 2025–26 开始，符合条件的超远压哨投篮不中计作球队出手。参见 [NBA 对 heave 规则的说明](https://www.nba.com/news/nba-heaves-rule-change-early-results) |
| 3PM | Three-Pointers Made | 三分命中数 | 组合列 3P 可显示命中数与出手数 |
| 3PA | Three-Point Attempts | 三分出手数 | 三分球总出手数 |
| FTM | Free Throws Made | 罚球命中数 | 组合列 FT 可显示命中数与出手数 |
| FTA | Free Throw Attempts | 罚球出手数 | 罚球总出手数 |
| OREB | Offensive Rebounds | 进攻篮板 | 进攻方抢到的篮板 |
| DREB | Defensive Rebounds | 防守篮板 | 防守方抢到的篮板 |
| +/- | Plus-Minus | 正负值 | 球员在场期间球队的净得分差 |

注意：FGM 通常包含 2PM 和 3PM；FG% 的分母是 FGA，而不是包括罚球在内的所有出手。

### 1.2 Reading a Box Score

例如：

| Player | MIN | PTS | REB | AST | FG | 3P | FT | +/- |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Player A | 36 | 28 | 7 | 8 | 10-19 | 4-8 | 4-5 | +12 |

可以这样描述：

- He scored 28 points. 他得到28分。
- He grabbed seven rebounds. 他抢下7个篮板。
- He dished out eight assists. 他送出8次助攻。
- He shot 10-for-19 from the field. 他运动战19投10中。
- He went 4-for-8 from three. 他三分球8投4中。
- He was a +12. 他在场期间球队净胜12分。

其他常见表达。其中 Player A 未取得两双，运动战命中率为 10 ÷ 19 ≈ 52.6%。

- **put up 28 points**：砍下28分
- **finish with 28 points**：以28分结束比赛
- **record a double-double**：拿到两双
- **shoot 50% from the field**：运动战命中率达到50%
- **go 4-for-8 from beyond the arc**：三分线外8投4中

---

## 2. Shooting Percentages and Scoring Efficiency

命中率是篮球统计中最基础的效率指标。但不同命中率回答的问题不同，不能简单地用 FG% 判断一个球员的得分效率。

### 2.1 Field Goal Percentage (FG%)

**公式：**

FG% = (FGM / FGA) × 100%

例如：

- 20次投篮命中10次
- FG% = 10 / 20 = 50%

它衡量运动战投篮的命中比例。

局限：

- 不区分两分球和三分球的得分价值。
- 不包括罚球。
- 两个球员即使命中率相同，实际得分效率也可能不同。

例如：

| Player | Shooting | Points |
|---|---|---:|
| A | 10/20 FG, all two-pointers | 20 |
| B | 10/20 FG, with five made threes | 25 |

两个人 FG% 都是50%，但B的得分更多。

### 2.2 Three-Point Percentage (3P%)

**公式：**

3P% = (3PM / 3PA) × 100%

例如：

- 8次三分出手，命中4次。
- 3P% = 50%。

常见表达：

- He's shooting 40% from three.
- He's a career 38% three-point shooter.
- His three-point percentage has dropped this season.
- He's been hot from beyond the arc.

注意区分：

- **three-point percentage**：三分命中率
- **three-point volume**：三分出手量
- **three-point frequency**：三分出手占全部运动战出手（FGA）的比例
- **three-point efficiency**：三分投篮效率

高命中率不一定代表高产量；高产量也不一定意味着高效率。

### 2.3 Free Throw Percentage (FT%)

**公式：**

FT% = (FTM / FTA) × 100%

例如：

- 10次罚球命中9次。
- FT% = 90%。

常见表达：

- He's an 85% free-throw shooter.
- He went 9-for-10 at the line.
- He missed two crucial free throws down the stretch.

**At the line** 在这里指球员执行罚球。

### 2.4 Effective Field Goal Percentage (eFG%)

**eFG%（有效投篮命中率）** 对三分球进行了额外加权，因为三分球比两分球多得一分。

**公式：**

eFG% = [(FGM + 0.5 × 3PM) / FGA] × 100%

例子：

某球员：

- FGM = 10
- 3PM = 4
- FGA = 20

eFG% = (10 + 0.5 × 4) / 20 = 60%

为什么要加 0.5？

三分球每次命中比两分球多得到1分，相当于在普通命中数上增加半个命中数的权重。

eFG% 比 FG% 更适合比较不同投篮结构的球员。

常见表达：

- He has a 58% effective field goal percentage.
- His eFG% is higher because he's making more threes in place of twos at a comparable rate.
- The team ranks near the top of the league in eFG%.

局限：eFG% 不包括罚球，因此仍然不能完整反映得分效率。

### 2.5 True Shooting Percentage (TS%)

**TS%（真实命中率）** 是更全面的得分效率指标。

它综合考虑：

- 两分球
- 三分球
- 罚球

常用公式：

TS% = [PTS / (2 × (FGA + 0.44 × FTA))] × 100%

其中：

- PTS：总得分
- FGA：运动战出手次数
- FTA：罚球出手次数
- 0.44：把罚球折合成投篮机会的估算系数

例子：

某球员得到30分：

- FGA = 20
- FTA = 10

TS% = 30 / [2 × (20 + 0.44 × 10)]

约等于 61.5%。命中率类指标分母为零时，可用破折号表示不适用。

**为什么 TS% 比 FG% 更全面？**

因为球员可以通过三分球和罚球提高得分效率。只看 FG% 会忽略这些因素。

常见表达：

- He has an elite true shooting percentage.
- His TS% is well above league average.
- He's scoring efficiently despite a relatively low field goal percentage.
- His scoring volume is high, but his efficiency is below average.

0.44 用来估算罚球占用的投篮机会，不能用来判断每次罚球是否终结了球队回合。TS% 衡量运动战和罚球得分效率，失误、助攻等另看相应指标。

### 2.6 FG%, eFG%, and TS% Compared

| Metric | Includes 2P | Includes 3P value | Includes FT | Main purpose |
|---|---|---|---|---|
| FG% | Yes | No extra weighting | No | 投篮命中比例 |
| eFG% | Yes | Yes | No | 考虑三分价值的投篮效率 |
| TS% | Yes | Yes | Yes | 综合得分效率 |

记忆方法：

- FG%：投篮命中率。
- eFG%：考虑三分价值。
- TS%：进一步考虑罚球。

---

## 3. Basic Performance Milestones

### 3.1 Double-Double

**Double-double**：同一场比赛的得分、篮板、助攻、抢断、盖帽中，至少两项达到两位数。

通常是：

- 10+ points
- 10+ rebounds
- 10+ assists

也可能包括 steals 或 blocks。

例句：

- He recorded a 20-point, 12-rebound double-double.
- She finished with 14 points and 11 assists.

### 3.2 Triple-Double

**Triple-double**：同一场比赛的上述五项统计中，至少三项达到两位数。

例如：

- 20 points
- 12 rebounds
- 11 assists

例句：

- He recorded another triple-double.
- He's averaging a triple-double this season.

### 3.3 Five-by-Five (5×5)

一场比赛中，以下五项各达到至少 5，得分单位是分：

- Points
- Rebounds
- Assists
- Steals
- Blocks

这是比较少见的全面表现。

### 3.4 Other Statistical Milestones

| Term | Meaning |
|---|---|
| Career high | 职业生涯单项最高纪录 |
| Season high | 本赛季单项最高纪录 |
| Career-best performance | 职业生涯最佳表现 |
| Double-digit scoring | 得分达到两位数 |
| 20-point game | 得分至少20分的比赛 |
| 30-point game | 得分至少30分的比赛 |
| 40-point game | 得分至少40分的比赛 |
| 50-point game | 门槛语境下指至少 50 分的比赛。报道单场得分时也可指正好 50 分 |
| Five straight double-doubles | 连续五场两双 |
| Consecutive 30-point games | 连续多场得分30+ |

常见表达：

- He notched his 10th triple-double of the season.
- He tied his career high with 45 points.
- That's his fifth consecutive 30-point game.

---

## 4. Advanced Individual Metrics

传统 box score 可以描述球员做了什么，但不一定能说明他对球队进攻和防守产生了多大影响。

高阶数据试图从效率、使用率、整体贡献等角度补充分析。

### 4.1 Usage Rate (USG%)

**Usage Rate（使用率）** 衡量球员上场期间在多大程度上使用了球队进攻机会。NBA Stats 的分子统计运动战出手、结束球权的罚球及失误，再与该球员在场时球队的同类使用事件比较。Basketball Reference 用个人与球队的 box score 和上场时间估算。比较时先确认来源。

阅读公式时核对 FGA（投篮出手）、FTA（罚球出手）及 TOV（失误）各自的统计定义，尤其是罚球如何折算和分母如何估计。

通俗理解：

一个球员的 USG% 越高，通常意味着他承担了越多的进攻终结责任。

例如：

- Player A: 30% USG
- Player B: 18% USG

A 的终结负担比例通常更高。判断谁更多持球组织，还要看触球、传球或录像。

常见表达：

- He has a 32% usage rate.
- He's one of the highest-usage players in the league.
- His usage rate increased after the team's starting point guard got injured.

重要局限：

**Usage Rate 不等于球员掌控球权的时间，也不等于球员的进攻贡献。**

高 USG% 可能意味着承担大量进攻任务，也可能意味着大量低效率出手。

### 4.2 Player Efficiency Rating (PER)

**PER（球员效率值）**：John Hollinger 提出的每分钟综合指标，按节奏调整，并以联盟平均 15 标准化。参见 [PER 计算方法](https://www.basketball-reference.com/about/per.html)。

它尝试把球员的得分、篮板、助攻、抢断、盖帽、失误和投篮效率等数据整合成一个数字。

一般而言：

- League average PER is normalized to 15.
- Higher PER generally indicates stronger statistical production.

常见表达：

- He has a PER of 25.
- His PER ranks among the highest in the league.

局限：

- PER 更偏向个人 box-score 产出。
- 对防守价值的衡量有限。
- 不能充分反映无球掩护、空间牵制等贡献。
- 不同位置、球队体系和角色会影响数据表现。

不要简单地认为 PER 越高，球员就一定越强。

### 4.3 Offensive Rating (ORtg)

球队 **Offensive Rating** 指每 100 个进攻回合得到的分数。

球队层面：

ORtg = Points Scored / Possessions × 100

例如：

一支球队使用100个进攻回合得到115分：

ORtg = 115

即每100个回合得到115分。

常见表达：

- The team has one of the best offensive ratings in the league.（模拟评论）
- Their offense produces 118 points per 100 possessions.

NBA Stats 球员页的 OffRtg 指球员在场时球队每百进攻回合得分。Basketball Reference 的个人 ORtg 是个人每百回合创造得分的估算，两种指标不可互换。见 [NBA Stats Glossary](https://www.nba.com/stats/help/glossary) 与 [Basketball Reference 个人效率](https://www.basketball-reference.com/about/ratings.html)。

### 4.4 Defensive Rating (DRtg)

球队 **Defensive Rating** 指每 100 个防守回合失掉的分数。

球队层面：

DRtg = Points Allowed / Defensive Possessions × 100

例如：

每100个防守回合失掉110分：

DRtg = 110

**这里越低通常越好。**

常见表达：

- They have a top-five defensive rating.
- Their defensive rating has improved significantly.
- The team allows only 108 points per 100 possessions.

NBA Stats 球员页的 DefRtg 指球员在场时球队每百防守回合失分。Basketball Reference 另有个人防守失分模型。

### 4.5 Net Rating (NetRtg)

**Net Rating**：进攻效率减去防守效率。

Net Rating = ORtg − DRtg

例如：

- ORtg = 118
- DRtg = 110
- Net Rating = +8

意味着每100个回合净胜8分。

常见表达：

- They have a +7.5 net rating.
- The team has been dominant on both ends of the floor.
- Their net rating is among the best in the NBA.

Net Rating 是衡量球队整体表现的重要指标。

但它仍然是效率差值，不代表球队每场比赛实际赢8分。

### 4.6 Pace

**Pace（比赛节奏）** 在 NBA 统计里是每 48 分钟的估计回合数。跨联赛比较先看每场法定时长与发布方单位。

例如：

- Team A: 102 possessions per 48 minutes
- Team B: 95 possessions per 48 minutes

A的比赛节奏更快。

常见表达：

- They play at a fast pace.
- The team ranks near the top of the league in pace.
- They want to push the tempo in transition.

注意：

- Pace 高不代表球队进攻效率高。
- Pace 低也不代表球队进攻能力差。
- 快节奏会增加比赛回合数，可能使球员的场均得分和篮板更高。

### 4.7 Assist Percentage (AST%)

**Assist Percentage** 估算球员上场时，队友命中的运动战进球中由他助攻的比例。NBA 使用率表中的 %AST 则是球队助攻占比，应先确认表头和算法。

它不是简单的助攻总数。

常见表达：

- He has a high assist percentage.
- His assist percentage has increased this season.

它可以帮助理解球员在球队进攻组织中的作用，但不能完整衡量传球质量或创造机会的能力。

### 4.8 Turnover Percentage (TOV%)

**Turnover Percentage** 的分母取决于平台。NBA 统计常用球队每百回合失误数。Basketball Reference 的个人 TOV% 计算的是失误占估算使用事件（FGA + 0.44 × FTA + TOV）的比例。

常见表达：

- His turnover rate is too high.
- He needs to take better care of the ball.
- The team has struggled with turnovers.

注意：

高使用率主要支持「较多参与终结」的判断。要评估组织负担、持球时间和失误风险，需结合角色与其他统计。

### 4.9 Rebound Percentage (REB%)

**Rebound Percentage** 估算球员在场时，自己抢到的篮板占可获得篮板的比例。

常见细分：

- OREB%：进攻篮板率，使用可获得的进攻篮板作相应分母
- DREB%：防守篮板率
- TRB%：Basketball Reference 的总篮板率简称，NBA Stats 用 REB%。追踪指标 rebound chance 统计的是另一类单次争抢机会。

它比单纯看场均篮板更适合比较不同出场时间的球员。

常见表达：

- He has an excellent defensive rebound percentage.
- His offensive rebound rate is among the best for his position.

### 4.10 Box Plus/Minus (BPM)

Basketball Reference **BPM 2.0（Box Plus/Minus）** 用 box score、位置及球队表现估算每百回合相对联盟平均水平的贡献。该模型用 −2 作为替代级基准。见 [BPM 2.0](https://www.basketball-reference.com/about/bpm2.html)。

例如：

- BPM +5：模型估算的表现高于联盟平均水平。
- BPM 0：接近联盟平均水平。
- BPM -2：低于联盟平均水平。

BPM 是模型估算，不是直接观测到的球队净胜分。

### 4.11 Value Over Replacement Player (VORP)

**VORP** 将 BPM 按替代级基准、可用比赛时间占比和赛程长度转换为累计尺度。Basketball Reference 的公式是 `(BPM + 2) × 上场时间占比 × 球队场次 / 82`，结果以每百球队回合、折合 82 场的价值表达。

简单理解：

- BPM 更接近单位时间或单位回合的表现估算。
- VORP 进一步考虑球员实际出场时间，估算累计价值。

BPM 高于替代水平时，更多出场时间可积累较高 VORP。VORP 不直接等于真实分差或胜场。

### 4.12 Win Shares (WS)

**Win Shares** 用边际进攻产出、防守表现和每胜所需边际分估算球员的胜场贡献，WS = OWS + DWS。参见 [Win Shares 方法](https://www.basketball-reference.com/about/ws.html)。

通常分为：

- OWS：Offensive Win Shares
- DWS：Defensive Win Shares

它试图估算球员对球队胜利的贡献。

局限：

- 依赖模型假设。
- 球队表现会影响球员的统计结果。
- 球员合计可能与实际球队胜场不等，也不能解释为球员独自创造的胜场。

### 4.13 Other Metrics You May Encounter

| Metric | Full term | What it tries to measure |
|---|---|---|
| PIE | Player Impact Estimate | NBA Stats 指标，衡量球员在比赛统计事件中的综合贡献 |
| EPM | Estimated Plus-Minus | [Dunks & Threes 的影响力估算](https://dunksandthrees.com/about/epm) |
| RAPTOR | RAPTOR | [FiveThirtyEight 的历史指标和数据](https://data.fivethirtyeight.com/) |
| LEBRON | LEBRON | [BBall Index 的影响力模型](https://www.bball-index.com/lebron-introduction/) |
| DPM | Daily Plus-Minus | [DARKO 的球员表现预测模型](https://www.darko.app/about) |

这些指标的算法、数据来源、更新方式和可用赛季可能不同。阅读时应查看发布平台对指标的定义，而不是只记住缩写。

---

## 5. Plus-Minus, On/Off, and Lineup Data

### 5.1 Plus-Minus (+/-)

**Plus-Minus**：球员在场期间，球队得分减去对手得分的差值。

例如：

球员上场期间：

- 球队得到50分
- 对手得到42分

Plus-Minus = +8

常见表达：

- He finished the game at +15.
- He had the best plus-minus on the team.
- The team was outscored by 10 points with him on the floor.

重要局限：

Plus-Minus 不完全代表个人能力。

它受到以下因素影响：

- 同场队友
- 对手阵容
- 上场时间
- 比赛阶段
- 阵容组合

球员个人表现出色时，若与他同场的替补阵容表现糟糕，他仍可能得到负的 +/-。

### 5.2 On/Off Rating

**On/Off**：比较球队在某球员上场和下场时的表现。

例如：

| Situation | Offensive Rating |
|---|---:|
| With Player A on the floor | 120 |
| Without Player A on the floor | 108 |

表中比较的是进攻效率，不是净效率。在场减离场为 120 − 108 = +12 分／百回合。

常见表达：

- The team's offense is 12 points better per 100 possessions with him on the floor.
- Their defense improves noticeably when he's on the court.
- The team's net rating drops when he sits.

On/Off 可以帮助理解球员与球队表现之间的关联，但不能直接证明球员造成了全部差异。

例如，球员休息时可能同时换下了其他主力；这时差异可能来自整个阵容，而不是某一个人。

### 5.3 Lineup Data

**Lineup data（阵容数据）**：分析不同五人组合在场时的表现。

常见指标：

- Lineup net rating
- Lineup offensive rating
- Lineup defensive rating
- Lineup minutes
- Lineup plus-minus

例句：

- That five-man lineup has a +12 net rating.
- The team has struggled with its bench lineup.
- Their small-ball lineup has been surprisingly effective.

常见术语：

- **Starting lineup**：首发阵容
- **Bench unit**：替补阵容
- **Small-ball lineup**：小个阵容
- **Big lineup**：大个阵容
- **Closing lineup**：比赛末段的收官阵容
- **Death Lineup**：最著名的是勇士一套小阵容的称呼。泛用时是口语，可能强调攻防两端的压制力。见 [勇士官方回顾](https://www.nba.com/warriors/news/andre-iguodala-set-tone-for-golden-age-of-warriors-basketball-20250128)。

### 5.4 Why On/Off Data Can Be Misleading

不要只看一个 On/Off 数字就断言某个球员是球队表现变化的原因。

主要问题：

1. **Sample size**：上场和下场的回合数可能很少。
2. **Teammate effects**：球员经常与特定队友同时上场。
3. **Opponent quality**：不同阵容面对的对手可能不同。
4. **Rotation patterns**：教练的轮换安排会影响结果。
5. **Game context**：领先或落后时的比赛状态不同。

更严谨的分析应该结合：

- On/Off
- Lineup data
- Individual metrics
- Video analysis
- Role and matchup context

---

## 6. Team Efficiency and Possessions

### 6.1 Possession

**Possession（进攻回合 / 球权）**：球队控制球权并尝试完成一次进攻的过程。

一次进攻回合通常在以下情况下结束：

- 投篮命中并转换球权
- 投篮未中，对方抢到防守篮板
- 失误
- 罚球结束并发生球权转换

进攻篮板通常延续球队同一个回合。节末、保留球权的罚球等归属需查数据站；逐回合计数与 box score 估算可能得出不同结果。

例句：

- They had 100 possessions in the game.
- The team scored 1.15 points per possession.
- They need to get more out of each possession.

### 6.2 Points Per Possession (PPP)

**PPP**：每个进攻回合平均得到多少分。

公式：

PPP = Points Scored / Possessions

例如：

一支球队：

- 得到115分
- 使用100个进攻回合

PPP = 1.15

常见表达：

- They average 1.12 points per possession.
- Their offense generated 1.25 points per possession in transition.
- The team struggled to score efficiently in the half court.

### 6.3 Offensive and Defensive Efficiency

常见表达：

- **Offensive efficiency**：进攻效率
- **Defensive efficiency**：防守效率
- **Points per 100 possessions**：在球队进攻语境指每 100 个进攻回合的得分
- **Points allowed per 100 possessions**：每100个防守回合失掉的分数

这些指标可以减少比赛节奏不同带来的干扰。

例如：

球队A场均得120分，球队B场均得110分。

不能直接判断A的进攻更好，因为A可能拥有更多进攻回合。

比较每100回合得分，通常更公平。

### 6.4 Transition vs. Half-Court Offense

常见进攻类型：

- **Transition offense**：转换进攻
- **Fast-break offense**：快攻
- **Half-court offense**：半场进攻
- **Early offense**：早攻，防守尚未完成落位时发起

常见数据表达：

- They score 1.25 points per possession in transition.
- Their half-court offense ranks near the bottom of the league.
- They generate a lot of easy points in transition.

阅读转换 PPP 时，先核对谁划分 play type，以及分母是每次归类动作还是完整球队回合。

---

## 7. Shot Charts and Shot Profiles

### 7.1 Shot Chart

**Shot chart（投篮分布图）**：显示球员或球队在球场不同位置的投篮出手和命中情况。

常见分析：

- 哪些区域出手最多？
- 哪些区域命中率最高？
- 是否过度依赖中距离？
- 三分球主要来自底角还是非底角？
- 是否能稳定完成篮下终结？

### 7.2 Shot Profile

**Shot profile（投篮结构）**：描述球员或球队不同类型投篮的出手比例和命中情况。

常见术语：

| Term | Meaning |
|---|---|
| Rim attempts | 篮筐附近出手。具体半径看平台 |
| At the rim | 在篮筐附近。分析时核对距离阈值 |
| Restricted area | 合理冲撞区。比较时查看提供方绘出的分区 |
| Paint shots | 油漆区内出手，可能与篮下出手重叠。NBA 也单列 Paint (Non-RA) |
| Mid-range shots | 中距离投篮 |
| Corner threes | 底角三分 |
| Above-the-break threes | 三分弧顶及两侧的非底角三分 |
| Pull-up threes | 运球后急停三分 |
| Catch-and-shoot threes | 接球投篮三分，统计口径看追踪定义 |

### 7.3 Shot Frequency

**Shot frequency（出手频率 / 出手占比）**：某类投篮占全部出手的比例。

例如：

- 40% of his attempts come at the rim.
- He takes a high percentage of his shots from three.
- Their offense relies heavily on corner threes.

注意：Shot frequency 和 shooting percentage 不一样。

- Frequency：出手占比。
- Shooting percentage：命中率。其他语境的 percentage 泛指百分比。

### 7.4 Shot Quality

**Shot quality（投篮质量）**：对一次投篮机会本身的合理性和预期价值进行评价。

常见影响因素：

- 防守者距离
- 投篮位置
- 投篮类型
- 球员个人能力
- 出手时机

还要确认模型是否把球员本人的投射能力纳入预期命中率。

常见表达：

- They generated good looks but couldn't knock them down.
- He consistently creates high-quality shots.
- The defense forced them into difficult shots.

### 7.5 Open, Wide-Open, and Contested Shots

| Term | Meaning |
|---|---|
| Open shot | 相对空位的投篮 |
| Wide-open shot | 非常空位的投篮 |
| Contested shot | 有防守干扰的投篮 |
| Heavily contested shot | 防守干扰非常强的投篮 |
| Uncontested shot | 没有明显防守干扰的投篮 |

不同平台的阈值可能不同。NBA [最近防守者页面](https://www.nba.com/stats/players/shots-closest-defender) 的档位是 0–2、2–4、4–6、6+ 英尺，依次对应 very tight、tight、open、wide open。`Contested` 追踪指标还可能使用自己的口径，如统计词典列出的 3.5 英尺阈值，不能与四档直接等同。

例句：

- He shot 45% on wide-open threes.
- They gave up too many open looks.
- The defense forced him into contested jumpers.

---

## 8. Clutch Stats and Game Context

### 8.1 Clutch Time

**Clutch time（关键时刻）**：通常指比赛末段、比分接近的阶段。

NBA Stats 的 [Clutch 查询](https://www.nba.com/stats/players/clutch-traditional) 常从第四节或加时最后 5 分钟、分差不超过 5 分开始。查询设置和其他平台可以采用不同标准。

常见指标：

- Clutch points
- Clutch FG%
- Clutch TS%
- Clutch assists
- Clutch turnovers
- Clutch plus-minus

常见表达：

- He's one of the best clutch performers in the league.
- He has struggled in clutch situations.
- He hit a huge shot in the clutch.

### 8.2 Garbage Time

**Garbage time（垃圾时间）**：比赛胜负基本失去悬念后的阶段。

例句：

- He scored most of his points in garbage time.
- The coach rested the starters in garbage time.

垃圾时间可能对应不同阵容和比赛强度。跨站比较时说明是否过滤以及怎样过滤，如 [Cleaning the Glass](https://cleaningtheglass.com/) 的口径。

### 8.3 Small Sample Size

**Small sample size（小样本）**：数据样本不足以支持稳定结论。

例如：

一名球员本赛季三分球：

- 前10场命中率50%
- 只出手20次

不能因此认定他已经成为精英级射手。

常见表达：

- It's still a small sample size.
- We need a larger sample before drawing conclusions.
- His shooting numbers may be inflated by a hot start.

### 8.4 Regression to the Mean

**Regression to the mean（回归均值）**：条件较稳定时，按极端观测值筛出的样本，后续观测的期望通常没那么极端。样本增加让平均值估计更稳定，是相关但不同的概念。

例如：

一名长期三分命中率35%的球员，赛季初连续几场命中率达到55%。

随着比赛增加，命中率可能逐渐回落。

常见表达：

- His shooting percentage is likely to regress to the mean.
- We shouldn't overreact to a short hot streak.

球员的角色、健康和投篮选择也会变化，长期均值未必固定。

### 8.5 Variance

**Variance（方差）** 由数值与均值的平方偏差计算。日常分析里也会用 variance 泛指「波动性」。

例如：

- 一名球员每场都得到20分，得分稳定。
- 另一名球员的得分在 5 分和 35 分之间等频出现，波动较大。

两人的场均都可为 20 分，但稳定性不同。

### 8.6 Correlation vs. Causation

**Correlation is not causation.**

相关性不等于因果关系。

例如：

在场和离场时段可比较每百回合净效率。若比较胜率，先说明是球员参赛与缺席的整场比赛分组。两种对比都不能单独证明球员造成了差异。

可能还受到：

- 队友组合
- 对手强弱
- 教练轮换
- 比赛时间段
- 伤病情况

等因素影响。

这是阅读篮球数据分析时必须掌握的基本原则。

---

## 9. Common Statistical Analysis Expressions

这一节整理阅读 NBA 新闻、数据分析文章和解说时经常遇到的表达。

### 9.1 Scoring and Efficiency

| English expression | 中文 |
|---|---|
| He's averaging 25 points per game. | 他场均得到25分。 |
| He's shooting 50% from the field. | 他的运动战命中率为50%。 |
| He's a 40% three-point shooter. | 他的三分命中率为40%。 |
| He's scoring efficiently. | 他的得分效率很高。 |
| He's an inefficient scorer. | 他的得分效率较低。 |
| He's putting up big numbers. | 他打出了亮眼的数据。 |
| He's been on a scoring tear. | 他近期连续高分表现。 |
| He's carrying the offensive load. | 他承担了大量进攻责任。 |
| He's getting to the free-throw line. | 他频繁获得罚球机会。 |
| He's taking difficult shots. | 他经常出手高难度投篮。 |

### 9.2 Advanced Metrics

| English expression | 中文 |
|---|---|
| His true shooting percentage is elite. | 他的真实命中率非常出色。 |
| He has a high usage rate. | 他的进攻使用率很高。 |
| His offensive rating is among the best in the league. | 他的进攻效率指标处于联盟前列。 |
| Their net rating is +8. | 他们的净效率为+8。 |
| The team's pace has increased. | 球队的比赛节奏加快了。 |
| He has a positive impact on both ends. | 他在攻防两端都有积极影响。 |
| His on/off numbers are impressive. | 他的在场／离场对比数据令人印象深刻。 |
| The lineup has a strong net rating. | 这套阵容的净效率很高。 |
| He ranks in the top 10 in BPM. | 他的BPM排名前十。 |

### 9.3 Statistical Comparisons

| English expression | 中文 |
|---|---|
| He leads the team in scoring. | 他的得分排队内第一。场均还是累计要看表头。 |
| He ranks second in assists. | 他的助攻排第二。要看榜单的范围与单位。 |
| He's above league average. | 他高于联盟平均水平。 |
| He's below league average. | 他低于联盟平均水平。 |
| He's among the league leaders. | 他位居联盟领先者之列。 |
| His numbers are trending upward. | 他的数据正在上升。 |
| His production has declined. | 他的数据产出下降了。 |
| He's been remarkably consistent. | 他的表现非常稳定。 |
| He's having a career year. | 他正在经历职业生涯最佳赛季之一。 |

### 9.4 Interpreting Team Performance

| English expression | 中文 |
|---|---|
| The offense is generating quality looks. | 球队进攻创造出了高质量的投篮机会。 |
| They're struggling to score in the half court. | 他们在半场进攻中得分困难。 |
| They're giving up too many second-chance points. | 他们让对手得到太多二次进攻得分。 |
| They rank near the bottom in defensive efficiency. | 他们的防守效率排名联盟靠后。 |
| Their defense forces a lot of turnovers. | 他们的防守制造了大量失误。 |
| The team has a positive net rating. | 球队的净效率为正。 |
| They're outscoring opponents by 5 points per 100 possessions. | 他们每100个回合净胜对手5分。 |

---

## 10. How to Read a Basketball Analytics Article

阅读数据分析文章时，不要只关注一个指标。可以按照以下顺序理解：

### Step 1: Identify the Metric

先确认数据提供方、版本、赛季、过滤条件和分母。

先弄清楚作者使用了什么数据：

- FG%?
- TS%?
- Usage Rate?
- Net Rating?
- On/Off?
- BPM?

### Step 2: Understand the Unit

指标的单位是什么？

- Per game：场均
- Per 36 minutes：每36分钟
- Per 100 possessions：每100回合
- Percentage：百分比
- Total：累计总量

例如：

25 points per game 和 25 points per 100 possessions 不是同一回事。

### Step 3: Check the Comparison

作者在与什么比较？

- League average：联盟平均水平
- Career average：职业生涯平均水平
- Previous season：上赛季
- Teammates：队友
- Other players at the same position：同位置球员

### Step 4: Check the Sample Size

数据有多少场比赛、多少回合、多少次出手？

样本太小，结论就可能不稳定。

### Step 5: Consider Context

结合球员角色和球队体系：

- Is he the primary ball handler?
- Does he play with the starters?
- Is he coming off the bench?
- Does the team play at a fast pace?
- Is he facing elite defensive matchups?

### Step 6: Avoid Overclaiming

不要从一个指标直接推出结论。

例如：

“He has a negative plus-minus, so he's a bad player.”

这是不严谨的推断。

更合理的表达：

“His plus-minus has been negative, but we need to consider his teammates, lineup combinations, and overall role.”

---

## 11. Practical Exercises

### Exercise 1: Understand the Box Score

某球员的数据：

- 30 PTS
- 10 REB
- 8 AST
- 2 STL
- 1 BLK
- 11-20 FG
- 4-8 3P
- 4-5 FT

回答：

1. 他的 FG% 是多少？
2. 他的 3P% 是多少？
3. 他是否完成 double-double？
4. 他是否完成 triple-double？

### Exercise 2: Calculate eFG%

某球员：

- FGM = 12
- FGA = 24
- 3PM = 5

计算 eFG%。

### Exercise 3: Calculate TS%

某球员：

- PTS = 30
- FGA = 20
- FTA = 10

计算 TS%。

### Exercise 4: Understand Net Rating

某球队：

- ORtg = 117
- DRtg = 109

回答：

1. Net Rating 是多少？
2. 这个数字意味着什么？
3. 这个数字代表球队每场比赛净胜多少分吗？

### Exercise 5: Interpret On/Off

某球员在场时：

- Offensive Rating = 120
- Defensive Rating = 108

不在场时：

- Offensive Rating = 110
- Defensive Rating = 115

回答：

1. 球员在场时的 Net Rating 是多少？
2. 不在场时的 Net Rating 是多少？
3. 两者相差多少？
4. 能否直接认定所有差异都是该球员个人造成的？

### Exercise 6: Understand Statistical Language

解释以下句子：

1. He's averaging 28 points on 62% true shooting.
2. The team's offense is significantly better with him on the floor.
3. His usage rate has increased, but his efficiency has declined.
4. Their net rating is among the best in the league.
5. It's too early to draw conclusions from such a small sample size.

---

## 12. Exercise Answers

### Exercise 1

1. FG% = 11 / 20 = 55%
2. 3P% = 4 / 8 = 50%
3. Yes. He has 30 points and 10 rebounds.
4. No. He has only two categories reaching double digits.

### Exercise 2

eFG% = (12 + 0.5 × 5) / 24

= 14.5 / 24

≈ 60.4%

### Exercise 3

TS% = 30 / [2 × (20 + 0.44 × 10)]

= 30 / 48.8

≈ 61.5%

### Exercise 4

1. Net Rating = 117 − 109 = +8
2. 每100个回合，球队净胜8分。
3. No. It is a per-100-possession metric, not the actual average point differential per game.

### Exercise 5

1. On-court Net Rating = 120 − 108 = +12
2. Off-court Net Rating = 110 − 115 = −5
3. Difference = 17 points per 100 possessions.
4. No. Teammates, opponents, lineups, and sample size also matter.

### Exercise 6

1. 他场均得到28分，真实命中率为62%。
2. 他在场时球队的进攻明显更好。
3. 他的进攻使用率提高了，但效率下降了。
4. 他们的净效率处于联盟前列。
5. 样本量太小，现在还不适合得出结论。

---

## 13. Recommended Basketball Statistics Resources

以下资源适合从基础 box score 逐步深入到高阶数据。

### NBA Official Stats

**NBA Stats**

[NBA Stats](https://www.nba.com/stats) · [指标词典](https://www.nba.com/stats/help/glossary) · [球员基础数据查询示例](https://www.nba.com/stats/players/traditional)

适合：

- 球员和球队数据
- 比赛 box score
- 投篮分布
- 球员追踪数据
- Lineup statistics
- Advanced statistics

重点熟悉：

- Players
- Teams
- Lineups
- Shooting
- Tracking
- Clutch

### Basketball Reference

**Basketball Reference**

[Basketball Reference](https://www.basketball-reference.com/) · [该站统计词典](https://www.basketball-reference.com/about/glossary.html) · [个人效率算法](https://www.basketball-reference.com/about/ratings.html)

适合：

- 球员职业生涯数据
- 历史赛季数据
- 球队历史
- 常规赛与季后赛统计
- PER、BPM、VORP、Win Shares 等指标

特别适合研究球员职业生涯和历史比较。

### PBP Stats

**PBP Stats**

[PBP Stats](https://www.pbpstats.com/) · [回合计数实现](https://pbpstats.readthedocs.io/en/stable/_modules/pbpstats/resources/enhanced_pbp/enhanced_pbp_item.html)

适合：

- Play-by-play 数据
- 球员与阵容分析
- On/Off
- Possession-based statistics

适合进一步理解阵容和回合层面的数据。

### Cleaning the Glass

**Cleaning the Glass**

[Cleaning the Glass](https://cleaningtheglass.com/)。部分数据需订阅。该站会过滤垃圾时间和超远仓促出手，具体样本与处理方法以该站说明为准。

适合：

- 球队进攻和防守效率
- 阵容分析
- 投篮结构
- 去除部分 garbage-time 数据后的统计分析

部分数据和功能需要订阅。

---

## 14. Essential Vocabulary Checklist

掌握这些术语后，应该能够基本读懂 NBA 比赛统计和常见分析文章。

### Basic Statistics

- [ ] Points (PTS)
- [ ] Rebounds (REB)
- [ ] Assists (AST)
- [ ] Steals (STL)
- [ ] Blocks (BLK)
- [ ] Turnovers (TOV)
- [ ] Field Goal Percentage (FG%)
- [ ] Three-Point Percentage (3P%)
- [ ] Free Throw Percentage (FT%)
- [ ] Plus-Minus (+/-)

### Shooting Efficiency

- [ ] Effective Field Goal Percentage (eFG%)
- [ ] True Shooting Percentage (TS%)
- [ ] Shot Frequency
- [ ] Shot Profile
- [ ] Shot Chart
- [ ] Shot Quality

### Advanced Metrics

- [ ] Usage Rate (USG%)
- [ ] Player Efficiency Rating (PER)
- [ ] Offensive Rating (ORtg)
- [ ] Defensive Rating (DRtg)
- [ ] Net Rating (NetRtg)
- [ ] Pace
- [ ] Assist Percentage (AST%)
- [ ] Turnover Percentage (TOV%)
- [ ] Rebound Percentage (REB%)
- [ ] Box Plus/Minus (BPM)
- [ ] Value Over Replacement Player (VORP)
- [ ] Win Shares (WS)

### Team and Lineup Analysis

- [ ] Possessions
- [ ] Points Per Possession (PPP)
- [ ] Offensive Efficiency
- [ ] Defensive Efficiency
- [ ] On/Off
- [ ] Lineup Data
- [ ] Clutch Stats
- [ ] Garbage Time

### Statistical Reasoning

- [ ] Sample Size
- [ ] Small Sample Size
- [ ] Regression to the Mean
- [ ] Variance
- [ ] Correlation
- [ ] Causation
- [ ] League Average
- [ ] Per 100 Possessions
- [ ] Per 36 Minutes

---

## 15. Key Takeaways

理解篮球数据时，建议建立以下层次：

1. **Box Score**：球员做了什么？得了多少分、抢了多少篮板、送出多少助攻？
2. **Shooting Efficiency**：FG% 看运动战命中，eFG% 计入三分的得分权重，TS% 再计入罚球得分和估算机会。
3. **Individual Advanced Metrics**：用 USG% 看终结负担，用触球和传球等指标看组织角色，两者需分别取证。
4. **Team Efficiency**：球队每100个回合能得到多少分、失掉多少分？
5. **On/Off and Lineup Data**：球员在场与不在场时，球队表现有什么差异？
6. **Statistical Context**：样本是否足够？是否存在队友、对手和比赛环境的影响？

最重要的三个区别：

- **Volume vs. Efficiency**：得分产量不等于得分效率。
- **Individual Stats vs. Team Impact**：个人数据不等于对球队的实际影响。
- **Correlation vs. Causation**：数据相关性不等于因果关系。

掌握这些概念，才能从“看懂球员数据”进一步过渡到“读懂篮球数据分析”。

---

[返回目录](../../README.md)
