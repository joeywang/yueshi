# 月事 · YueShi

**[在线体验 · Open the GitHub Pages demo](https://joeywang.github.io/yueshi/)**

仅用虚构数据试用。演示站与同一账号下使用相同域名的其他 GitHub Pages 项目共享浏览器存储空间。其他域名下的记录不会自动迁移。请勿在演示站导入真实备份。

一个可以离线打开的中英文经期记录交互原型。无需注册，不接入分析服务，也不需要服务器。

**目前是体验版，请只用虚构日期。默认临时模式，刷新即清空。可选「本机应用锁」加密保存，或在页底另选明文保存。**

## 怎么试用

打开上方链接即可试用。也可以下载 `index.html`，用支持 JavaScript 的浏览器打开，无需安装或构建。

- 通过月历或日期框选择今天或之前的日期，依次记录经期开始和结束。
- 展开「记录与删除」，撤销最后一条并改正，或确认清空全部记录。
- 点击「暂时遮住」隐藏页面；页面进入后台时也会尝试遮住。点击「返回小记」恢复显示。
- 不填写任何资料，也能阅读在学校初次来月经时的求助话术。

## 隐私边界

页面标题是「小记」。遮屏不是加锁或加密，不能保证隐藏系统预览、截图或浏览器历史。选择明文保存后，日期与感受写入当前浏览器同一来源的 localStorage，其他使用者或同源脚本可能读取。仅在自己的设备和独立来源上试用。直接打开文件时浏览器可能不支持保存；清除站点数据、退出隐私浏览或更换来源可能丢失记录。关闭保存会删除本机副本，本页仍可临时使用。请避免多标签同时编辑。月历仅标记已记录的区间或单独的开始日，不推算结束日期。原型不提供云同步或周期预测。求助话术尚未经过专业审核，不用于医疗判断。

请勿在公开 Issue、截图、测试或提交中提供真实经期记录、联系方式或其他个人信息。报告问题时请使用虚构数据，注明浏览器和复现步骤即可。

## 开发测试

测试直接载入发布的 `index.html`。使用 Node.js 和仅供测试的 jsdom：

```sh
npm ci --ignore-scripts
npm test
```

模拟 DOM 测试不能替代手机真机的遮屏与无障碍验证。

## 自动发布 · GitHub Pages

每次推送或合并到 `main` 后，[GitHub Actions](https://github.com/joeywang/yueshi/actions/workflows/pages.yml) 会先运行回归测试和离线模拟测试。全部通过后，只发布 `index.html`、`sw.js`、`manifest.webmanifest`、`192.png` 和 `512.png`。更新离线资源时请同步更新 `sw.js` 的缓存版本。

Pushes to `main` automatically deploy the five runtime files to GitHub Pages after both test suites pass.

## English

[Try YueShi on GitHub Pages](https://joeywang.github.io/yueshi/). Use fictional data only. Other projects on the same Pages host share this browser storage origin. Records from other domains do not transfer automatically. Do not import personal backups into the demo.

YueShi is a bilingual, single-file period tracking prototype. Open `index.html` locally. Use fictional dates only: entries disappear on refresh by default. Legacy opt-in plaintext storage is unencrypted, origin-specific and may not work for local files. Turning it off deletes the stored copy. The cover is not a lock. Never post personal health data in public issues or pull requests.

## License

[MIT](LICENSE)
## v0.2
按所选日期单独记录或删除感受。请先点「记下感受」再换日期；旧版日期在下次写入时升级。

## v0.3
周期回顾取最近至多六个间隔，不推算漏记日，可独立回看感受。

## v0.4
首屏可直接打开求助话术，新增护理内容仅供专业审核，见 CARE-REVIEW.md。

## v0.5
备份使用 Web Crypto：16 字节随机盐、12 字节随机 IV、AES-256-GCM 密文（含认证标签）；PBKDF2-SHA256 600000 次。备份文件独立加密，恢复会替换而非合并。请先单独备份。Esc 或切入后台清除口令并遮屏。

## v0.6
仅托管 index.html、sw.js、manifest.webmanifest 和两个 PNG 到独立安全来源。更新静态文件时同步修改 sw.js 缓存版本。关闭全部旧标签再打开。运行 `node offline.cjs` 模拟断网重开。

## v0.7
页首切换中英文，保留所选日期、感受及打开的面板。语言仅在当前页生效。

## v1.0-rc.1 · 未通过正式版验收
有本机记录时默认遮屏；本机模式收到其他标签的存储变化时要求重载。遮屏仍然不是密码锁。切换日期前提示未保存的感受。

### 上线前必须验证（只用虚构数据）
- [ ] iPhone Safari 和 Android Chrome：安装后关闭所有窗口、断网重开，分别测试临时及本机模式、加密下载与跨设备恢复。
- [ ] VoiceOver / TalkBack、键盘顺序、焦点、200% 字体、320/390px 和桌面宽度；不填写信息找学校求助入口。
- [ ] 隐私复核：切后台/系统预览、共享设备、删除后重启、离线转在线抓包与日志核对、存储竞争与导入边界。独立审查备份设计。
- [ ] 专业人员审核知月文案。未审核内容不进入正式版。

已知限制：跨标签检查不是原子事务，请勿同时编辑。服务端可能记录静态访问元数据，浏览器或系统可能备份文件。清空应用不会清除外部文件、浏览历史或系统备份。

## 本机应用锁 · Local app lock (preview)

先用独立口令导出加密备份，关闭其他标签页。展开「本机应用锁」，输入两次独立长口令（至少 12 个字符），选择「加密并锁定」。锁定会清除未保存的编辑。遗忘口令无法重置。解锁后可关闭并删除本机副本，此时应用锁也会关闭。清除数据不会删除已下载的备份。

Use HTTPS or localhost with Web Crypto and writable storage. Back up separately first. Choose **Local app lock** and enter a unique long passphrase twice. Setup replaces the existing storage value with encrypted records; historical plaintext copies in browser backups may remain. The lock is optional; existing installations are not migrated automatically. Lock manually, press Escape, switch away or leave idle for two minutes. Unsaved edits are discarded. Unlock to disable and delete the encrypted copy. There is no passphrase reset.

The `locked-v1:` entry uses the existing Web Crypto PBKDF2-SHA256 settings and AES-256-GCM with a fresh IV per save, independent salt and local-only authenticated context. The app does not persist the passphrase or an unwrapped key. This protects stored records, not a compromised browser, scripts running during unlock, screenshots, or OS previews. Timers and visibility events depend on the browser. Avoid shared devices and simultaneous tabs. Test the installed app, offline relaunch, and file picker on real phones before release.
## 指纹与设备解锁 · Fingerprint & device unlock

先开启本机应用锁并解锁。在「指纹与设备解锁」中确认本机口令，创建通行密钥并按系统提示验证。系统也可能接受人脸或 PIN。保留口令和独立备份。关闭此功能不会删除系统中的通行密钥。

After unlocking, open **Fingerprint & device unlock**, confirm the local passphrase and choose **Create passkey**. This requires a secure context and a platform passkey with WebAuthn PRF support. The OS selects verification (not fingerprint-only). Avoid shared devices: anyone able to satisfy device verification may unlock. A passkey provider may sync credentials, but YueShi does not upload records or receive biometric samples.

Enrollment authenticates the passphrase against the current ciphertext, then uses a credential-specific PRF output to wrap the record key with AES-GCM. Only the wrapped key and public parameters are added to browser storage. Unlock requests user verification and decrypts the original records; cancellation or unsupported PRF leaves the passphrase path intact. Disabling removes the browser binding, not previously copied data or the OS passkey. Remove unused passkeys in your provider settings, including after interrupted setup. Backups do not include device unlock.

Before release, use fictional records on a phone: enroll, lock, cancel, retry, reopen offline, verify fallback and disable. Backgrounding during a system prompt may cancel it. Automated tests simulate the authenticator, not phone hardware.
