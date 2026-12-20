# 月事 · YueShi

一个可以离线打开的中文经期记录交互原型。无需注册，不接入分析服务，也不需要服务器。

**目前是体验版，请只用虚构日期。记录只在当前页面内存中，刷新即清空。**

## 怎么试用

下载 `index.html`，用支持 JavaScript 的浏览器打开，无需安装或构建。

- 选择今天或之前的日期，依次记录经期开始和结束。
- 展开「记录与删除」，撤销最后一条并改正，或确认清空全部记录。
- 点击「暂时遮住」隐藏页面；页面进入后台时也会尝试遮住。点击「返回小记」恢复显示。
- 不填写任何资料，也能阅读在学校初次来月经时的求助话术。

## 隐私边界

页面标题是「小记」。遮屏不是加锁或加密，不能保证隐藏系统预览、截图或浏览器历史。原型不提供持久存储、云同步、备份或周期预测。求助话术尚未经过专业审核，不用于医疗判断。

请勿在公开 Issue、截图、测试或提交中提供真实经期记录、联系方式或其他个人信息。报告问题时请使用虚构数据，注明浏览器和复现步骤即可。

## 开发测试

测试直接载入发布的 `index.html`。使用 Node.js 和仅供测试的 jsdom：

```sh
npm install --no-save --package-lock=false --ignore-scripts jsdom@26.1.0
node test.cjs
```

模拟 DOM 测试不能替代手机真机的遮屏与无障碍验证。

## English

YueShi is a Chinese-language, single-file period tracking prototype. Open `index.html` locally. Use fictional dates only: entries are held in memory and disappear on refresh. The cover is not a lock. Never post personal health data in public issues or pull requests.

## License

[MIT](LICENSE)
