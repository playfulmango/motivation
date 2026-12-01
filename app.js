let allSets = [];
let filteredSets = [];
let currentIndex = 0;
let selectedMood = "All";
let showingSavedOnly = false;

// Store saved cards as an array of objects: { category, text }
let savedCards = JSON.parse(localStorage.getItem("savedResilienceCards") || "[]");

const container = document.getElementById("cardsContainer");
const refreshBtn = document.getElementById("refreshBtn");
const toolkitToggleBtn = document.getElementById("toolkitToggleBtn");
const savedCountEl = document.getElementById("savedCount");
const moodPills = document.querySelectorAll(".mood-pill");

async function loadPrompts() {
  try {
    const response = await fetch("prompts.json");
    allSets = await response.json();
    applyMoodFilter("All");
    updateSavedCount();
  } catch (error) {
    container.innerHTML = "<p>Could not load prompts. Make sure you are running this on GitHub Pages or a web server.</p>";
    console.error("Error loading prompts:", error);
  }
}

function updateSavedCount() {
  savedCountEl.textContent = savedCards.length;
}

function isCardSaved(text) {
  return savedCards.some((item) => item.text === text);
}

function toggleSaveCard(cardObj) {
  if (isCardSaved(cardObj.text)) {
    savedCards = savedCards.filter((item) => item.text !== cardObj.text);
  } else {
    savedCards.push(cardObj);
  }
  localStorage.setItem("savedResilienceCards", JSON.stringify(savedCards));
  updateSavedCount();

  if (showingSavedOnly) {
    renderCards();
  }
}

function applyMoodFilter(mood) {
  selectedMood = mood;
  showingSavedOnly = false;
  toolkitToggleBtn.classList.remove("active");
  refreshBtn.style.display = "inline-flex";

  moodPills.forEach((pill) => {
    pill.classList.toggle("active", pill.dataset.mood === mood);
  });

  filteredSets = mood === "All"
    ? allSets
    : allSets.filter((set) => set.mood === mood);

  currentIndex = 0;
  renderCards();
}

function createCardElement(item) {
  const saved = isCardSaved(item.text);
  const card = document.createElement("article");
  card.className = "card";
  card.innerHTML = `
    <div class="card-header">
      <span class="badge">${item.category}</span>
      <button class="save-btn" title="Save to toolkit">${saved ? "❤️" : "🤍"}</button>
    </div>
    <p class="card-text">${item.text}</p>
    <div></div>
  `;

  const saveBtn = card.querySelector(".save-btn");
  saveBtn.addEventListener("click", () => {
    toggleSaveCard(item);
    saveBtn.textContent = isCardSaved(item.text) ? "❤️" : "🤍";
  });

  return card;
}

function renderCards() {
  container.innerHTML = "";

  if (showingSavedOnly) {
    if (savedCards.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>Your Saved Toolkit is empty</h3>
          <p style="margin-top: 0.5rem;">Tap the 🤍 heart on any card that resonates with you to keep it here for tough days.</p>
        </div>
      `;
      return;
    }

    savedCards.forEach((item) => {
      container.appendChild(createCardElement(item));
    });
    return;
  }

  if (!filteredSets.length) return;

  const currentCards = filteredSets[currentIndex].cards;
  currentCards.forEach((item) => {
    container.appendChild(createCardElement(item));
  });
}

// Event Listeners
moodPills.forEach((pill) => {
  pill.addEventListener("click", () => applyMoodFilter(pill.dataset.mood));
});

refreshBtn.addEventListener("click", () => {
  if (!filteredSets.length) return;
  currentIndex = (currentIndex + 1) % filteredSets.length;
  renderCards();
});

toolkitToggleBtn.addEventListener("click", () => {
  showingSavedOnly = !showingSavedOnly;
  toolkitToggleBtn.classList.toggle("active", showingSavedOnly);

  if (showingSavedOnly) {
    moodPills.forEach((pill) => pill.classList.remove("active"));
    refreshBtn.style.display = "none";
    renderCards();
  } else {
    applyMoodFilter(selectedMood);
  }
});

// Initialize
loadPrompts();