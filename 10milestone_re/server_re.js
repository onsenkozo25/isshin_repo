// server_re.js
const http = require("http");
const path = require("path");
const qs = require("querystring");
const ejs = require("ejs");

const VIEWS = path.join(__dirname, "views_re");

// -------- helper functions --------
const parseCookies = (cookieHeader = "") =>
  Object.fromEntries(
    cookieHeader
      .split(";")
      .map(v => v.trim())
      .filter(Boolean)
      .map(v => v.split("="))
  );

const render = (res, view, data = {}) => {
  const file = path.join(VIEWS, view);
  ejs.renderFile(file, data, { filename: file }, (_, html) => {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(html);
  });
};

// -------- main server --------
const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathName = url.pathname;
  const cookies = parseCookies(req.headers.cookie);

  // GET /
  if (req.method === "GET" && pathName === "/") {
    return render(res, "login_re.ejs", {
      title: "ログイン",
      name: cookies.remember_name || "",
      email: cookies.remember_email || "",
    });
  }

  // POST /login
  if (req.method === "POST" && pathName === "/login") {
    let body = "";
    req.on("data", chunk => (body += chunk));
    req.on("end", () => {
      const { name = "", email = "" } = qs.parse(body);

      res.setHeader("Set-Cookie", [
        `name=${name}`,
        `email=${email}`,
        `remember_name=${name}`,
        `remember_email=${email}`,
      ]);
      res.writeHead(303, { Location: "/mypage" });
      res.end();
    });
    return;
  }

  // GET /mypage
  if (req.method === "GET" && pathName === "/mypage") {
    return render(res, "mypage_re.ejs", {
      title: "マイページ",
      name: cookies.name || "",
    });
  }

  // GET /account
  if (req.method === "GET" && pathName === "/account") {
    return render(res, "account_re.ejs", {
      title: "アカウント情報",
      name: cookies.name || "",
      email: cookies.email || "",
    });
  }

  // /logout
  if ((req.method === "GET" || req.method === "POST") && pathName === "/logout") {
    res.setHeader("Set-Cookie", ["name=", "email="]);
    res.writeHead(303, { Location: "/" });
    res.end();
    return;
  }

  // 404
  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Not Found");
});

server.listen(3000, () => {
  console.log("サーバー起動: http://localhost:3000 で待機中");
});
