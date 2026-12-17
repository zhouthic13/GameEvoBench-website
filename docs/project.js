const histories = [
  {
    key: "card", id: "0283", level: "System-level", title: "Card combat & equipment",
    stages: [
      ["Add", "Pay for equipment", "Connect equipment payments to card production. Keep the mana display in sync and pause the game when requested.", "A hand of two cards and the equipment slots are visible in the forest game."],
      ["Add", "Enter combat", "Make the cards apply their effects in a snake encounter. Once combat ends, advance to the next encounter.", "A hand of cards faces a snake in a forest battle."],
      ["Add", "Recycle a card", "Let Q discard a card, restore one mana, and free a slot in the player's hand.", "A snake encounter with the current hand and mana bar visible."],
      ["Add", "Collect and equip loot", "Let the player pick up a drop and replace equipped gear. The Q shortcut must still recycle a card.", "The equipment slots, mana bar, and remaining cards are visible after a gear change."],
      ["Revoke", "Withdraw recycling", "Remove the Q shortcut and its mana refund. Ordinary card play, equipment, production, and combat must still work.", "The final forest encounter shows the equipment bar and the cards still in hand."]
    ]
  },
  {
    key: "sled", id: "0244", level: "Feature-level", title: "Sled dog on the snow slope",
    stages: [
      ["Add", "Steer down the slope", "Steer the dog around the trees, accelerate with W, and brake with S. The camera follows the dog through each turn.", "A purple dog banks across a blue snow slope on skis, with evergreens and pink mountains ahead."],
      ["Add", "Right a tipped dog", "Let the player press R to get back upright. If the dog stays tipped for 0.8 seconds, it also gets up on its own and keeps the herbs it collected.", "The dog is upright on its skis after an automatic recovery, facing down the snowy trail."],
      ["Modify + Add", "Give the dog a reverse gear", "Change S from braking to driving backward. Switching from W to S should ease the dog into reverse. The left stick now controls how hard it steers and accelerates.", "Seen from behind, the dog leaves two trails in the snow during the reverse-drive test."],
      ["Modify", "Change where recovery lands", "Give manual and automatic rescue the same fixed offset in the world. Rolling onto the other side should no longer change which way the dog moves when it gets up.", "After recovery the dog stands upright near a dark boulder, with its shadow on the snow."],
      ["Revoke", "Leave recovery to the player", "Remove the automatic rescue. The dog now stays on its side until the player presses R to stand it up and continue.", "The dog is still lying sideways in the snow, with the skis pointing up after the automatic-rescue delay."]
    ]
  },
  {
    key: "beetle", id: "0170", level: "Feature-level", title: "Beetle delivery quests",
    stages: [
      ["Add", "Pick up the flowers", "Press E to talk to the taller beetle and collect a bouquet. Giorgio carries the flowers until he reaches either delivery point.", "Giorgio holds bright flowers beside the taller beetle, with an E prompt above them."],
      ["Add", "Hand off the next parcel", "Add a mushroom delivery. As soon as Giorgio drops off the flowers, the mushrooms appear in his hands for the next trip.", "Giorgio carries red mushrooms beside a red-capped mushroom house after handing over the flowers."],
      ["Modify", "Match each parcel to its destination", "Give the flowers and mushrooms their own delivery points. Giorgio keeps the parcel at the wrong stop and hands it over at the right one.", "Giorgio is airborne and empty-handed beside the mushroom house after delivering the mushrooms."],
      ["Revoke + Add", "Return for the mushrooms", "Remove the automatic handoff. Giorgio now leaves the flower delivery empty-handed and must speak to the quest giver again to collect the mushrooms.", "Giorgio stands empty-handed beside a mushroom-house doorway just after the flower delivery."],
      ["Add", "Finish the story", "After both parcels reach their destinations, return to the quest giver for one final conversation. The ending plays and Giorgio stops moving.", "The handwritten end screen reads “Thanks for Playing!” above the two beetles."]
    ]
  }
];

const replays = {
  skate: {
    title: "Skateboard Park", goal: "Chain tricks and bank the points.",
    base: "The score still reads zero at 14 seconds.",
    sft: "The skater takes off, chains a kickflip, and banks 300 points."
  },
  snow: {
    title: "Downhill Trick Run", goal: "Land a trick on the slope.",
    base: "The run covers 296 metres with zero points at the selected final moment.",
    sft: "A midair grab leads to a backflip worth 500 points and a ×2 landing bonus."
  }
};

const byId = (id) => document.getElementById(id);
const pad = (number) => String(number).padStart(2, "0");
let selectedHistory = histories[0];

