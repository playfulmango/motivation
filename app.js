let promptSets = [];
let currentIndex = 0;

// Load saved favorites from the user's browser storage
const savedPrompts = new Set(JSON.parse(localStorage.getItem("savedResiliencePrompts") || "[]"));

const container = document.getElementById("cardsContainer");
const refreshBtn = document.getElementById("refreshBtn");

async function loadPrompts() {
  try {
    const response = await fetch("prompts.json");
    promptSets = await response.json();
    renderCards();
  } catch (error) {
    container.innerHTML = "<p>Could not load prompts. Make sure you are running this on a web server or GitHub Pages.</p>";
    console.error("Error loading prompts:", error);
  }
}

function saveToStorage() {
  localStorage.setItem("savedResiliencePrompts", JSON.stringify([...savedPrompts]));
}

function renderCards() {
  if (!promptSets.length) return;

  const currentSet = promptSets[currentIndex];
  container.innerHTML = "";

  currentSet.forEach((item) => {
    const isSaved = savedPrompts.has(item.text);
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <div class="card-header">
        <span class="badge">${item.category}</span>
        <button class="save-btn" title="Save to toolkit">${isSaved ? "❤️" : "🤍"}</button>
      </div>
      <p class="card-text">${item.text}</p>
      <div></div>
    `;

    const saveBtn = card.querySelector(".save-btn");
    saveBtn.addEventListener("click", () => {
      if (savedPrompts.has(item.text)) {
        savedPrompts.delete(item.text);
        saveBtn.textContent = "🤍";
      } else {
        savedPrompts.add(item.text);
        saveBtn.textContent = "❤️";
      }
      saveToStorage();
    });

    container.appendChild(card);
  });
}

refreshBtn.addEventListener("click", () => {
  currentIndex = (currentIndex + 1) % promptSets.length;
  renderCards();
});

// Start the app
loadPrompts();