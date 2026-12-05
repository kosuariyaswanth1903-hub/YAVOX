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

/* ==========================================
   YAVOX — AETHER MOTION ENGINE
========================================== */

(() => {
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (reducedMotion) return;

  const gsap = window.gsap;

  if (!gsap) return;

  gsap.config({
    nullTargetWarn: false
  });

  /* INITIAL WORKSPACE REVEAL */

  const revealTargets = [
    ".eyebrow",
    ".welcome-block",
    ".assistant-intro",
    ".suggestion",
    ".composer",
    ".disclaimer",
    ".context-card"
  ];

  const introButton = document.getElementById("enterPortal");

  if (introButton) {
    introButton.addEventListener("click", () => {
      gsap.fromTo(
        revealTargets.flatMap(selector =>
          gsap.utils.toArray(selector)
        ),
        {
          opacity: 0,
          y: 22
        },
        {
          opacity: 1,
          y: 0,
          duration: .85,
          stagger: .075,
          ease: "power3.out",
          delay: .25,
          clearProps: "transform"
        }
      );
    });
  }

  /* VIEW TRANSITIONS */

  const originalShowView = window.showView;

  document.querySelectorAll(".nav-item, [data-view-link]").forEach(button => {
    button.addEventListener("click", () => {
      const activeView = document.querySelector(".active-view");

      if (!activeView) return;

      gsap.fromTo(
        activeView,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: .5,
          ease: "power3.out"
        }
      );
    });
  });

  /* POINTER DEPTH ON GLASS CARDS */

  const cards = document.querySelectorAll(
    ".context-card, .suggestion, .study-card"
  );

  cards.forEach(card => {
    card.addEventListener("pointermove", event => {
      if (event.pointerType !== "mouse") return;

      const rect = card.getBoundingClientRect();

      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;

      card.style.transform =
        `perspective(900px) rotateX(${-y * 2.5}deg) rotateY(${x * 2.5}deg) translateY(-3px)`;
    });

    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });

  /* BUTTON PRESS FEEDBACK */

  document.querySelectorAll(
    "button:not(.portal-enter)"
  ).forEach(button => {
    button.addEventListener("pointerdown", () => {
      if (button.disabled) return;

      gsap.to(button, {
        scale: .97,
        duration: .12,
        ease: "power2.out"
      });
    });

    button.addEventListener("pointerup", () => {
      gsap.to(button, {
        scale: 1,
        duration: .25,
        ease: "back.out(2)"
      });
    });

    button.addEventListener("pointerleave", () => {
      gsap.to(button, {
        scale: 1,
        duration: .2
      });
    });
  });

  /* NEW CHAT ANIMATION */

  const newChat = document.getElementById("newChat");

  newChat?.addEventListener("click", () => {
    gsap.fromTo(
      ".assistant-intro",
      { opacity: 0, y: 15 },
      {
        opacity: 1,
        y: 0,
        duration: .55,
        ease: "power3.out"
      }
    );
  });

  /* SMOOTH MESSAGE APPEARANCE */

  const chatThread = document.getElementById("chatThread");

  if (chatThread) {
    const observer = new MutationObserver(records => {
      records.forEach(record => {
        record.addedNodes.forEach(node => {
          if (
            node.nodeType === 1 &&
            node.classList.contains("chat-message")
          ) {
            gsap.fromTo(
              node,
              { opacity: 0, y: 16, filter: "blur(5px)" },
              {
                opacity: 1,
                y: 0,
                filter: "blur(0px)",
                duration: .55,
                ease: "power3.out"
              }
            );
          }
        });
      });
    });

    observer.observe(chatThread, {
      childList: true
    });
  }

})();



