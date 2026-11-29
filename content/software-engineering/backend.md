# 后端英语 · Backend engineering

先把请求、服务端行为和对调用方的约定说清楚，再讨论重试、兼容性和验证方法。例子均为教学模拟。

## 请求和响应怎么讨论

| 术语 | 常见搭配 | 工作中的例句 |
| --- | --- | --- |
| endpoint · 接口端点 | call an endpoint | Which endpoint returns the order status? 哪个端点返回订单状态？ |
| request payload · 请求体数据 | validate the payload | Validate the payload before writing to the database. 写入前校验请求体。 |
| API contract · 接口约定 | preserve the contract | Can we preserve the existing response contract? 能否维持现有响应约定？ |
| backward compatibility · 向后兼容 | keep existing clients working | Do older clients tolerate an additional field? 旧客户端能处理额外字段吗？ |
| optional / nullable · 可省略／可为 null | omit an optional field | Can the client omit this field, and may it explicitly send null? 调用方能省略这个字段吗？可显式传 null 吗？ |
| timeout · 超时 | set a request timeout | Which dependency is timing out? 哪个依赖超时？ |
| retry · 重试 | retry transient failures | Which failures are safe to retry? 哪些失败适合重试？ |
| backoff · 退避 | retry with backoff | Can we limit attempts and space them out? 能否限制尝试次数并拉开间隔？ |
| idempotency · 幂等性 | use an idempotency key | If the client retries with the same key, can we return the recorded result? 用同一个键重试能否返回已记录结果？ |
| rate limit · 速率限制 | rate-limit requests | What should the client do when it hits the rate limit? 触及速率限制后调用方该怎么做？ |
| cache hit / cache miss · 缓存命中／未命中 | fall back to the database | A cache miss currently triggers a database read. 未命中目前会读数据库。 |
| message redelivery · 消息重投 | tolerate duplicate delivery | The consumer should tolerate a message being delivered twice. 消费者应能处理重复投递。 |

## 说清重试语义

**Idempotent** 描述重复发送同一个请求的预期服务端效果。HTTP 中，按规范实现的 GET、PUT、DELETE 等有幂等语义，响应码不必每次相同。比如，删除之后再次请求可能得到「资源不存在」。客户端超时只说明未及时收到结果，服务端可能已经处理。创建资源的 POST 如果需要安全重试，双方要明确键的有效范围、保留期、结果和冲突行为。 [RFC 9110 §9.2.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2)

### 把判断改成问题

- `Does a timeout mean the client stopped waiting, or did the server cancel the operation?` 调用方停止等待，还是服务端取消了操作？
- `What happens if the client retries after the write commits but before it receives a response?` 事务已提交但尚未收到响应时重试会怎样？
- `What should happen if the same key is reused with a different payload?` 同一个键配不同请求体时应怎样处理？
- `Are retries bounded, and do they fit within the caller’s deadline?` 有重试上限吗？所有尝试能在调用方的时限内完成吗？

## 安全和兼容性的日常说法

- `The caller is authenticated, but does this caller have permission to update this order?` 已知道调用者是谁，仍需判断是否有权限改这笔订单。
- `Let's bind input values as parameters and use a fixed set of supported sort fields.` 用参数绑定输入值，排序字段用固定支持的集合。
- `Can we release the tolerant reader before we start producing the new field?` 能否先发布可兼容新字段的读取端，再让写出方开始产生这个字段？
- `The payload shape stayed the same, but the meaning of the status changed.` 数据形状没变，状态含义变了，仍可能影响依赖方。
- `Could you check what is logged when the validation fails?` 请核对校验失败时记录了什么，讨论时用脱敏示例。 [OWASP Query Parameterization](https://cheatsheetseries.owasp.org/cheatsheets/Query_Parameterization_Cheat_Sheet.html)

## 模拟对话 · 创建订单超时

**Mobile:** The create-order request timed out. Is it safe to tap Submit again?  
创建订单请求超时了。现在再次点击提交安全吗？

**Backend:** We can't tell from the timeout alone. The first request may have committed.  
超时本身看不出来，第一次可能已经写入。

**Mobile:** Could we keep the same request key when the user retries the same submission?  
用户重试同一次提交时，能否复用同一个请求键？

**Backend:** Yes, if the server enforces that key and the payload matches. Let's document what happens with a duplicate key and test two requests arriving together.  
可以，前提是服务端落实这个键的约定，且请求体一致。记录重复键会怎样，并测试两次请求同时到达。

## 面试练习 · 创建订单接口

**Prompt** — A client sometimes retries a create-order request after a timeout. How would you avoid creating two orders?

> I'd first clarify whether the retries represent the same user action. I'd ask the client to send a stable idempotency key for that action, and make the service enforce uniqueness within the agreed scope. I'd define how we respond to repeated keys, including mismatched payloads, then test concurrent requests and failures after the write commits.

**追问** — What if the request also triggers a message to another service? 说明数据库写入之外的副作用，哪些环节可能重复，消费者如何验证它处理的是同一事件。

## 自练

1. 用英语问清一个缺失字段和一个显式 null 的区别。
2. 用两句向客户端解释「可能写入成功」和「下一步怎么确认」。
3. 说出一个保留旧客户端兼容性的验证方法。

<details>
<summary>查看参考答案</summary>

1. What's the difference between omitting the field and sending null explicitly?
2. The write may have succeeded even though the request timed out. Let's check the order status before sending another create request.
3. Let's run the existing client against the new service and verify that it still parses the response and handles the status as expected.

</details>

[返回软件工程英语](README.md)
