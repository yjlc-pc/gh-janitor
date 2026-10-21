#!/usr/bin/env python3
"""gh-janitor —— 本地仓库清理控制台

只监听 127.0.0.1。Token 从环境变量 GITHUB_TOKEN 读取，绝不发给浏览器。
"""
import json
import os
import re
import threading
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse, parse_qs

ROOT = Path(__file__).resolve().parent
STATIC = ROOT / "static"
OWNER_ENV = os.environ.get("GITHUB_OWNER", "").strip()
_OWNER = {"name": OWNER_ENV}


def owner():
    """仓库所属账号：默认取 token 对应的登录名，可用 GITHUB_OWNER 覆盖。"""
    if not _OWNER["name"]:
        _OWNER["name"] = api("/user")[0]["login"]
    return _OWNER["name"]
PORT = int(os.environ.get("JANITOR_PORT", "8770"))
TOKEN = os.environ.get("GITHUB_TOKEN", "").strip()

CACHE = {"at": 0, "repos": None, "error": None}
LOCK = threading.Lock()


def api(path, method="GET", body=None):
    url = "https://api.github.com" + path
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(
        url,
        data=data,
        method=method,
        headers={
            "Authorization": "Bearer " + TOKEN,
            "Accept": "application/vnd.github+json",
            "User-Agent": "gh-janitor",
            "Content-Type": "application/json",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            raw = r.read()
            return json.loads(raw) if raw else {}, dict(r.headers)
    except urllib.error.HTTPError as e:
        detail = e.read().decode("utf8", "ignore")[:300]
        raise RuntimeError(f"{e.code} {detail}") from None


def commit_count(repo):
    """返回 (commits, last_message)；空仓库返回 (0, None)。"""
    try:
        data, headers = api(f"/repos/{owner()}/{repo['name']}/commits?per_page=1")
    except RuntimeError as e:
        if str(e).startswith("409"):
            return 0, None
        return None, None
    link = headers.get("Link", "")
    m = re.search(r'[?&]page=(\d+)>;\s*rel="last"', link)
    n = int(m.group(1)) if m else (len(data) if isinstance(data, list) else 0)
    msg = data[0]["commit"]["message"].split("\n")[0][:90] if data else None
    return n, msg


def classify(repo, commits):
    days = (time.time() - time.mktime(time.strptime(repo["pushed_at"][:19], "%Y-%m-%dT%H:%M:%S"))) / 86400
    if commits == 0:
        return "empty", days
    if repo["archived"]:
        return "archived", days
    if days <= 30:
        return "active", days
    if days <= 180:
        return "stalled", days
    return "abandoned", days


def load_repos():
    raw, _ = api(f"/user/repos?per_page=100&affiliation=owner&sort=pushed")
    names = [r["name"] for r in raw]
    with ThreadPoolExecutor(max_workers=8) as ex:
        counts = list(ex.map(lambda r: commit_count(r), raw))
    out = []
    for r, (n, msg) in zip(raw, counts):
        cat, days = classify(r, n)
        out.append(
            {
                "name": r["name"],
                "private": r["private"],
                "archived": r["archived"],
                "fork": r["fork"],
                "description": r["description"] or "",
                "language": r["language"] or "",
                "size_kb": r["size"],
                "pushed_at": r["pushed_at"],
                "created_at": r["created_at"],
                "days_idle": round(days),
                "commits": n,
                "last_message": msg,
                "category": cat,
                "url": r["html_url"],
            }
        )
    return out


def get_repos(force=False):
    with LOCK:
        fresh = CACHE["repos"] is not None and time.time() - CACHE["at"] < 300
        if fresh and not force:
            return CACHE["repos"], CACHE["error"]
        try:
            CACHE["repos"] = load_repos()
            CACHE["at"] = time.time()
            CACHE["error"] = None
        except Exception as e:  # noqa: BLE001
            CACHE["error"] = str(e)
        return CACHE["repos"], CACHE["error"]


ACTIONS = {
    "archive": ("PATCH", {"archived": True}),
    "unarchive": ("PATCH", {"archived": False}),
    "private": ("PATCH", {"private": True}),
    "public": ("PATCH", {"private": False}),
    "delete": ("DELETE", None),
}


class Handler(BaseHTTPRequestHandler):
    server_version = "gh-janitor/0.1"
    protocol_version = "HTTP/1.1"

    def log_message(self, fmt, *args):
        print("[%s] %s" % (datetime.now().strftime("%H:%M:%S"), fmt % args))

    def _headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        # 不加 Content-Security-Policy：本机页面不接收任何第三方输入，
        # 而 default-src 'self' 会连带拦掉浏览器扩展注入的 content script / 内联样式，
        # 在控制台刷出一堆与页面无关的报错。

    def _json(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self._headers()
        self.end_headers()
        self.wfile.write(body)

    def _static(self, path):
        rel = "index.html" if path in ("/", "") else path.lstrip("/")
        target = (STATIC / rel).resolve()
        if not str(target).startswith(str(STATIC)) or not target.is_file():
            self._json(404, {"error": "not found"})
            return
        mime = {
            ".html": "text/html; charset=utf-8",
            ".css": "text/css; charset=utf-8",
            ".js": "text/javascript; charset=utf-8",
            ".svg": "image/svg+xml",
        }.get(target.suffix, "application/octet-stream")
        data = target.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-cache")
        self._headers()
        self.end_headers()
        self.wfile.write(data)

    def do_HEAD(self):
        u = urlparse(self.path)
        rel = "index.html" if u.path in ("/", "") else u.path.lstrip("/")
        target = (STATIC / rel).resolve()
        if not str(target).startswith(str(STATIC)) or not target.is_file():
            self._json(404, {"error": "not found"})
            return
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8" if target.suffix == ".html" else "application/octet-stream")
        self.send_header("Content-Length", str(target.stat().st_size))
        self._headers()
        self.end_headers()

    def do_GET(self):
        u = urlparse(self.path)
        if u.path == "/favicon.ico":
            self.send_response(204)
            self.send_header("Content-Length", "0")
            self.end_headers()
            return
        if u.path == "/api/repos":
            force = parse_qs(u.query).get("refresh") == ["1"]
            repos, err = get_repos(force)
            if repos is None:
                self._json(502, {"error": err})
                return
            self._json(200, {"owner": owner(), "fetched_at": CACHE["at"], "repos": repos})
            return
        self._static(u.path)

    def do_POST(self):
        u = urlparse(self.path)
        origin = self.headers.get("Origin", "")
        if origin and urlparse(origin).netloc not in ("127.0.0.1:%d" % PORT, "localhost:%d" % PORT):
            self._json(403, {"error": "bad origin"})
            return
        if self.headers.get("X-Janitor") != "1":
            self._json(403, {"error": "missing X-Janitor header"})
            return
        length = int(self.headers.get("Content-Length") or 0)
        try:
            payload = json.loads(self.rfile.read(length) or b"{}")
        except json.JSONDecodeError:
            self._json(400, {"error": "bad json"})
            return

        if u.path == "/api/action":
            self._action(payload)
        elif u.path == "/api/refresh":
            get_repos(force=True)
            self._json(200, {"ok": True})
        else:
            self._json(404, {"error": "not found"})

    def _action(self, payload):
        repo = str(payload.get("repo", ""))
        action = str(payload.get("action", ""))
        dry = bool(payload.get("dry_run", True))
        if not re.fullmatch(r"[\w.\-]{1,100}", repo):
            self._json(400, {"error": "bad repo name"})
            return
        if action not in ACTIONS:
            self._json(400, {"error": "unknown action"})
            return
        method, body = ACTIONS[action]
        if dry:
            self._json(200, {"repo": repo, "action": action, "dry_run": True})
            return
        try:
            if action == "delete":
                api(f"/repos/{owner()}/{repo}", method="DELETE")
            else:
                api(f"/repos/{owner()}/{repo}", method=method, body=body)
        except RuntimeError as e:
            self._json(502, {"error": str(e)})
            return
        with LOCK:
            CACHE["at"] = 0
        self._json(200, {"repo": repo, "action": action, "ok": True})


def main():
    if not TOKEN:
        raise SystemExit("缺少 GITHUB_TOKEN 环境变量")
    print(f"gh-janitor  http://127.0.0.1:{PORT}  (owner={owner()})")
    threading.Thread(target=get_repos, kwargs={"force": True}, daemon=True).start()
    ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()


if __name__ == "__main__":
    main()
