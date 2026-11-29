# 算法英语 · Algorithms and problem solving

练习把解题过程讲给同事或面试官听。把输入、假设和正确性放在复杂度结论前。例题和对话均为教学模拟。

## 澄清题意

| 意图 | 句型 | 中文 |
| --- | --- | --- |
| 询问范围 | What's the maximum input size? | 输入最大多大？ |
| 询问顺序 | Is the input already sorted? | 输入已经排好序了吗？ |
| 对齐重复项语义 | Can the input contain duplicates? If several answers are valid, which should I return? | 输入可以有重复值吗？多个答案都符合时返回哪个？ |
| 对齐返回内容 | Should I return the values or their original indices? | 返回值还是原下标？ |
| 确认可变性 | Am I allowed to modify the input in place? | 可以原地修改输入吗？ |
| 检查边界 | What should we return for an empty input or when no match exists? | 空输入或没有匹配时返回什么？ |

## 比较两种方案

| 术语 | 搭配 | 例句 |
| --- | --- | --- |
| brute force · 穷举 | enumerate all pairs | A brute-force approach checks every pair. 穷举会检查每一对。 |
| invariant · 不变量 | maintain an invariant | All valid candidates remain inside the search interval. 所有有效候选始终还在搜索区间内。 |
| hash map · 哈希映射 | map a value to its index | The map links each value we’ve seen to an index where it occurs. 映射为每个见过的值记录一个出现位置。 |
| two pointers · 双指针 | move the left pointer | If the sum is too small, move the left pointer right. 和太小就把左指针向右移动。 |
| sliding window · 滑动窗口 | expand / shrink the window | Shrink the window until the constraint holds again. 缩小窗口，直到约束再次成立。 |
| breadth-first search · 广度优先搜索 | explore one layer at a time | BFS explores a graph one layer at a time from the source. BFS 从起点逐层探索。 |
| auxiliary space · 额外空间 | trade extra space for faster lookups | We trade extra space for faster lookups. 用额外空间换取更快查找。 |
| worst-case / expected · 最坏／期望 | expected linear time | With the usual hash-table assumptions, the scan has expected linear time. 在常见的哈希表假设下，扫描的期望时间是线性的。 |

### 让复杂度可核对

- **Let n be the number of elements.** 先定义 n。
- **Sorting takes O(n log n). The scan that follows takes O(n).** 分别说明两个阶段，最后讲总复杂度。
- **The map can hold up to n entries, so auxiliary space is O(n).** 区分额外空间和输入本身。
- **This is the cost per operation. We still need to account for how many times we do it.** 单次操作成本与总成本要分开。
- **Binary search eliminates roughly half the remaining positions at each step.** 适用于有序且可快速随机访问的输入。哈希和排序也要讲清预期、最坏情形及实现假设。 [NIST Binary search](https://xlinux.nist.gov/dads/HTML/binarySearch.html) · [MIT 6.006](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/)

## 模拟对话 · 找出和为目标值的两个位置

**Candidate:** Can a value appear more than once? And should I return the original indices?  
同一个值能出现多次吗？应该返回原始下标吗？

**Interviewer:** Yes. Return any valid pair of distinct indices.  
是，返回任意一对不同且有效的下标。

**Candidate:** I'd scan once and look up the complement before recording the current value. That way, I won't match an element with itself.  
我会扫描一遍。先查互补值，再记录当前值。这样不会把同一元素匹配给自己。

**Interviewer:** Could you walk me through [3, 3] with a target of 6?  
能不能走一遍输入 [3, 3]、目标 6 的例子？

**Candidate:** The first 3 has no match yet, so we store index zero. The second 3 finds index zero, and we return zero and one.  
第一个 3 没有匹配，先存下标 0。第二个 3 找到下标 0，返回 0 和 1。

## 面试追问 · 换一个约束

**Prompt** — What if the input is already sorted, and you can use only constant extra space?

> I'd use two pointers. With ascending order, if the current sum is too small, the left value cannot make the target with any remaining right value, so I can move the left pointer right. If the sum is too large, I move the right pointer left. The scan is O(n) and uses O(1) extra space. This assumes the input is already sorted and I'm not counting a separate output buffer.

## 自练

1. 说明二分何时适合，并说出比较次数与输入规模的关系。
2. 为什么在哈希表写入当前值前查互补值？
3. 用两句回答技术同事「BFS 能否找最短路径」，限定边权条件。

<details>
<summary>查看参考答案</summary>

1. Binary search works here because the array is sorted and we can access its middle element directly. Each step roughly halves the search range, so the worst-case number of comparisons is O(log n).
2. We check the complement first so the same input position can't match itself. For two equal values, the second occurrence can still match the first.
3. BFS finds a shortest path when distance means the number of edges, as in an unweighted graph. If edges have different costs, a path with fewer edges may cost more.

</details>

[返回软件工程英语](README.md)
