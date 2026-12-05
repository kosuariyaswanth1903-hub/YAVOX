const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

const API_URL = "https://yavox.onrender.com/api/chat";
const conversationHistory = [];
let isSending = false;

const views = {
  workspace: $("#workspaceView"),
  library: $("#libraryView"),
  study: $("#studyView"),
  settings: $("#settingsView")
};

const labels = {
  workspace: "AI Workspace",
  library: "Knowledge Library",
  study: "Study Studio",
  settings: "Workspace settings"
};

function showView(name) {
  Object.values(views).forEach(v => v.classList.remove("active-view"));

  (views[name] || views.workspace).classList.add("active-view");

  $$(".nav-item").forEach(b =>
    b.classList.toggle("active", b.dataset.view === name)
  );

  $("#crumbCurrent").textContent = labels[name] || labels.workspace;
  $("#sidebar").classList.remove("open");
}

$$(".nav-item").forEach(b =>
  b.addEventListener("click", () => showView(b.dataset.view))
);

$$("[data-view-link]").forEach(b =>
  b.addEventListener("click", () => showView(b.dataset.viewLink))
);

$("#settingsBtn").addEventListener("click", () => showView("settings"));

$("#mobileMenu").addEventListener("click", () =>
  $("#sidebar").classList.toggle("open")
);

/* ===== NEW CHAT ===== */

$("#newChat").addEventListener("click", () => {
  conversationHistory.length = 0;

  showView("workspace");

  $("#chatThread").innerHTML = `
    <div class="assistant-intro">
      <div class="assistant-symbol">Y</div>
      <div>
        <b>YAVOX Assistant</b>
        <span>What would you like to work on?</span>
      </div>
    </div>
  `;

  $("#promptInput").value = "";
  $("#promptInput").focus();
});

/* ===== REFRESH ===== */

$("#refreshSpace").addEventListener("click", e => {
  e.currentTarget.textContent = "Up to date";

  setTimeout(() => {
    e.currentTarget.textContent = "Refresh";
  }, 1200);
});

/* ===== CHAT MESSAGE SYSTEM ===== */

function addMessage(role, text) {
  const el = document.createElement("div");
  el.className = "chat-message";

  const heading = document.createElement("div");
  heading.className = "role";
  heading.textContent = role;

  const p = document.createElement("p");
  p.textContent = text;

  el.append(heading, p);

  $("#chatThread").append(el);

  el.scrollIntoView({
    behavior: "smooth",
    block: "nearest"
  });

  return el;
}

/* ===== GEMINI AI CONNECTION ===== */

async function sendPrompt(value) {
  const prompt = value.trim();

  if (!prompt || isSending) return;

  isSending = true;

  const sendButton = $(".send-button");
  const input = $("#promptInput");

  if (sendButton) sendButton.disabled = true;

  addMessage("YOU", prompt);
  input.value = "";

  conversationHistory.push({
    role: "user",
    content: prompt
  });

  const pendingMessage = addMessage("YAVOX", "Thinking…");

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messages: conversationHistory
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.detail || `Server error: ${response.status}`
      );
    }

    if (!data.reply) {
      throw new Error("The AI returned an empty response.");
    }

    pendingMessage.querySelector("p").textContent = data.reply;

    conversationHistory.push({
      role: "assistant",
      content: data.reply
    });

  } catch (error) {
    pendingMessage.querySelector("p").textContent =
      "Connection error: " + error.message;

    conversationHistory.pop();

    console.error("YAVOX AI Error:", error);

  } finally {
    isSending = false;

    if (sendButton) sendButton.disabled = false;

    input.focus();
  }
}

/* ===== CHAT FORM ===== */

$("#chatForm").addEventListener("submit", e => {
  e.preventDefault();
  sendPrompt($("#promptInput").value);
});

$("#promptInput").addEventListener("keydown", e => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    $("#chatForm").requestSubmit();
  }
});

/* ===== SUGGESTIONS ===== */

