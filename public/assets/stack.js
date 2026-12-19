"use strict";

const scenarios = document.querySelector(".scenarios");
const buttons = [...scenarios.querySelectorAll("button")];
const nodes = [...document.querySelectorAll("[data-node]")];
const mode = document.querySelector("#trace-mode");
const title = document.querySelector("#trace-title");
const steps = document.querySelector("#trace-steps");
const link = document.querySelector("#trace-link");

const readTrace = {
  label: mode.textContent,
  title: title.textContent,
  nodes: ["proxy", "soli", "kv", "db"],
  steps: [...steps.children].map((step) => step.textContent),
  url: link.href,
  linkText: link.textContent,
};

const traces = {
  read: readTrace,
  order: {
    label: "PLACE AN ORDER",
    title: "POST /orders",
    nodes: ["proxy", "soli", "db", "es"],
    steps: [
      "Soli validates the order received through Soli Proxy.",
      "A SoliDB transaction saves the order and an outbox record together.",
      "A worker publishes the event to SoliES. Other services can consume it at their own pace.",
    ],
    url: "https://es.solisoft.net/docs",
    linkText: "Explore SoliES ↗",
  },
  deploy: {
    label: "DEPLOY AN APP",
    title: "Ship a new release",
    nodes: ["one", "soli", "proxy"],
    steps: [
      "Declare the app as a workload. Soli One picks a machine that meets its requirements.",
      "Soli One runs the Soli app as a service on that machine.",
      "Configure Soli Proxy with the app upstream to serve it over HTTPS.",
    ],
    url: "https://one.solisoft.net/tutorial",
    linkText: "Explore Soli One ↗",
  },
};

function selectTrace(name) {
  const trace = traces[name];
  for (const button of buttons) {
    button.setAttribute("aria-pressed", String(button.dataset.trace === name));
  }
  for (const node of nodes) {
    node.classList.toggle("is-in-flow", trace.nodes.includes(node.dataset.node));
  }
  mode.textContent = trace.label;
  title.textContent = trace.title;
  steps.replaceChildren(...trace.steps.map((text) => {
    const item = document.createElement("li");
    item.textContent = text;
    return item;
  }));
  link.href = trace.url;
  link.textContent = trace.linkText;
}

for (const button of buttons) {
  button.addEventListener("click", () => selectTrace(button.dataset.trace));
}
selectTrace("read");
scenarios.hidden = false;

const advance = document.querySelector("#advance");
const dedupe = document.querySelector("#dedupe");
const historyList = document.querySelector("#history");

function renderOrder(step) {
  const protectedOrder = dedupe.checked;
  const states = [
    ["Ready for checkout", "Save the order and its pending event in the same transaction. If the transaction rolls back, neither record survives.", "Place order →", "Waiting for POST /orders"],
    ["Order saved", "The outbox holds event evt-1042. Send it, then simulate a worker crash before the worker records success.", "Send & crash →", "COMMIT  order + outbox"],
    ["The worker is down", "The warehouse has created a shipment. The outbox still lists the event as pending, so the restarted worker will send it again.", "Restart worker →", "PUBLISH  evt-1042 · dispatch created"],
    protectedOrder
      ? ["One shipment", "The warehouse recognizes evt-1042. Switch off duplicate detection above to compare the same replay without that check.", "Run again ↻", "RETRY  evt-1042 · duplicate ignored"]
      : ["Two shipments", "Both events triggered a dispatch for the same order. Enable duplicate detection above to compare the outcome.", "Run again ↻", "RETRY  evt-1042 · dispatch created"],
  ];
  const [heading, explanation, action] = states[step];
  document.querySelector("#orders").textContent = Number(step > 0);
  document.querySelector("#events").textContent = Math.max(0, step - 1);
  document.querySelector("#shipments").textContent = step === 3 && !protectedOrder ? 2 : Number(step >= 2);
  document.querySelector("#stage").textContent = heading;
  document.querySelector("#explanation").textContent = explanation;
  advance.textContent = action;
  historyList.replaceChildren(...states.slice(step ? 1 : 0, step + 1).map((state) => {
    const row = document.createElement("li");
    row.textContent = state[3];
    return row;
  }));
}

let orderStep = 0;
advance.addEventListener("click", () => {
  orderStep = (orderStep + 1) % 4;
  renderOrder(orderStep);
});
dedupe.addEventListener("change", () => renderOrder(orderStep));
document.querySelector("#reset").addEventListener("click", () => {
  orderStep = 0;
  dedupe.checked = true;
  renderOrder(orderStep);
});

// Soli 2.34.0 benchmark tables: DB + HTML (µs per request) and memory under load (MB).
const baselines = {
  rails: ["Rails", 616, 1157],
  express: ["Express", 214, 1599],
  django: ["Django", 1390, 704],
  phoenix: ["Phoenix", 208, 170],
  fastapi: ["FastAPI", 791, 1044],
  kemal: ["Kemal", 59, 247],
};

function compareMetric(id, name, value, unit) {
  const panel = document.getElementById(id);
  const [soli, other] = panel.querySelectorAll("meter");
  soli.max = other.max = other.value = value;
  panel.querySelector("h2 span").textContent = Math.round(100 * (1 - soli.value / value)) + "%";
  panel.querySelector(".bar:last-child b").textContent = name;
  panel.querySelector(".bar:last-child span").textContent = value.toLocaleString("en-US") + unit;
}

const baseline = document.getElementById("baseline");
baseline.disabled = false;
function updateComparison() {
  const [name, cpu, memory] = baselines[baseline.value];
  compareMetric("cpu", name, cpu, " µs/req");
  compareMetric("ram", name, memory, " MB");
}
baseline.addEventListener("change", updateComparison);
updateComparison();

const menu = document.querySelector(".menu");
menu.addEventListener("click", () => {
  menu.setAttribute("aria-expanded", menu.getAttribute("aria-expanded") !== "true");
});
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) menu.setAttribute("aria-expanded", "false");
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    menu.setAttribute("aria-expanded", "false");
    menu.focus();
  }
});
