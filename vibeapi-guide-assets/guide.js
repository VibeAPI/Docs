"use strict";
const $ = (id) => document.getElementById(id);
function snippet(title, text) {
  const el = document.createElement("div");
  el.className = "snippet";
  el.innerHTML =
    '<div class="cap"><span></span><button type="button"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/></svg><span role="status">复制</span></button></div><pre tabindex="0"><code></code></pre>';
  el.querySelector("span").textContent = title;
  const code = el.querySelector("code"),
    btn = el.querySelector("button");
  code.textContent = text;
  btn.setAttribute("aria-label", "复制 " + title);
  btn.onclick = async () => {
    const label = btn.querySelector("span");
    try {
      await navigator.clipboard.writeText(text);
      label.textContent = "已复制";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      label.textContent = "已选中，请手动复制";
    }
    setTimeout(() => (label.textContent = "复制"), 2300);
  };
  return el;
}

$("launch").append(snippet("终端", "npx @deepseek-ai/dsh web"));

const models = {
  deepseek: ["deepseek-v4-pro", "openai-completions", "/v1"],
  kimi: ["kimi-k3", "openai-completions", "/v1"],
  glm: ["glm-5.3", "openai-completions", "/v1"],
  gpt: ["gpt-6.1-sol", "openai-responses", "/v1"],
  claude: ["claude-sonnet-5", "anthropic-messages", ""],
  gemini: ["gemini-3.8-flash", "google-generative-ai", "/v1beta"],
};

const families = ["gpt", "claude", "gemini", "deepseek"],
  labels = ["GPT", "Claude", "Gemini", "DeepSeek / Kimi / GLM"],
  groups = ["codex_pro", "claude_max", "gemini", "国模"],
  tools = ["Codex", "Claude Code", "Gemini CLI", "DeepSeek Harness", "Pi"],
  sites = [
    "https://developers.openai.com/codex/cli/",
    "https://code.claude.com/docs/zh-CN/setup",
    "https://geminicli.com/",
    "https://nodejs.org/zh-cn/download",
    "https://pi.dev/",
  ];
let m = 1,
  t = 1,
  system = /Win/i.test(navigator.platform)
    ? "win"
    : /Mac/i.test(navigator.platform)
      ? "mac"
      : "linux";
