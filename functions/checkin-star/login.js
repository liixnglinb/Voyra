// GET /checkin-star/login
// 下载页「去点星」的入口：把访客送到 GitHub 授权页，授权后由 /checkin-star/callback 代为点星。
// 没配 GITHUB_CLIENT_ID 时退回「打开仓库主页」（访客自己点 Star），功能不会因此坏掉。
const REPO = "liixnglinb/Superstar-checkin";

export async function onRequestGet(context) {
  const clientId = context.env.GITHUB_CLIENT_ID;
  if (!clientId) return Response.redirect(`https://github.com/${REPO}`, 302);

  const origin = new URL(context.request.url).origin;
  const state = crypto.randomUUID();
  const authorize = new URL("https://github.com/login/oauth/authorize");
  authorize.searchParams.set("client_id", clientId);
  // 点星接口对 OAuth App 的硬性要求就是 public_repo（GitHub 没有更窄的权限）
  authorize.searchParams.set("scope", "public_repo");
  authorize.searchParams.set("state", state);
  authorize.searchParams.set("redirect_uri", `${origin}/checkin-star/callback`);

  return new Response(null, {
    status: 302,
    headers: {
      Location: authorize.toString(),
      // state 存进 httpOnly cookie，回调时核对（防 CSRF）
      "Set-Cookie": `star_state=${state}; Path=/checkin-star; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
      "Cache-Control": "no-store",
    },
  });
}
