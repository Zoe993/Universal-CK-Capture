# 通用凭证抓取（Surge 模块）

一个模块，抓所有 App 的 Cookie / Token。装上之后不用再改配置。

## 订阅地址

```
https://raw.githubusercontent.com/Zoe993/Universal-CK-Capture/main/Universal-CK.sgmodule
```

Surge → 模块 → 右上角 + → 粘贴上面这个地址 → 安装。

## 抓取列表

| App | 抓什么 | 存到哪里（$persistentStore 键） | 通知标题 |
|---|---|---|---|
| 京东 | Cookie 里的 pt_key + pt_pin | JD_COOKIE | 京东 Cookie 已获取 |
| 夸克 | 完整 Cookie | QUARK_COOKIE | 夸克 Cookie 已获取 |
| 网易云 | Cookie（必须含 MUSIC_U） | NETEASE_COOKIE | 网易云 Cookie 已获取 |
| 极核 | Authorization Bearer 后面的 Token（UUID） | ZEEHO_TOKEN | 极核 Token 已获取 |
| 115 | 完整 Cookie | CK_115 | 115 Cookie 已获取 |
| WorkBuddy | X-Refresh-Token（刷新令牌） | WORKBUDDY_REFRESH_TOKEN | WorkBuddy 刷新 Token 已获取 |
| WorkBuddy | Authorization Bearer（访问令牌，短期有效） | WORKBUDDY_AT | WorkBuddy Token 已获取 |

通知标题里带 App 名，一眼就知道是哪一个 App 的。

## 怎么复制

- 京东、极核：凭证短，通知里直接显示完整值，长按通知看全文，复制发给助手。
- 夸克、网易云、115、WorkBuddy：凭证很长，通知里不显示全文。去 **Surge → 日志**，找到 `[App名] 已保存: ...` 那一行，长按复制；或者在 **BoxJS** 里找到对应的键（上表第三列），点进去复制。

只有新抓到、或者凭证变了，才会弹通知，避免每次打开 App 都弹。

## 触发方法

装好模块后，确认 Surge 的脚本（Script）和 MITM 开关都打开、MITM 证书已信任，然后：

- 京东：打开京东 App，随便点一点。
- 夸克：打开夸克 App，进网盘点一点。
- 网易云：打开网易云 App，点一下云贝中心或放一首歌。
- 极核：打开极核 App（ZEEHO），点一下签到或刷新车辆状态。
- 115：打开 115 App，点一点（见下面的注意）。
- WorkBuddy：打开 WorkBuddy App 或网页版，点一点。

## 注意

- **115 有证书锁定（Certificate Pinning），MITM 抓包已知会失败。** 这条大概率抓不到，115 仍以二维码登录为准。
- 本脚本只读凭证，不改请求、不改账号、不做签到。
- 装了这个通用模块后，**请把之前那个只抓京东的模块（JD-Cookie-Module）删掉或禁用**，否则打开京东 App 时会弹两次通知。

## 文件

- `Universal-CK.sgmodule` — 模块文件（订阅这个）。
- `Universal-CK-Capture.js` — 抓取脚本（一个文件，按请求域名分发到各 App）。