function markSelection(selector, key, value) {
  document.querySelectorAll(selector).forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset[key] === value));
  });
}

for (const button of document.querySelectorAll("[data-example]")) {
  button.addEventListener("click", () => {
    const selected = button.dataset.example;
    markSelection("[data-example]", "example", selected);
    byId("maze-example").hidden = selected !== "maze";
    byId("cards-example").hidden = selected !== "cards";
  });
}

function showStage(index) {
  const [op, title, body, description] = selectedHistory.stages[index];
  const image = byId("task-img");
  image.src = `assets/games/${selectedHistory.key}-${index + 1}.webp`;
  image.alt = description;
  byId("op").dataset.op = op.split(" + ")[0].toLowerCase();
  byId("op").textContent = op;
  byId("turn").textContent = `Stage ${index + 1} of ${selectedHistory.stages.length}`;
  byId("stage-title").textContent = title;
  byId("stage-body").textContent = body;
  byId("stage-list").querySelectorAll("button").forEach((button, i) => {
    if (i === index) button.setAttribute("aria-current", "step");
    else button.removeAttribute("aria-current");
  });
}

function showHistory(history) {
  selectedHistory = history;
  markSelection("[data-case]", "case", history.key);
  byId("task-meta").textContent = `Task ${history.id} · ${history.level}`;
  byId("task-title").textContent = history.title;
  const stages = history.stages.map(([, title], i) => {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.stage = String(i);
    const number = document.createElement("span");
    number.textContent = pad(i + 1);
    button.append(number, title);
    item.append(button);
    return item;
  });
  byId("stage-list").replaceChildren(...stages);
  showStage(0);
}

function showMetrics(view) {
  markSelection("[data-metrics]", "metrics", view);
  const table = byId("main-table");
  table.dataset.view = view;
  const excludedGroup = { all: "", artifact: ":not(.checks)", requirements: ":not(.project)" };
  const count = table.querySelectorAll(`thead th[scope='col']${excludedGroup[view]}`).length;
  table.querySelectorAll("th[scope='rowgroup']").forEach((heading) => {
    heading.colSpan = count;
  });
  byId("requirements-note").hidden = view === "artifact";
}

function showReplay(key) {
  const replay = replays[key];
  markSelection("[data-replay]", "replay", key);
  byId("replay-goal").textContent = `${replay.title} · ${replay.goal}`;
  for (const variant of ["base", "sft"]) {
    const video = byId(variant + "-video");
    video.pause();
    const path = `assets/replays/${key}-${variant}`;
    video.poster = path + ".webp";
    video.src = path + ".mp4";
    video.setAttribute("aria-label", `${replay.title} replay (${variant === "base" ? "Base" : "Ours"})`);
    video.load();
    byId(variant + "-caption").textContent = replay[variant];
  }
}

function showLinkedHistory() {
  const taskId = /^#task-(\d{4})$/.exec(window.location.hash)?.[1];
  if (!taskId) return;
  const linked = histories.find((item) => item.id === taskId);
  if (!linked) {
    showHistory(histories[0]);
    window.location.replace("#tasks");
    return;
  }
  if (linked !== selectedHistory) showHistory(linked);
}

for (const button of document.querySelectorAll("[data-case]")) {
  button.addEventListener("click", () => {
    showHistory(histories.find((item) => item.key === button.dataset.case));
    window.history.replaceState(null, "", "#" + button.id);
  });
}
window.addEventListener("hashchange", showLinkedHistory);
byId("stage-list").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-stage]");
  if (button) showStage(Number(button.dataset.stage));
});
for (const button of document.querySelectorAll("[data-metrics]")) {
  button.addEventListener("click", () => showMetrics(button.dataset.metrics));
}
for (const button of document.querySelectorAll("[data-replay]")) {
  button.addEventListener("click", () => {
    if (button.getAttribute("aria-pressed") !== "true") showReplay(button.dataset.replay);
  });
}
byId("copy-cite").addEventListener("click", async () => {
  const citation = byId("bibtex");
  try {
    await navigator.clipboard.writeText(citation.textContent.trim() + "\n");
    byId("copy-cite").textContent = "Copied";
    byId("copy-status").textContent = "Citation copied.";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(citation);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    byId("copy-cite").textContent = "Text selected";
    byId("copy-status").textContent = "Citation selected. Use the copy command or download the BibTeX file.";
  }
});

showMetrics(window.matchMedia("(max-width: 650px)").matches ? "artifact" : "all");
showLinkedHistory();
document.documentElement.classList.add("enhanced");