$$(".suggestion").forEach(b => {
  b.addEventListener("click", () => {
    showView("workspace");
    $("#promptInput").value = b.dataset.prompt;
    $("#promptInput").focus();
  });
});

/* ===== KNOWLEDGE LIBRARY / NOTES ===== */

const dialog = $("#noteDialog");
let notes = [];

function renderNotes() {
  const list = $("#resourceList");

  list.innerHTML = "";

  notes.forEach((n, i) => {
    const card = document.createElement("article");
    card.className = "resource-item";

    const content = document.createElement("div");

    const title = document.createElement("b");
    title.textContent = n.title;

    const body = document.createElement("p");
    body.textContent = n.body || "No additional text.";

    const date = document.createElement("small");
    date.textContent = "Saved in this browser session";

    content.append(title, body, date);

    const del = document.createElement("button");
    del.className = "text-button";
    del.textContent = "Remove";

    del.addEventListener("click", () => {
      notes.splice(i, 1);
      renderNotes();
    });

    card.append(content, del);
    list.append(card);
  });

  $("#libraryEmpty").style.display =
    notes.length ? "none" : "block";
}

function openNote(title = "") {
  $("#noteTitle").value = title;
  $("#noteBody").value = "";

  dialog.showModal();
  $("#noteTitle").focus();
}

$("#createNote").addEventListener("click", () => openNote());

$("#addResource").addEventListener("click", () => openNote());

$("#noteForm").addEventListener("submit", e => {
  if (e.submitter?.id === "saveNote") {
    e.preventDefault();

    const title = $("#noteTitle").value.trim();

    if (!title) return;

    notes.unshift({
      title,
      body: $("#noteBody").value.trim()
    });

    renderNotes();
    dialog.close();
  }
});

$("#librarySearch").addEventListener("input", e => {
  $$(".resource-item").forEach(item => {
    item.style.display = item.textContent
      .toLowerCase()
      .includes(e.target.value.toLowerCase())
      ? "flex"
      : "none";
  });
});

/* ===== STUDY STUDIO ===== */

$$("[data-study]").forEach(b => {
  b.addEventListener("click", () => {
    const names = {
      revision: "Revision note",
      flashcards: "Flashcards",
      quiz: "Knowledge check"
    };

    showView("library");
    openNote(names[b.dataset.study]);
  });
});

renderNotes();

/* ===== YAVOX CINEMATIC INTRO ===== */

(() => {
  const portal = document.getElementById("introPortal");
  const enter = document.getElementById("enterPortal");

  if (!portal || !enter) return;

  const letters = portal.querySelectorAll(".portal-word span");
  const subtitle = portal.querySelector(".portal-subtitle");

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (reducedMotion) {
    letters.forEach(letter => {
      letter.style.opacity = "1";
      letter.style.transform = "none";
    });

    subtitle.style.opacity = "1";
    enter.style.opacity = "1";

  } else if (window.gsap) {
    gsap.to(letters, {
      opacity: 1,
      y: 0,
      rotateX: 0,
      duration: 1.25,
      stagger: 0.13,
      ease: "power4.out",
      delay: 0.35
    });

    gsap.to(subtitle, {
      opacity: 1,
      y: 0,
      duration: 1,
      delay: 1.25,
      ease: "power3.out"
    });

    gsap.to(enter, {
      opacity: 1,
      duration: 0.8,
      delay: 1.65
    });

  } else {
    letters.forEach(letter => {
      letter.style.opacity = "1";
      letter.style.transform = "none";
    });

    subtitle.style.opacity = "1";
    enter.style.opacity = "1";
  }

  portal.addEventListener("pointermove", event => {
    if (reducedMotion) return;

    const x = (event.clientX / window.innerWidth - 0.5) * 2;
    const y = (event.clientY / window.innerHeight - 0.5) * 2;

    letters.forEach((letter, index) => {
      letter.style.translate =
        `${x * (index + 1) * 1.1}px ${y * 2}px`;
    });
  });

  enter.addEventListener("click", () => {
    portal.classList.add("portal-exit");

    setTimeout(() => {
      portal.remove();
    }, 950);
  });
})();




