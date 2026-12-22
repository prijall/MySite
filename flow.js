/* Animated system diagrams on the project pages.
   Each project has one or more scenes. A scene is a small map of nodes and edges plus a list of steps;
   a step sends labelled packets along edges (`go`) and changes what nodes show (`set`).
   Facts and numbers come from each project's source code. */
(() => {
  const root = document.querySelector(".flow[data-flow]");
  if (!root) return;

  /* ------------------------------------------------------------------ Small drawings inside nodes */
  // data-w="a b": the element shows only while its node is in state a or b.
  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const swap = (...items) =>
    `<div class="v v-swap">${items.map(([w, html]) => `<span data-w="${w}">${html}</span>`).join("")}</div>`;
  const bars = (w, n = 14) =>
    `<div class="v v-bars">${rep(n, (i) => `<i data-w="${w}" style="--h:${20 + ((i * 37 + 11) % 78)}%;--i:${i}"></i>`)}</div>`;
  const rows = (...items) => rowsIn("v-rows", items);
  const rowsIn = (cls, items) =>
    `<div class="v ${cls}">${items.map(([w, a, b]) => `<p data-w="${w}"><span>${a}</span><span>${b}</span></p>`).join("")}</div>`;

  // A map of stored vectors. `near` are the ones matched, `add` the ones saved during the scene.
  const DOTS = [[14, 18], [26, 44], [38, 14], [44, 34], [12, 58], [58, 52], [66, 16], [52, 66], [88, 60], [104, 48], [118, 62], [128, 40], [30, 66], [146, 58], [150, 22]];
  const vectors = ({ near = "", add = "", ask = "", label = "" }) => `<div class="v"><svg class="v-dots" viewBox="0 0 160 76">
      ${DOTS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6"/>`).join("")}
      ${[[96, 22], [110, 30]].map(([x, y]) => `<circle class="near" data-w="${near || add}" cx="${x}" cy="${y}" r="4"/>`).join("")}
      <g data-w="${ask}"><circle class="ring" cx="103" cy="25" r="17"/><circle class="ask" cx="103" cy="25" r="3.4"/></g>
      ${label ? `<text data-w="${near}" x="103" y="56">${label}</text>` : ""}</svg></div>`;

  // Four attention heads over the last 8 characters. Each row is one character looking back.
  const TEXT = [..."not to b"];
  const IDS = [52, 53, 58, 1, 58, 53, 1, 40]; // the notebook's ids: 65 characters in sorted order
  const HEADS = [
    (r, c) => (c === r - 1 ? 4 : c === r ? 1 : 0.35),
    (r, c) => (TEXT[r] === TEXT[c] ? 3.4 : 0.35),
    (r, c) => (TEXT[c] === " " ? 3.4 : 0.5),
    (r, c) => 0.6 + c * 0.3,
  ];
  const attention = `<div class="v v-heads">${HEADS.map((f, h) => {
    const cells = rep(64, (i) => {
      const r = Math.floor(i / 8), c = i % 8;
      if (c > r) return `<i class="future"></i>`;
      const sum = TEXT.slice(0, r + 1).reduce((s, _, k) => s + f(r, k), 0);
      return `<i class="${r === 7 ? "last" : ""}" style="--a:${(0.1 + 0.9 * Math.min(1, f(r, c) / sum / 0.6)).toFixed(2)};--i:${r + c}"></i>`;
    });
    return `<div><div class="v-grid">${cells}</div><small>Head ${h + 1}</small></div>`;
  }).join("")}</div>`;
  const tiles = `<div class="v v-tiles">${TEXT.map((ch, i) => `<span><b>${ch === " " ? "␣" : ch}</b><small data-w="ids run added" style="--i:${i}">${IDS[i]}</small></span>`).join("")}<span class="new"><b data-w="added">e</b><small data-w="added">43</small></span></div>`;
  const probs = `<div class="v v-probs">${[["e", 74], ["u", 10], ["y", 7], ["a", 4]].map(([c, p], i) => `<p class="${i ? "" : "top"}"><b>${c}</b><i data-w="on pick" style="--w:${p}%;--i:${i}"></i></p>`).join("")}</div>`;

  // YOLO: a 448 x 448 photo drawn at 280 units, so each of the 7 x 7 cells is 40 units.
  const box = (x, y, w, h, cls, when, label = "") =>
    `<g class="bx ${cls}" data-w="${when}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>${label ? `<rect class="tag-bg" x="${x}" y="${y - 19}" width="${label.length * 7.2 + 10}" height="18" rx="3"/><text x="${x + 5}" y="${y - 6}">${label}</text>` : ""}</g>`;
  const photo = (over) => `<div class="v"><svg class="v-photo" viewBox="0 0 280 280">
      <defs><clipPath id="ph"><rect width="280" height="280" rx="10"/></clipPath></defs><g clip-path="url(#ph)">
      <rect width="280" height="280" fill="#cfe3f8"/><circle cx="226" cy="48" r="20" fill="#fff3c9"/>
      <path d="M0 150 Q70 96 150 138 T280 118 V280 H0Z" fill="#b7d6b0"/><path d="M0 214 Q120 188 280 212 V280 H0Z" fill="#93bf8c"/>
      <g fill="#8a5a3b"><rect x="46" y="182" width="58" height="24" rx="11"/><rect x="50" y="198" width="8" height="32" rx="4"/><rect x="64" y="200" width="8" height="30" rx="4"/><rect x="84" y="200" width="8" height="30" rx="4"/><rect x="95" y="198" width="8" height="32" rx="4"/><path d="M50 190 Q32 182 33 164" stroke="#8a5a3b" stroke-width="7" stroke-linecap="round" fill="none"/><rect x="94" y="158" width="28" height="25" rx="10"/><rect x="110" y="168" width="18" height="12" rx="6"/><path d="M96 160 q-9 6 -5 20 q8 0 11 -14z" fill="#63402a"/></g><circle cx="112" cy="167" r="2" fill="#1f1f1f"/>
      <g fill="none" stroke="#2f3b52" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="168" cy="206" r="25"/><circle cx="236" cy="206" r="25"/><path d="M168 206 L186 166 H222 L200 206 H168 M186 166 L200 206 M236 206 L218 152 H230 M178 158 H194"/></g>
      <g class="grid" data-w="grid all conf final loss fit">${rep(6, (i) => `<path d="M${(i + 1) * 40} 0V280M0 ${(i + 1) * 40}H280"/>`)}</g>${over}</g></svg></div>`;
  const JUNK = [[8, 14, 70, 60], [92, 20, 50, 88], [190, 14, 78, 66], [150, 70, 90, 44], [12, 96, 58, 52], [70, 110, 104, 40], [222, 92, 50, 70], [120, 226, 84, 44], [4, 226, 76, 48], [214, 224, 60, 50], [104, 60, 44, 64], [30, 60, 90, 36]];
  const NEAR = [[20, 146, 104, 96], [36, 158, 104, 74], [132, 138, 122, 100], [148, 150, 124, 80]];
  const detectOver = JUNK.map((b) => box(...b, "junk", "all")).join("") + NEAR.map((b) => box(...b, "near", "all conf")).join("") +
    box(28, 150, 104, 84, "win", "final", "dog 0.91") + box(138, 144, 126, 92, "win win--b", "final", "bicycle 0.87");
  const trainOver = `<rect class="cell" data-w="cell pick loss fit" x="80" y="160" width="40" height="40"/>` +
    box(30, 150, 108, 84, "truth", "truth cell pick loss fit") +
    `<circle class="mid" data-w="cell pick loss fit" cx="84" cy="192" r="4"/>` +
    box(56, 126, 76, 118, "guess guess--b", "cell") + box(44, 132, 108, 92, "guess guess--a", "cell pick loss fit");
  const shrink = `<div class="v v-shrink">${[448, 112, 56, 28, 14, 7].map((n, i) => `<span style="--s:${[46, 36, 28, 21, 15, 10][i]}px;--i:${i}"><i data-w="on"></i><small>${n}</small></span>`).join("")}</div>`;
  const cellVec = `<div class="v v-cell"><div>${rep(30, (i) => `<i class="${i < 20 ? "c" : i < 25 ? "b1" : "b2"}" data-w="on" style="--i:${i}"></i>`)}</div><p><span class="c">20 classes</span><span class="b1">box 1</span><span class="b2">box 2</span></p></div>`;
  const losses = `<div class="v v-loss">${[["Position × 5", 82, 6], ["Size × 5", 60, 5], ["Object confidence", 44, 6], ["Empty cells × 0.5", 26, 3], ["Class", 36, 4]].map(([n, a, b], i) => `<p><span>${n}</span><i data-w="${["pos all fit", "size all fit", "all fit", "all fit", "all fit"][i]}" style="--w:${a}%;--w2:${b}%;--i:${i}"></i></p>`).join("")}</div>`;
  const graph = (w, d) => `<div class="v"><svg class="v-chart" viewBox="0 0 160 66"><path class="past" pathLength="1" data-w="${w}" d="${d}"/></svg></div>`;

  /* ------------------------------------------------------------------ The projects
     d / m: grid place on wide and narrow screens as [column, row, column span, row span].
     Edges: "side.position>side", e.g. "r.3>l" leaves the right side 30% down and enters on the left. */
  /* Sequence diagrams: `lanes` are the participants, and each step's `go` lists its messages in order.
     A message that starts with "<" is a reply (dashed); one from a lane to itself is work done there.
     `group` opens a box around the messages up to the next step with a different group. */
  const stockLanes = { you: "You", ui: "Streamlit", api: "FastAPI", redis: "Redis", lstm: "LSTM", agent: "Agents", qdrant: "Qdrant" };

  const FLOWS = {
    stock: {
      scenes: [
        {
          name: "Analyse a stock", lanes: stockLanes, fast: true, // plays straight through, then rests on the finished diagram
          steps: [
            { t: "You ask about a stock", x: "Type a ticker such as AAPL. The app passes it to the FastAPI backend.", go: [["you", "ui", "Analyse AAPL"], ["ui", "api", "POST /analyze"]] },
            { t: "Is there a saved forecast?", x: "Redis remembers recent forecasts. This is the first request for AAPL, so it has none.", group: "No saved forecast", go: [["api", "redis", "AAPL forecast?"], ["redis", "api", "<not found"]] },
            { t: "Predict the next 5 days", x: "The LSTM network reads the last 60 trading days and returns a forecast.", group: "No saved forecast", go: [["api", "lstm", "Predict AAPL"], ["lstm", "api", "<5-day forecast"]] },
            { t: "Keep the forecast", x: "Redis stores it for 24 hours, so the same work isn’t done twice.", group: "No saved forecast", go: [["api", "redis", "Save forecast"]] },
            { t: "Has this report been written before?", x: "Qdrant looks for a recent report that means the same thing. A match has to score above 0.95.", group: "No matching report", go: [["api", "qdrant", "Similar report?"], ["qdrant", "api", "<no match"]] },
            { t: "Four AI agents take over", x: "They work one after another. The first reads the forecast, and the second sums up the latest news.", group: "No matching report", go: [["api", "agent", "Run the analysis"], ["agent", "agent", "Performance analyst"], ["agent", "agent", "Market expert"]] },
            { t: "Write it, then check it", x: "The third agent writes the report. The critic compares it with the numbers and fixes mistakes.", group: "No matching report", go: [["agent", "agent", "Report generator"], ["agent", "agent", "Critic"], ["agent", "api", "<final report"]] },
            { t: "Remember the report", x: "It is stored in Qdrant, so the next similar question gets a quick answer.", group: "No matching report", go: [["api", "qdrant", "Store report"]] },
            { t: "You see the result", x: "Ask again today and the saved forecast and report come straight back, with no model or agents needed.", go: [["api", "ui", "<complete analysis"], ["ui", "you", "<results"]] },
          ],
        },
      ],
    },

    docquery: {
      frame: "Your computer. Your documents never leave it.",
      scenes: (() => {
        const nodes = {
          ui: { n: "Streamlit app", s: "Upload and chat", d: [1, 1], m: [1, 1], v: `<div class="v v-chat"><p class="file" data-w="file">contract.pdf</p><p class="me" data-w="q a">And how much notice?</p><p data-w="a">30 days, in writing.</p></div>` },
          api: { n: "FastAPI", s: "Connects every part", d: [2, 1], m: [2, 1], v: swap(["file", "/upload-doc"], ["chat", "/chat"], ["ok", "Indexed ✓"]) },
          split: { n: "Text splitter", s: "2,000 characters a piece", d: [3, 1], m: [2, 2], v: `<div class="v v-chunks">${rep(4, (i) => `<i data-w="on" style="--i:${i}"></i>`)}</div>` },
          embed: { n: "Embeddings", s: "Meaning as numbers", d: [4, 1], m: [2, 3], v: bars("on", 16) },
          sql: { n: "SQLite", s: "Files and chat history", d: [1, 2], m: [1, 2], v: rows(["file hist save", "contract.pdf", "id 1"], ["hist save", "Can I end it early?", "earlier"], ["save", "And how much notice?", "new"]) },
          llm: { n: "Llama 3", s: "Runs locally in Ollama", d: [2, 2, 2, 1], m: [1, 4], v: swap(["rewrite", "“How much notice is needed to end the contract early?”"], ["read", "Reading the 2 passages…"], ["answer", "“30 days, in writing.”"]) },
          chroma: { n: "ChromaDB", s: "Searches by meaning", d: [4, 2], m: [2, 4], v: vectors({ near: "save hit", ask: "hit", label: "2 closest passages" }) },
        };
        const edges = { "ui-api": ["r>l", "r>l"], "api-sql": ["b.2>t", "b.2>t.8"], "api-split": ["r>l", "b>t"], "split-embed": ["r>l", "b>t"], "embed-chroma": ["b>t", "b>t"], "api-llm": ["b.7>t.2", "l.75>r.25"], "llm-embed": ["r.25>l.8", "t>l"], "chroma-llm": ["l>r", "l>r"] };
        return [
          {
            name: "Add a document", cols: 4, nodes, edges, skip: ["llm"],
            steps: [
              { t: "You upload a file", x: "A PDF, Word or HTML document goes from the app to the FastAPI backend.", go: [["ui", "api", "contract.pdf"]], set: { ui: "file", api: "file" } },
              { t: "The file is listed", x: "SQLite records its name and gives it an id, so it can be deleted cleanly later.", go: [["api", "sql", "file name"]], set: { sql: "file" } },
              { t: "It is cut into pieces", x: "Pieces are about 2,000 characters. Each overlaps the next by 200, so no sentence gets lost at a cut.", go: [["api", "split", "text"]], set: { split: "on" } },
              { t: "Each piece becomes numbers", x: "An embedding model turns the text into a list of numbers that captures its meaning.", go: [["split", "embed", "pieces"]], set: { embed: "on" } },
              { t: "Stored, ready to search", x: "ChromaDB keeps the numbers. Pieces with similar meaning sit close together.", go: [["embed", "chroma", "vectors"]], set: { chroma: "save", api: "ok" } },
            ],
          },
          {
            name: "Ask a question", cols: 4, nodes, edges, skip: ["split"],
            steps: [
              { t: "You ask a follow-up", x: "“And how much notice?” On its own, that question is too vague to search with.", go: [["ui", "api", "question"]], set: { ui: "q", api: "chat", chroma: "save", sql: "file" } },
              { t: "Look up the conversation", x: "SQLite returns what was said earlier in this chat.", go: [["api", "sql", "chat id"], ["sql", "api", "history"]], set: { sql: "hist" } },
              { t: "Make the question complete", x: "Llama 3 uses that history to rewrite it as a question that stands alone.", go: [["api", "llm", "history + question"]], set: { llm: "rewrite" } },
              { t: "Turn it into numbers", x: "The full question goes through the same embedding model as the documents did.", go: [["llm", "embed", "full question"]], set: { embed: "on" } },
              { t: "Find the closest passages", x: "ChromaDB returns the two pieces whose meaning is nearest to the question.", go: [["embed", "chroma", "vector"]], set: { chroma: "hit" } },
              { t: "Answer from those passages", x: "Llama 3 reads the two passages and writes the answer from them.", go: [["chroma", "llm", "2 passages"]], set: { llm: "answer" } },
              { t: "Reply and remember", x: "The answer reaches your screen, and SQLite saves it for the next follow-up.", go: [["llm", "api", "answer"], ["api", "ui", "answer"], ["api", "sql", "save"]], set: { ui: "a", sql: "save" } },
            ],
          },
        ];
      })(),
    },

    gpt: {
      scenes: [
        {
          name: "Write the next letter", cols: 4,
          nodes: {
            text: { n: "The text so far", s: "It reads one character at a time, up to 32", d: [1, 1, 4, 1], m: [1, 1, 2, 1], v: tiles },
            embed: { n: "Embedding", s: "64 numbers each", d: [1, 2], m: [1, 2, 2, 1], v: bars("on", 16) },
            attn: { n: "Masked self-attention", s: "Each row is a character looking back at earlier ones", d: [2, 2, 2, 1], m: [1, 3, 2, 1], v: attention },
            ff: { n: "Feed-forward", s: "64 → 256 → 64", d: [4, 2], m: [1, 4], v: `<div class="v v-net">${[4, 7, 4].map((n, c) => `<div>${rep(n, (i) => `<i data-w="on" style="--i:${c * 3 + i * 0.4}"></i>`)}</div>`).join("")}</div>` },
            rep: { n: "Four blocks", s: "Same steps, new weights", d: [4, 3], m: [2, 4], v: `<div class="v v-blocks">${rep(4, (i) => `<i data-w="on" style="--i:${i}">${i + 1}</i>`)}</div>` },
            out: { n: "Next character", s: "A probability for all 65 characters", d: [2, 3, 2, 1], m: [1, 5, 2, 1], v: probs },
          },
          edges: { "text-embed": ["b.12>t", "b>t"], "embed-attn": ["r>l", "b>t"], "attn-ff": ["r>l", "b.25>t"], "ff-rep": ["b>t", "r>l"], "rep-attn": ["l.25>b.8", "t>b.75"], "rep-out": ["l.7>r.7", "b>t.75"], "out-text": ["l>l", "l>l"] },
          steps: [
            { t: "Letters become numbers", x: "The model knows 65 characters. Each has its own number: “n” is 52 and a space is 1.", set: { text: "ids" }, on: ["text"] },
            { t: "Each number gets a meaning", x: "Every character becomes 64 learned values, plus 64 more that say where it sits in the text.", go: [["text", "embed", "8 characters"]], set: { embed: "on" } },
            { t: "No peeking ahead", x: "A mask hides everything to the right, so a character can only use what came before it.", go: [["embed", "attn", "8 × 64"]], set: { attn: "mask" } },
            { t: "Characters look back", x: "The last row asks which earlier characters matter now. Four heads look for four different patterns.", set: { attn: "look" }, on: ["attn"] },
            { t: "Think it over", x: "A small network works on each character separately, using what attention found.", go: [["attn", "ff", "context"]], set: { ff: "on" } },
            { t: "Do it four times", x: "Attention and feed-forward repeat in four blocks, and each block refines the last one’s result.", go: [["ff", "rep", ""], ["rep", "attn", "repeat"]], set: { rep: "on" } },
            { t: "Score every character", x: "The result becomes a probability for each of the 65 characters. Here, “e” is far ahead.", go: [["rep", "out", "result"]], set: { out: "on" } },
            { t: "Pick one, then start again", x: "One character is drawn at random, weighted by those odds, and joins the text. Then the loop repeats.", go: [["out", "text", "e"]], set: { out: "pick", text: "added" } },
          ],
        },
        {
          name: "Learn from Shakespeare", cols: 4,
          nodes: {
            data: { n: "Shakespeare", s: "90% to learn, 10% to test", d: [1, 1], m: [1, 1], v: `<div class="v v-split"><i data-w="on" style="--w:90%"></i><i data-w="on" style="--w:10%"></i></div>` },
            batch: { n: "Batch", s: "16 snippets, 32 characters each", d: [2, 1], m: [2, 1], v: `<div class="v v-xy"><p data-w="on"><small>sees</small>To b</p><p data-w="on"><small>guess</small>o be</p></div>` },
            model: { n: "The model", s: "4 blocks, 4 heads", d: [3, 1], m: [2, 2], v: `<div class="v v-blocks">${rep(4, (i) => `<i data-w="on better" style="--i:${i}">${i + 1}</i>`)}</div>` },
            loss: { n: "Loss", s: "How wrong was it?", d: [4, 1], m: [1, 2], v: graph("better", "M4 8 L12 26 L24 36 L40 43 L60 48 L84 51 L110 53 L156 55") + `<span class="tick tick--bad" data-w="high">high</span>` },
            opt: { n: "AdamW", s: "Nudges every weight a little", d: [3, 2, 2, 1], m: [1, 3, 2, 1], v: bars("on", 24) },
          },
          edges: { "data-batch": ["r>l", "r>l"], "batch-model": ["r>l", "b>t"], "model-loss": ["r>l", "l>r"], "loss-opt": ["b>t.76", "b>t.23"], "opt-model": ["t.23>b", "t.77>b"] },
          steps: [
            { t: "Start with Shakespeare’s plays", x: "Most of the text is for learning. A tenth is held back to test the model fairly.", set: { data: "on" }, on: ["data"] },
            { t: "Take 16 random snippets", x: "The answer to each snippet is the same text moved along by one character.", go: [["data", "batch", "snippets"]], set: { batch: "on" } },
            { t: "Guess every next character", x: "At first the model knows nothing, so its guesses are random.", go: [["batch", "model", "16 × 32"]], set: { model: "on" } },
            { t: "Measure the mistake", x: "The loss is one number that says how far the guesses were from the real text.", go: [["model", "loss", "guesses"]], set: { loss: "high" } },
            { t: "Adjust the weights", x: "The error is traced back through the network, and AdamW nudges each weight to do better.", go: [["loss", "opt", "error"], ["opt", "model", "update"]], set: { opt: "on", model: "better" } },
            { t: "Repeat 5,000 times", x: "Every round makes the guesses a little better, and the loss falls.", go: [["model", "loss", "guesses"]], set: { loss: "better" } },
          ],
        },
      ],
    },

    yolo: {
      scenes: [
        {
          name: "Find the objects", cols: 4,
          nodes: {
            img: { n: "The photo", s: "448 × 448 pixels", d: [1, 1, 2, 2], m: [1, 1, 2, 1], v: photo(detectOver) },
            net: { n: "Convolutional network", s: "One look at the whole image", d: [3, 1, 2, 1], m: [1, 2, 2, 1], v: shrink },
            out: { n: "Each cell’s answer", s: "7 × 7 cells, 30 numbers each", d: [3, 2], m: [1, 3], v: cellVec },
            nms: { n: "Clean-up", s: "The paper’s final step", d: [4, 2], m: [2, 3], v: rows(["conf final", "Unsure boxes", "removed"], ["final", "Duplicates", "removed"]) },
          },
          edges: { "img-net": ["r.22>l", "b>t"], "net-out": ["b.23>t", "b.23>t"], "out-img": ["l>r.76", "l>l"], "out-nms": ["r>l", "r>l"], "nms-img": ["b>b", "r>r"] },
          steps: [
            { t: "Lay a grid over the photo", x: "The image is resized to 448 × 448 and split into 7 × 7 cells.", set: { img: "grid" }, on: ["img"] },
            { t: "Look once, at everything", x: "Convolution layers shrink the image from 448 to 7 squares across, swapping detail for meaning.", go: [["img", "net", "pixels"]], set: { net: "on" } },
            { t: "Every cell answers at once", x: "30 numbers per cell: a score for each of 20 classes, plus two boxes with position, size and confidence.", go: [["net", "out", "7 × 7"]], set: { out: "on" } },
            { t: "That makes 98 boxes", x: "Two from each cell, and most of them are wrong. Only a few are drawn here.", go: [["out", "img", "98 boxes"]], set: { img: "all" } },
            { t: "Drop the unsure ones", x: "Boxes with low confidence are thrown away. Only guesses around real objects are left.", go: [["out", "nms", "scores"]], set: { img: "conf", nms: "conf" }, on: ["img"] },
            { t: "Keep the best of each group", x: "When boxes overlap on the same object, only the most confident one stays.", go: [["nms", "img", "best boxes"]], set: { img: "final", nms: "final" } },
          ],
        },
        {
          name: "Learn from mistakes", cols: 4,
          nodes: {
            img: { n: "One training photo", s: "Dashed: the correct box", d: [1, 1, 2, 2], m: [1, 1, 2, 1], v: photo(trainOver) },
            iou: { n: "Overlap (IoU)", s: "Which guess fits best?", d: [3, 1], m: [1, 2], v: rows(["on", "Guess 1", "best fit"], ["on", "Guess 2", "ignored"]) },
            upd: { n: "Update the network", s: "Then try the next photos", d: [4, 1], m: [2, 2], v: bars("on", 14) },
            loss: { n: "The loss has five parts", s: "Mistakes that matter more count for more", d: [3, 2, 2, 1], m: [1, 3, 2, 1], v: losses },
          },
          edges: { "img-iou": ["r.22>l", "b.23>t"], "iou-loss": ["b>t.23", "b>t.23"], "loss-upd": ["t.77>b", "t.77>b"], "upd-img": ["t>t", "t>b.77"] },
          steps: [
            { t: "Someone marked the right answer", x: "The dashed box shows where the dog really is.", set: { img: "truth" }, on: ["img"] },
            { t: "One cell is responsible", x: "It is the cell holding the centre of the dog. That cell makes two guesses.", set: { img: "cell" }, on: ["img"] },
            { t: "Only the better guess counts", x: "IoU measures how much each guess overlaps the correct box. The best match is the one that gets corrected.", go: [["img", "iou", "2 guesses"]], set: { iou: "on", img: "pick" } },
            { t: "Where and how big", x: "Position and size errors count five times over. Square roots make a small miss matter more on a small object.", go: [["iou", "loss", "best guess"]], set: { loss: "size" } },
            { t: "Don’t drown in empty cells", x: "Most cells contain nothing. Their mistakes count half, so they don’t outweigh the dog.", set: { loss: "all" }, on: ["loss"] },
            { t: "Correct and repeat", x: "The network is adjusted and the box moves closer to the right answer, photo after photo.", go: [["loss", "upd", "total error"], ["upd", "img", "better guess"]], set: { upd: "on", loss: "fit", img: "fit" } },
          ],
        },
      ],
    },
  };

  /* ------------------------------------------------------------------ Player */
  const flow = FLOWS[root.dataset.flow];
  if (!flow) return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pinned = window.matchMedia("(min-width: 1160px) and (min-height: 640px)"); // same as in flow.css
  const canTravel = window.CSS && CSS.supports("offset-path", 'path("M0 0L1 1")') && "animate" in Element.prototype;
  const ICON = {
    pause: '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M4 3h3v10H4zM9 3h3v10H9z"/></svg>',
    play: '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M5 2.8v10.4L13 8z"/></svg>',
  };

  root.innerHTML = `
    <div class="flow__head">
      <h2>How it works</h2>
      <div class="flow__tabs" role="group" aria-label="Choose what to watch">${flow.scenes.length > 1 ? flow.scenes.map((s, i) => `<button type="button" data-scene="${i}">${s.name}</button>`).join("") : ""}</div>
    </div>
    <div class="flow__now">
    <div class="flow__bar">
      <button class="flow__play" type="button"></button>
      <div class="flow__steps" role="group" aria-label="Steps"></div>
    </div>
    <p class="flow__cap"><b></b><span></span></p>
    </div>
    <div class="flow__stage" aria-hidden="true"></div>
    <p class="flow__note">${flow.frame ? `<span>${flow.frame}</span> ` : ""}Example values are for illustration.</p>`;

  const stage = root.querySelector(".flow__stage");
  const cap = root.querySelector(".flow__cap");
  const stepsEl = root.querySelector(".flow__steps");
  const playBtn = root.querySelector(".flow__play");
  const tabs = [...root.querySelectorAll("[data-scene]")];

  let scene, nodes, edges, svg, msgs, lanes;
  let index = 0;
  let run = 0; // increases whenever something new starts, so older steps stop themselves
  let playing = !still.matches;
  let visible = false;
  let tall = null;
  let packet = null;

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const buildScene = (i) => {
    run++;
    scene = flow.scenes[i];
    tabs.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
    if (scene.lanes) {
      buildSequence();
      finishBuild();
      return;
    }
    stage.classList.remove("is-seq");
    msgs = lanes = null;
    stage.innerHTML = `<svg class="flow__wires"><defs><marker id="flow-tip" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1 L6.5 4 L1 7" /></marker></defs></svg>`;
    svg = stage.firstElementChild;
    nodes = {};
    Object.entries(scene.nodes).forEach(([id, n]) => {
      const el = document.createElement("div");
      el.className = "fn" + (scene.skip?.includes(id) ? " is-skipped" : "");
      el.innerHTML = `<p class="fn__name">${n.n}</p><p class="fn__sub">${n.s}</p>${n.v || ""}`;
      stage.append(el);
      nodes[id] = { el, spec: n, parts: [...el.querySelectorAll("[data-w]")].map((p) => ({ p, when: p.dataset.w.split(" ") })) };
    });
    // Only draw connections this scene uses.
    const used = new Set();
    scene.steps.forEach((s) => (s.go || []).forEach(([a, b]) => used.add(`${a}-${b}`).add(`${b}-${a}`)));
    edges = {};
    Object.entries(scene.edges).forEach(([key, route]) => {
      if (!used.has(key)) return;
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      svg.append(path);
      edges[key] = { path, route };
    });
    finishBuild();
  };

  const finishBuild = () => {
    stepsEl.innerHTML = scene.steps.map((s, k) => `<button type="button" aria-label="Step ${k + 1} of ${scene.steps.length}: ${s.t}"><i></i></button>`).join("");
    tall = null;
    layout();
    // The tallest caption sets the height, so the diagram never jumps between steps.
    cap.style.minHeight = "";
    fitCaption();
  };

  /* A sequence diagram: participants across the top, time running down, one row per message. */
  const buildSequence = () => {
    nodes = {};
    edges = {};
    stage.className = "flow__stage is-seq";
    stage.style.gridTemplateColumns = "";
    const ids = Object.keys(scene.lanes);
    const x = (id) => ((ids.indexOf(id) + 0.5) / ids.length) * 100;
    const skip = (id) => (scene.skip?.includes(id) ? " is-skipped" : "");
    let html = "", open = "", works = 0; // work done in a lane sits two to a row while the diagram is pinned
    scene.steps.forEach((s, i) => {
      if ((s.group || "") !== open) {
        if (open) html += "</div>";
        open = s.group || "";
        if (open) html += `<div class="seq__group"><p data-from="${i}">${open}</p>`;
      }
      s.go.forEach(([a, b, text]) => {
        const reply = text[0] === "<";
        const label = reply ? text.slice(1) : text;
        const [x1, x2] = [x(a), x(b)];
        const cls = a === b ? `seq__work ${works++ % 2 ? "is-second" : "is-first"}` : `${x2 < x1 ? "is-left" : ""}${reply ? " is-reply" : ""}`;
        html += `<div class="seq__msg ${cls}" data-step="${i}" data-a="${a}" data-b="${b}" style="--x:${Math.min(x1, x2)}%;--len:${Math.abs(x2 - x1)}%"><span>${label}</span>${a === b ? "" : "<i></i><u></u>"}</div>`;
      });
    });
    if (open) html += "</div>";
    stage.innerHTML = `<div class="seq__lanes">${ids.map((id) => `<div class="seq__lane${skip(id)}" data-lane="${id}" style="--x:${x(id)}%"></div>`).join("")}</div>
      <div class="seq__heads" style="--n:${ids.length}">${ids.map((id) => `<p class="${skip(id)}" data-lane="${id}"><span>${scene.lanes[id]}</span></p>`).join("")}</div>${html}`;
    msgs = [...stage.querySelectorAll(".seq__msg")];
    lanes = [...stage.querySelectorAll("[data-lane]")];
  };

  const messagesOf = (i) => msgs.filter((m) => +m.dataset.step === i);

  const showMessage = async (m, animate) => {
    m.classList.add("is-now");
    if (!animate) return;
    const work = m.classList.contains("seq__work");
    m.style.setProperty("--ms", work ? "200ms" : "280ms");
    m.classList.add("is-drawing");
    await sleep(work ? 260 : 290);
    m.classList.remove("is-drawing");
  };

  const fitCaption = () => {
    const [b, span] = cap.children;
    const now = [b.textContent, span.textContent];
    let max = 0;
    cap.style.minHeight = "";
    scene.steps.forEach((s) => {
      b.textContent = s.t;
      span.textContent = s.x;
      max = Math.max(max, Math.ceil(cap.getBoundingClientRect().height));
    });
    [b.textContent, span.textContent] = now;
    cap.style.minHeight = `${max}px`;
    root.style.setProperty("--now-h", `${cap.parentElement.offsetHeight}px`); // lets the participants pin below it
  };

  /* Place nodes, then route each connection as a rounded, right-angled line. */
  const layout = () => {
    if (scene.lanes) {
      // Centre each label on its arrow, but keep it inside the diagram on narrow screens.
      msgs.forEach((m) => {
        const label = m.firstElementChild;
        const W = m.offsetWidth, w = label.offsetWidth;
        const from = parseFloat(m.style.getPropertyValue("--x")), len = parseFloat(m.style.getPropertyValue("--len"));
        if (pinned.matches && m.classList.contains("seq__work")) {
          const middle = (from / 100) * W;
          label.style.left = `${m.classList.contains("is-first") ? middle - w - 4 : middle + 4}px`;
          return;
        }
        label.style.left = `${Math.max(0, Math.min(W - w, ((from + len / 2) / 100) * W - w / 2))}px`;
      });
      return;
    }
    const narrow = stage.clientWidth < 620;
    if (narrow !== tall) {
      tall = narrow;
      stage.classList.toggle("is-tall", tall);
      stage.style.gridTemplateColumns = `repeat(${tall ? 2 : scene.cols}, minmax(0, 1fr))`;
      Object.values(nodes).forEach(({ el, spec }) => {
        const [c, r, cs = 1, rs = 1] = tall ? spec.m : spec.d;
        el.style.gridArea = `${r} / ${c} / span ${rs} / span ${cs}`;
      });
    }
    const W = stage.clientWidth, H = stage.clientHeight;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const at = (el, side, pos) => {
      const x = el.offsetLeft, y = el.offsetTop, w = el.offsetWidth, h = el.offsetHeight;
      return side === "l" ? [x, y + h * pos] : side === "r" ? [x + w, y + h * pos] : side === "t" ? [x + w * pos, y] : [x + w * pos, y + h];
    };
    Object.entries(edges).forEach(([key, e]) => {
      const [a, b] = key.split("-");
      const [from, to] = e.route[tall ? 1 : 0].split(">").map((s) => [s[0], s.length > 1 ? +`0${s.slice(1)}` : 0.5]);
      const p = at(nodes[a].el, ...from), q = at(nodes[b].el, ...to);
      const horiz = (s) => s === "l" || s === "r";
      let pts;
      if (from[0] === to[0]) {
        const out = tall ? 12 : 16; // both ends on the same side: go round the outside
        if (from[0] === "l" || from[0] === "r") {
          const x = from[0] === "l" ? Math.min(p[0], q[0]) - out : Math.max(p[0], q[0]) + out;
          pts = [p, [x, p[1]], [x, q[1]], q];
        } else {
          const y = from[0] === "t" ? Math.min(p[1], q[1]) - out : Math.max(p[1], q[1]) + out;
          pts = [p, [p[0], y], [q[0], y], q];
        }
      } else if (horiz(from[0]) && horiz(to[0])) {
        if (Math.abs(p[1] - q[1]) < 18) q[1] = p[1]; // nearly level: draw it straight
        const x = (p[0] + q[0]) / 2;
        pts = [p, [x, p[1]], [x, q[1]], q];
      } else if (!horiz(from[0]) && !horiz(to[0])) {
        if (Math.abs(p[0] - q[0]) < 18) q[0] = p[0];
        const y = (p[1] + q[1]) / 2;
        pts = [p, [p[0], y], [q[0], y], q];
      } else pts = horiz(from[0]) ? [p, [q[0], p[1]], q] : [p, [p[0], q[1]], q];
      e.path.setAttribute("d", rounded(pts, 10));
    });
  };

  const rounded = (pts, r) => {
    const clean = pts.filter((p, i) => !i || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) > 0.5);
    let d = `M${clean[0].map((v) => v.toFixed(1)).join(" ")}`;
    for (let i = 1; i < clean.length; i++) {
      const [x, y] = clean[i];
      const next = clean[i + 1];
      if (!next) { d += `L${x.toFixed(1)} ${y.toFixed(1)}`; break; }
      const [px, py] = clean[i - 1];
      const inLen = Math.hypot(x - px, y - py), outLen = Math.hypot(next[0] - x, next[1] - y);
      const k = Math.min(r, inLen / 2, outLen / 2);
      d += `L${(x - ((x - px) / inLen) * k).toFixed(1)} ${(y - ((y - py) / inLen) * k).toFixed(1)}Q${x.toFixed(1)} ${y.toFixed(1)} ${(x + ((next[0] - x) / outLen) * k).toFixed(1)} ${(y + ((next[1] - y) / outLen) * k).toFixed(1)}`;
    }
    return d;
  };

  /* Show every node as it should look after step n (n = -1 is the empty start). */
  const applyState = (n) => {
    if (scene.lanes) {
      msgs.forEach((m) => m.classList.toggle("is-done", +m.dataset.step <= n));
      stage.querySelectorAll("[data-from]").forEach((p) => p.classList.toggle("is-done", +p.dataset.from <= Math.max(n, index)));
      return;
    }
    const state = {};
    scene.steps.slice(0, n + 1).forEach((s) => Object.assign(state, s.set));
    Object.entries(nodes).forEach(([id, { el, parts }]) => {
      const now = state[id] || "";
      el.dataset.state = now;
      parts.forEach(({ p, when }) => p.classList.toggle("show", when.includes(now)));
    });
  };

  const light = (ids) => lanes?.forEach((l) => l.classList.toggle("is-on", ids.includes(l.dataset.lane))) || Object.entries(nodes).forEach(([id, { el }]) => el.classList.toggle("is-on", ids.includes(id)));
  const wire = (a, b) => (edges[`${a}-${b}`] ? { e: edges[`${a}-${b}`], back: false } : { e: edges[`${b}-${a}`], back: true });
  const clearWires = () => {
    msgs?.forEach((m) => m.classList.remove("is-now", "is-drawing"));
    Object.values(edges).forEach(({ path }) => {
      path.classList.remove("is-on");
      path.removeAttribute("marker-end");
      path.removeAttribute("marker-start");
    });
    packet?.remove();
    packet = null;
  };
  const lightWire = (a, b) => {
    const { e, back } = wire(a, b);
    e.path.classList.add("is-on");
    svg.append(e.path); // draw above the quiet lines
    e.path.setAttribute(back ? "marker-start" : "marker-end", "url(#flow-tip)");
    return { path: e.path, back };
  };

  const travel = async (a, b, label) => {
    const { path, back } = lightWire(a, b);
    if (!canTravel) return;
    packet?.remove();
    packet = document.createElement("span");
    packet.className = "packet" + (label ? "" : " packet--dot");
    packet.textContent = label;
    packet.style.offsetPath = `path("${path.getAttribute("d")}")`;
    stage.append(packet);
    // Keep the label inside the stage on narrow screens.
    const ms = Math.min(620, Math.max(380, path.getTotalLength() * 1.6));
    const ends = back ? ["100%", "0%"] : ["0%", "100%"];
    const mine = packet;
    await mine
      .animate(
        [
          { offsetDistance: ends[0], opacity: 0, scale: 0.6 },
          { opacity: 1, scale: 1, offset: 0.18 },
          { opacity: 1, scale: 1, offset: 0.84 },
          { offsetDistance: ends[1], opacity: 0, scale: 0.6 },
        ],
        { duration: ms, easing: "cubic-bezier(0.45, 0, 0.3, 1)", fill: "both" }
      )
      .finished.catch(() => {});
    mine.remove();
  };

  const goTo = async (i, { move = true } = {}) => {
    const me = ++run;
    index = i;
    const s = scene.steps[i];
    const go = s.go || [];
    cap.children[0].textContent = s.t;
    cap.children[1].textContent = s.x;
    const animate = move && !still.matches;
    const last = i === scene.steps.length - 1;
    const dwell = scene.fast ? (last ? 5000 : 550) : Math.max(1400, (s.t.length + s.x.length) * 19);
    [...stepsEl.children].forEach((b, k) => {
      b.classList.toggle("is-done", k < i);
      b.classList.toggle("is-now", k === i);
      if (k === i) b.setAttribute("aria-current", "step");
      else b.removeAttribute("aria-current");
    });
    stepsEl.style.setProperty("--step-ms", `${dwell + (animate ? go.length * (scene.lanes ? 300 : 500) : 0)}ms`);
    clearWires();
    if (animate) {
      applyState(i - 1);
      light(go.length ? [go[0][0]] : s.on || []);
      await sleep(80);
      for (const [k, [a, b, label]] of go.entries()) {
        if (me !== run) return;
        light(scene.lanes ? [a, b] : [a]);
        await (scene.lanes ? showMessage(messagesOf(i)[k], true) : travel(a, b, label));
      }
      if (me !== run) return;
    } else if (scene.lanes) messagesOf(i).forEach((m) => showMessage(m, false));
    else go.forEach(([a, b]) => lightWire(a, b));
    applyState(i);
    light([...(go.length ? [go[go.length - 1][1]] : []), ...(s.on || [])]);
    await sleep(dwell);
    if (me !== run || !playing || !visible) return;
    // At the end, hold for a moment and replay.
    if (i === scene.steps.length - 1) await sleep(700);
    if (me === run && playing && visible) goTo((i + 1) % scene.steps.length);
  };

  const showPlaying = () => {
    root.classList.toggle("is-playing", playing);
    playBtn.innerHTML = playing ? ICON.pause : ICON.play;
    playBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
    cap.setAttribute("aria-live", playing ? "off" : "polite"); // announce steps only when the reader moves them
  };

  playBtn.addEventListener("click", () => {
    playing = !playing;
    showPlaying();
    if (playing) goTo(index === scene.steps.length - 1 ? 0 : index);
  });
  stepsEl.addEventListener("click", (event) => {
    const b = event.target.closest("button");
    if (!b) return;
    playing = false; // choosing a step means you want time to read it
    showPlaying();
    goTo([...stepsEl.children].indexOf(b));
  });
  tabs.forEach((b, i) =>
    b.addEventListener("click", () => {
      buildScene(i);
      if (!still.matches) playing = true;
      showPlaying();
      goTo(0);
    })
  );

  buildScene(0);
  showPlaying();
  goTo(0, { move: false });

  let width = stage.clientWidth;
  new ResizeObserver(() => {
    layout();
    if (stage.clientWidth !== width) {
      width = stage.clientWidth;
      fitCaption();
    }
  }).observe(stage);
  document.fonts?.ready.then(() => {
    layout();
    fitCaption();
  });

  pinned.addEventListener("change", layout);

  // Play only while the diagram is on screen.
  new IntersectionObserver(
    ([entry]) => {
      const now = entry.isIntersecting;
      if (now === visible) return;
      visible = now;
      if (visible && playing) goTo(index);
    },
    { threshold: 0.15 }
  ).observe(stage);
})();