const routes = ["codex", "claude", "gemini", "dsh", "pi"];
const routeFor = (i) => routes[i] + (i < 3 ? "-" + system : "");
function buttons(container, items, choose) {
  items.forEach((label, i) => {
    const b = document.createElement("button");
    b.innerHTML = "<span>" + label + "</span><small></small>";
    b.onclick = () => choose(i);
    $(container).append(b);
  });
}
buttons("models", labels, (i) => {
  m = i;
  t = i;
  render();
});
buttons("tools", tools, (i) => {
  t = i;
  if (i < 3) m = i;
  render();
});
function render() {
  const tool = tools[t];
  [...$("models").children].forEach((el, i) => {
    el.setAttribute("aria-pressed", m === i);
    el.lastChild.textContent = groups[i];
  });
  [...$("tools").children].forEach((el, i) => {
    el.setAttribute("aria-pressed", t === i);
    el.lastChild.textContent = ["GPT 主力", "推荐", "Gemini", "Harness · 通用", "Harness · 通用"][
      i
    ];
  });
  $("lines").replaceChildren();
  for (const j of new Set([m, 3, 4])) {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path"),
      y = (m + 0.5) * 75,
      z = (j + 0.5) * 60;
    path.setAttribute("d", "M0 " + y + " C60 " + y + " 60 " + z + " 119 " + z);
    path.setAttribute("stroke", j === t ? "#1755bd" : "#93a7c3");
    path.setAttribute("stroke-width", j === t ? "2" : "1.4");
    if (j === t) path.setAttribute("marker-end", "url(#arrow)");
    else path.setAttribute("stroke-dasharray", "4 4");
    $("lines").append(path);
  }

  $("group").textContent = groups[m];
  $("selectedModel").textContent = labels[m];
  $("recommended").textContent = tools[m];
  $("goTool").href = "#" + routeFor(t);
  $("goTool").textContent = "查看 " + tool + " 配置 →";
  $("systems").hidden = t === 3;
  $("familyChoices").hidden = t < 3;
  $("dshForm").hidden = t !== 3;
  $("terminal").hidden = t === 3;
  for (const os of ["win", "mac", "linux"]) {
    const el = $(os);
    el.href = "#" + routes[t] + "-" + os;
    el.toggleAttribute("aria-current", os === system);
  }
  $("heading").textContent = tool + " 配置";
  $("install").innerHTML =
    '先安装 <a href="' +
    sites[t] +
    '">' +
    (t === 3 ? "Node.js" : tool) +
    "</a>。" +
    (t < 3 ? '<a href="#switch">也可以用 CC Switch 导入 →</a>' : "");
  [...$("familyChoices").children].forEach((el, i) =>
    el.setAttribute("aria-pressed", String(i === m)),
  );
  const win = system === "win";
  const shell = { win: "Windows PowerShell", mac: "macOS 终端", linux: "Linux 终端" }[system];
  const [id, protocol, version] = models[families[m]];
  $("step2").textContent = t === 3 ? "2. 添加模型提供商" : "2. 在 " + shell + " 里运行";
  $("pid").textContent = "vibe-" + families[m];
  $("wire").textContent = [
    "OpenAI Responses",
    "Anthropic Messages",
    "Gemini API",
    "OpenAI Chat Completions",
  ][m];
  $("addr").textContent = "你的URL" + version;
  $("multi").hidden = m !== 3;
  const box = $("commands");
  box.replaceChildren();
  if (t === 3) return;
  const env = (key, value) =>
    win ? "$env:" + key + ' = "' + value + '"' : "export " + key + '="' + value + '"';
  $("where").textContent =
    "把「你的URL」和「你的API_KEY」换成刚复制的地址和密钥，再粘贴到终端运行。";
  $("afterRun").textContent = "";
  if (t === 4) {
    const file = win
      ? "%USERPROFILE%" +
        String.fromCharCode(92) +
        ".pi" +
        String.fromCharCode(92) +
        "agent" +
        String.fromCharCode(92) +
        "models.json"
      : "~/.pi/agent/models.json";
    $("step2").textContent = "2. 配置 Pi";
    $("where").textContent = "打开 " + file + "，把下面的配置加进去。把「你的URL」换成根地址。";
    const cfg = {
      providers: {
        vibeapi: {
          baseUrl: "你的URL" + version,
          api: protocol,
          apiKey: "$VIBEAPI_KEY",
          models: [{ id }],
        },
      },
    };
    box.append(
      snippet("models.json", JSON.stringify(cfg, null, 2)),
      "把「你的API_KEY」换成密钥，在终端运行：",
      snippet(shell, env("VIBEAPI_KEY", "你的API_KEY") + "\npi"),
    );
    $("afterRun").textContent = "输入 /model 选模型。";
    return;
  }
  const lines = [];
  if (t === 0) {
    lines.push(
      env("OPENAI_BASE_URL", "你的URL/v1"),
      env("OPENAI_API_KEY", "你的API_KEY"),
      'codex --model "' + id + '"',
    );
    $("afterRun").textContent = "地址末尾只留一个 /v1。启动后输入 /status 检查模型。";
  }
  if (t === 1) {
    lines.push(
      env("ANTHROPIC_BASE_URL", "你的URL"),
      env("ANTHROPIC_AUTH_TOKEN", "你的API_KEY"),
      'claude --model "' + id + '"',
    );
    $("afterRun").textContent = "地址末尾不加 /v1。";
  }
  if (t === 2) {
    lines.push(
      env("GOOGLE_GEMINI_BASE_URL", "你的URL"),
      env("GEMINI_API_KEY", "你的API_KEY"),
      'gemini -m "' + id + '"',
    );
    $("afterRun").textContent = "地址末尾不加 /v1beta。登录方式选 Gemini API Key。";
  }
  box.append(snippet(shell + " · " + tool, lines.join("\n")));
}
buttons("familyChoices", labels, (i) => {
  m = i;
  render();
});
function navigate() {
  const hash = location.hash.slice(1) || "quick";
  const [name, os] = hash.split("-");
  const idx = routes.indexOf(name);
  const isMap = hash === "harness-map" || hash === "choose";
  let page = isMap ? "quick" : idx >= 0 ? "manual" : hash;
  if (!document.querySelector("article#" + (CSS.escape(page) || "quick"))) page = "quick";
  if (idx >= 0) {
    t = idx;
    if (t < 3) m = t;
    else if (!location.hash.includes("-") && !window.fromMap) m = 3;
    if (["win", "mac", "linux"].includes(os)) system = os;
  }
  window.fromMap = false;
  render();
  for (const a of document.querySelectorAll("article")) a.hidden = a.id !== page;
  for (const link of document.querySelectorAll("nav a")) {
    const active =
      link.hash === (isMap ? "#harness-map" : "#" + hash) || (name === "pi" && link.hash === "#pi");
    link.toggleAttribute("aria-current", active);
    if (active) {
      for (let el = link.parentElement; el && el !== $("sidebar"); el = el.parentElement) {
        if (el.tagName === "DETAILS") el.open = true;
      }
      const rail = $("sidebar");
      if (
        innerWidth > 760 &&
        (link.offsetTop + link.offsetHeight > rail.scrollTop + rail.clientHeight ||
          link.offsetTop < rail.scrollTop)
      )
        rail.scrollTop = Math.max(0, link.offsetTop - rail.clientHeight / 2);
    }
  }
  const toc = $("toc");
  toc.replaceChildren();
  const active = $(page);
  for (const node of active.querySelectorAll("h2,h3:not(.prep h3),summary")) {
    const a = document.createElement("a");
    a.textContent = node.textContent;
    a.href = "#" + hash;
    a.onclick = (e) => {
      e.preventDefault();
      if (node.parentElement.tagName === "DETAILS") node.parentElement.open = true;
      node.scrollIntoView();
    };
    toc.append(a);
  }
  document.querySelector("aside").hidden = !toc.childElementCount;
  $("sidebar").classList.remove("open");
  if (isMap) $("harness-map").scrollIntoView();
  else window.scrollTo(0, 0);
  document.dispatchEvent(new Event("guidechange"));
}
$("sidebar").addEventListener("click", (e) => {
  if (e.target.closest("a")) $("sidebar").classList.remove("open");
});
$("menu").onclick = () => $("sidebar").classList.toggle("open");
$("goTool").onclick = () => (window.fromMap = true);
window.addEventListener("hashchange", navigate);
navigate();
const viewer = $("viewer"),
  big = viewer.querySelector("img");
for (const btn of document.querySelectorAll(".zoom"))
  btn.onclick = (event) => {
    event.preventDefault();
    const im = btn.querySelector("img");
    big.src = im.src;
    big.alt = im.alt;
    viewer.classList.remove("expanded");
    viewer.showModal();
    viewer.scrollTo(0, 0);
  };
big.onclick = () => viewer.classList.toggle("expanded");
$("closeView").onclick = () => viewer.close();
viewer.onclick = (e) => {
  if (e.target === viewer) viewer.close();
};

$("print").onclick = () => window.print();
let collapsed = [];
window.addEventListener("beforeprint", () => {
  collapsed = [...document.querySelectorAll("details:not([open])")];
  collapsed.forEach((el) => (el.open = true));
});
window.addEventListener("afterprint", () => collapsed.forEach((el) => (el.open = false)));
