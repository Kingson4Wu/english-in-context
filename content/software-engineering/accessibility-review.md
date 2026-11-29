# 键盘、焦点与表单评审 · Accessibility Review

本章围绕一个模拟的账户设置页。练习用英语描述键盘操作遇到的具体障碍、读屏反馈与验收条件。

## 评审词汇与请求

| 英文 | 中文与实际检查 |
| --- | --- |
| Can I reach the Save button with the keyboard alone? | 仅用键盘能否到达保存按钮？追踪操作路线和卡点。 |
| The focus indicator disappears when I tab to the link. | Tab 到链接时看不见焦点提示。说明在哪个控件、何种状态下复现。 |
| The button has an icon, but it needs an accessible name. | 图标按钮要有辅助技术能识别的名称。可用可见文字或适当的可访问名称。 |
| Can we associate the error message with the field? | 能否让错误提示与对应字段形成可识别关系？ |
| The status update should be announced without moving focus. | 状态更新应可被辅助技术呈现，同时不需要夺走焦点。 |
| What happens when I close the dialog with Escape? | 按 Escape 关闭对话框后会怎样？检查焦点回到哪里。 |

WCAG 分别描述可见焦点、输入错误识别和适用的状态消息。状态通知与取得焦点的对话框不是同一类交互。测试时记录实际系统、浏览器与辅助技术组合，避免用一次自动扫描宣称整体已符合标准。 [W3C WCAG 2.2 · Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) · [Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification) · [Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)

## 把模糊反馈写成可复测的评论

> **Observed:** With a keyboard, I can open the notification settings dialog, but after I close it with Escape, focus moves to the top of the page.  
> **Expected:** Closing the dialog should return focus to the button that opened it in this flow.  
> **Retest:** Open from the settings page, use Tab inside the dialog, close with Escape, and check the focus indicator on the opener.

对话框的焦点归属取决于交互设计。触发按钮不存在时，应选择能继续当前任务的合理位置。 [W3C ARIA APG · Modal Dialog Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)

## 练习

用户点保存后，页面显示 “Saved” 两秒，键盘焦点仍停留在按钮。读屏测试中没有播报。写一条评审意见，描述差异和验收方式。

<details>
<summary>参考答案</summary>

> After I save the form, the confirmation is visible but isn’t announced in our screen-reader test. Please expose this confirmation as a status message without moving focus. To verify, tab to Save, submit the form, and confirm that the message is announced and focus remains on the button.

要把失败路径也纳入测试时，可另写一条，指定哪个字段、错误文本是什么及如何修正。

</details>

[前端英语](frontend.md) · [代码评审英语](review.md)
