// 通用凭证抓取脚本 (Surge)
// 一个脚本抓所有 App 的 Cookie/Token，按请求域名区分，通知标题带 App 名。
// 只读：不改请求、不改账号、不做签到。
// 每个凭证只在新抓到或变了时弹通知；完整值写进 Surge 日志，方便复制。

function safeDecode(s) {
  try { return decodeURIComponent(s); } catch (e) { return s; }
}

function save(key, value, appName, title, subtitle, body) {
  var prev = $persistentStore.read(key) || '';
  $persistentStore.write(value, key);
  console.log('[' + appName + '] 已保存: ' + value);
  if (prev !== value) {
    $notification.post(title, subtitle, body);
  } else {
    console.log('[' + appName + '] 和上次一样，不再弹通知');
  }
}

function main() {
  var url = ($request && $request.url) || '';
  var headers = ($request && $request.headers) || {};
  var cookie = headers['Cookie'] || headers['cookie'] || '';
  var auth = headers['Authorization'] || headers['authorization'] || '';
  var rt = headers['X-Refresh-Token'] || headers['x-refresh-token'] || '';

  // 京东：pt_key + pt_pin（短，直接显示在通知里）
  if (/^https:\/\/api\.m\.jd\.com\/client\.action/.test(url)) {
    var ptKey = (cookie.match(/pt_key=([^;]+)/) || [])[1];
    var ptPin = (cookie.match(/pt_pin=([^;]+)/) || [])[1];
    if (!ptKey || !ptPin) {
      console.log('[京东] 请求里没有找到 pt_key / pt_pin，跳过');
      $done({});
      return;
    }
    var jdCookie = 'pt_key=' + ptKey + ';pt_pin=' + ptPin + ';';
    save('JD_COOKIE', jdCookie, '京东', '京东 Cookie 已获取', '账号: ' + safeDecode(ptPin), jdCookie);
    $done({});
    return;
  }

  // 夸克：完整 Cookie（很长，通知里只提示去日志/BoxJS 复制）
  if (/^https:\/\/drive-m\.quark\.cn/.test(url)) {
    if (!cookie) {
      console.log('[夸克] 请求里没有 Cookie，跳过');
      $done({});
      return;
    }
    save('QUARK_COOKIE', cookie, '夸克', '夸克 Cookie 已获取', '', '已保存，去 Surge 日志 / BoxJS 复制');
    $done({});
    return;
  }

  // 网易云：Cookie 里必须有 MUSIC_U（很长，通知里只提示去日志/BoxJS 复制）
  if (/^https?:\/\/music\.163\.com/.test(url)) {
    var mu = (cookie.match(/MUSIC_U=([^;]+)/) || [])[1];
    if (!mu) {
      console.log('[网易云] 请求里没有 MUSIC_U，跳过');
      $done({});
      return;
    }
    save('NETEASE_COOKIE', cookie, '网易云', '网易云 Cookie 已获取', '', '已保存，去 Surge 日志 / BoxJS 复制');
    $done({});
    return;
  }

  // 极核：Authorization Bearer 后面的 UUID（短，直接显示在通知里）
  if (/^https:\/\/h5\.zeehoev\.com/.test(url)) {
    var zm = auth.match(/^Bearer\s+(.+)$/);
    if (!zm) {
      console.log('[极核] 请求里没有 Authorization Bearer，跳过');
      $done({});
      return;
    }
    var zeehoToken = zm[1].trim();
    save('ZEEHO_TOKEN', zeehoToken, '极核', '极核 Token 已获取', '', zeehoToken);
    $done({});
    return;
  }

  // 115：完整 Cookie（很长，通知里只提示去日志/BoxJS 复制）
  // 注意：115 有证书锁定（Certificate Pinning），MITM 抓包已知会失败，
  // 这条大概率抓不到；115 仍以二维码登录为准。
  if (/^https:\/\/(proapi\.115\.com|115\.com)/.test(url)) {
    if (!cookie) {
      console.log('[115] 请求里没有 Cookie，跳过');
      $done({});
      return;
    }
    save('CK_115', cookie, '115', '115 Cookie 已获取', '', '已保存，去 Surge 日志 / BoxJS 复制');
    $done({});
    return;
  }

  // WorkBuddy 刷新 Token：X-Refresh-Token（自动化用的 WORKBUDDY_REFRESH_TOKEN）
  if (/^https:\/\/copilot\.tencent\.com\/v2\/plugin\/auth\/token\/refresh/.test(url)) {
    if (!rt) {
      console.log('[WorkBuddy] 请求里没有 X-Refresh-Token，跳过');
      $done({});
      return;
    }
    save('WORKBUDDY_REFRESH_TOKEN', rt, 'WorkBuddy', 'WorkBuddy 刷新 Token 已获取', '', '已保存，去 Surge 日志 / BoxJS 复制');
    $done({});
    return;
  }

  // WorkBuddy：open.workbuddy.cn 的请求
  // 优先抓 X-Refresh-Token（刷新令牌，自动化用），其次抓 Authorization Bearer（访问令牌，短期有效）
  if (/^https:\/\/open\.workbuddy\.cn\//.test(url)) {
    if (rt) {
      save('WORKBUDDY_REFRESH_TOKEN', rt, 'WorkBuddy', 'WorkBuddy 刷新 Token 已获取', '', '已保存，去 Surge 日志 / BoxJS 复制');
      $done({});
      return;
    }
    var wm = auth.match(/^Bearer\s+(.+)$/);
    if (!wm) {
      console.log('[WorkBuddy] 请求里没有 Authorization Bearer，跳过');
      $done({});
      return;
    }
    var wbAt = wm[1].trim();
    save('WORKBUDDY_AT', wbAt, 'WorkBuddy', 'WorkBuddy Token 已获取', '访问令牌（短期有效）', '已保存，去 Surge 日志 / BoxJS 复制');
    $done({});
    return;
  }

  console.log('[通用抓取] 未匹配到已知 App: ' + url);
  $done({});
}

main();
