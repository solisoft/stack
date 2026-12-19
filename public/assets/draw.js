const editor = document.querySelector("#source");
const canvas = document.querySelector(".preview canvas");
const output = document.querySelector("#console");
const status = document.querySelector("#runtime");
const run = document.querySelector("#run");
const presets = document.querySelectorAll("[data-factor]");
const context = canvas.getContext("2d");
let compiled;
let worker;
let timer;
let frame;

async function loadRuntime() {
  const response = await fetch("/wasm/soli.wasm.gz", { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error("Runtime unavailable");
  const stream = response.body.pipeThrough(new DecompressionStream("gzip"));
  return WebAssembly.compile(await new Response(stream).arrayBuffer());
}

function draw(pairs) {
  const count = 1 + pairs.reduce((max, [a, b]) => Math.max(max, a, b), 0);
  const angle = 2 * Math.PI / count;
  function pin(i) {
    return [500 + 465 * Math.sin(i * angle), 500 - 465 * Math.cos(i * angle)];
  }
  context.clearRect(0, 0, 1000, 1000);
  context.globalCompositeOperation = "lighter";
  context.fillStyle = "#ffb56f";
  for (let i = 0; i < Math.min(count, 1500); i++) {
    context.fillRect(...pin(i), 3, 3);
  }
  context.lineWidth = 1.7;
  const start = performance.now();
  const instant = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let index = 0;
  function reveal(now) {
    const progress = instant ? 1 : Math.min(1, (now - start) / 1100);
    while (index < pairs.length * progress) {
      const [a, b] = pairs[index++];
      const hue = 21 + 24 * Math.cos(a * angle * 3);
      context.strokeStyle = `hsla(${hue}, 100%, 54%, .56)`;
      context.beginPath();
      context.moveTo(...pin(a));
      context.lineTo(...pin(b));
      context.stroke();
    }
    if (index < pairs.length) frame = requestAnimationFrame(reveal);
  }
  frame = requestAnimationFrame(reveal);
}

function showText(text) {
  cancelAnimationFrame(frame);
  context.clearRect(0, 0, 1000, 1000);
  output.hidden = false;
  output.textContent = text;
}

function finish(message) {
  clearTimeout(timer);
  worker?.terminate();
  worker = null;
  run.textContent = "▶ Run Soli";
  status.textContent = message;
}

function render(result) {
  if (!result.ok) {
    showText(result.error || "Check your code and try again.");
    finish("Soli error");
    return;
  }
  const lines = result.stdout.trim().split("\n");
  const pairs = lines.map(line => {
    try { return JSON.parse(line); } catch { return null; }
  });
  const drawable = !result.stdout_truncated && pairs.length <= 5000 && pairs.every(pair =>
    Array.isArray(pair) && pair.length === 2 &&
    pair.every(n => Number.isSafeInteger(n) && n >= 0 && n < 1000000));
  if (drawable) {
    output.hidden = true;
    draw(pairs);
  } else {
    showText((result.stdout || "No output. Try print(42).") + (result.stdout_truncated ? "\n… Output truncated" : ""));
  }
  finish(`Soli ${result.version} · Wasm · ${result.elapsed_ms.toFixed(1)} ms`);
}

async function execute() {
  if (worker) finish("Stopped");
  const source = editor.value;
  output.hidden = true;
  cancelAnimationFrame(frame);
  status.textContent = compiled ? "Running…" : "Loading Soli Wasm · 3.3 MB…";
  try {
    const current = new Worker("/js/playground-worker.js", { type: "module" });
    worker = current;
    run.textContent = "■ Stop";
    current.onerror = () => finish("Worker failed. Try again.");
    current.onmessage = ({ data }) => {
      if (worker !== current) return;
      if (data.type === "ready") {
        current.postMessage({ cmd: "run", source });
      } else if (data.type === "run_result") {
        render(data.result);
      } else {
        showText(data.error);
        finish("Execution failed");
      }
    };
    compiled ??= loadRuntime().catch(error => {
      compiled = null;
      throw error;
    });
    const module = await compiled;
    if (current !== worker) return;
    timer = setTimeout(() => finish("Stopped after 3 seconds"), 3000);
    current.postMessage({ cmd: "init", module });
  } catch {
    finish("Could not load Wasm. Retry or open the playground.");
  }
}

function syncPresets() {
  for (const button of presets) {
    button.setAttribute("aria-pressed", editor.value === sample(button.dataset.factor));
  }
}
function sample(factor) {
  return editor.defaultValue.replace("factor = 7", "factor = " + factor);
}
editor.addEventListener("input", syncPresets);
editor.addEventListener("keydown", event => {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") execute();
});
run.addEventListener("click", () => worker ? finish("Stopped") : execute());
for (const button of [...presets, document.querySelector("#restore")]) {
  button.addEventListener("click", () => {
    editor.value = sample(button.dataset.factor || 7);
    syncPresets();
    execute();
  });
}
syncPresets();
const observer = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  observer.disconnect();
  if (!compiled && editor.value === editor.defaultValue) execute();
});
observer.observe(document.querySelector(".studio"));
