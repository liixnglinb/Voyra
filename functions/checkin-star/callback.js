// GET /checkin-star/callback?code=…&state=…
// GitHub 授权回来：code 换 token → 代访客给仓库点星 → 跳回下载页。
// token 只在这一次请求里用，用完即弃：不落盘、不写 cookie。
const REPO = "liixnglinb/Superstar-checkin";
const UA = "voyra-checkin-star";
const CLEAR_STATE = "star_state=; Path=/checkin-star; HttpOnly; Secure; SameSite=Lax; Max-Age=0";

function back(result) {
  return new Response(null, {
    status: 302,
    headers: {
      Location: `/checkin/?starred=${result}`,
      "Set-Cookie": CLEAR_STATE,
      "Cache-Control": "no-store",
    },
  });
}

export async function onRequestGet(context) {
  const { env, request } = context;
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookie = (request.headers.get("Cookie") || "").match(/(?:^|;\s*)star_state=([^;]+)/)?.[1];
  if (!code || !state || !cookie || cookie !== state) return back("fail");
  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) return back("fail");

  try {
    const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json", "User-Agent": UA },
      body: JSON.stringify({
        client_id: env.GITHUB_CLIENT_ID,
        client_secret: env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: `${url.origin}/checkin-star/callback`,
      }),
    });
    const token = (await tokenRes.json()).access_token;
    if (!token) return back("fail");

    const starRes = await fetch(`https://api.github.com/repos/${REPO}/star`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": UA,
      },
      body: "",
    });
    // 204 = 点上了；304 = 之前已经点过
    return back(starRes.ok || starRes.status === 304 ? "ok" : "fail");
  } catch {
    return back("fail");
  }
}
