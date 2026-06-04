const state = {
  data: null,
  keyword: "",
  category: "全部",
  selectedName: "",
};

const introText = document.getElementById("introText");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const characterList = document.getElementById("characterList");
const detailCard = document.getElementById("detailCard");
const detailTemplate = document.getElementById("detailTemplate");
const sidebar = document.getElementById("sidebar");
const mobileMenuBtn = document.getElementById("mobileMenuBtn");

async function init() {
  try {
    let data = window.APP_DATA;
    if (!data) {
      const response = await fetch("assets/data.json");
      data = await response.json();
    }
    state.data = data;
    introText.textContent = `${data.intro} 共收录 ${data.count} 名角色。`;
    renderCategories();
    const first = data.characters[0];
    state.selectedName = first?.name || "";
    render();
  } catch (error) {
    detailCard.innerHTML = `<div class="detail-empty">加载失败：${error.message}</div>`;
  }
}

function getCharacters() {
  if (!state.data) return [];
  return state.data.characters.filter((item) => {
    const inCategory = state.category === "全部" || item.category === state.category;
    const pool = [item.name, item.category, item.summary, ...(item.notes || [])].join(" ").toLowerCase();
    const inKeyword = !state.keyword || pool.includes(state.keyword.toLowerCase());
    return inCategory && inKeyword;
  });
}

function renderCategories() {
  const categories = ["全部", ...new Set(state.data.characters.map((item) => item.category))];
  categoryFilter.innerHTML = categories
    .map(
      (category) =>
        `<button class="category-chip ${category === state.category ? "active" : ""}" data-category="${category}">${category}</button>`
    )
    .join("");

  categoryFilter.querySelectorAll(".category-chip").forEach((button) => {
    button.addEventListener("click", () => {
      state.category = button.dataset.category;
      const filtered = getCharacters();
      if (!filtered.some((item) => item.name === state.selectedName)) {
        state.selectedName = filtered[0]?.name || "";
      }
      renderCategories();
      render();
    });
  });
}

function renderList(characters) {
  if (!characters.length) {
    characterList.innerHTML = `<div class="detail-empty">没有找到匹配角色</div>`;
    return;
  }

  characterList.innerHTML = characters
    .map(
      (item) => `
        <button class="character-item ${item.name === state.selectedName ? "active" : ""}" data-name="${item.name}">
          ${item.name}
          <small>${item.category}</small>
        </button>
      `
    )
    .join("");

  characterList.querySelectorAll(".character-item").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedName = button.dataset.name;
      render();
      sidebar.classList.remove("open");
    });
  });
}

function renderDetail(character, total) {
  if (!character) {
    detailCard.innerHTML = `<div class="detail-empty">当前筛选条件下没有可展示内容</div>`;
    return;
  }

  const fragment = detailTemplate.content.cloneNode(true);
  fragment.querySelector(".detail-category").textContent = character.category;
  fragment.querySelector(".detail-name").textContent = character.name;
  fragment.querySelector(".detail-summary").textContent = character.summary;

  const notesWrap = fragment.querySelector(".detail-notes-wrap");
  const notesList = fragment.querySelector(".detail-notes");
  if (!character.notes?.length) {
    notesWrap.remove();
  } else {
    notesList.innerHTML = character.notes.map((note) => `<li>${note}</li>`).join("");
  }

  const gallery = fragment.querySelector(".gallery");
  if (!character.images?.length) {
    gallery.remove();
  } else {
    gallery.innerHTML = character.images
      .map((src, index) => `<img loading="lazy" src="assets/${src}" alt="${character.name} 卡组图 ${index + 1}">`)
      .join("");
  }

  detailCard.innerHTML = "";
  detailCard.appendChild(fragment);

  const meta = document.createElement("div");
  meta.className = "result-meta";
  meta.textContent = `当前筛选结果：${total} 项`;
  detailCard.appendChild(meta);
}

function render() {
  const characters = getCharacters();
  if (!characters.some((item) => item.name === state.selectedName)) {
    state.selectedName = characters[0]?.name || "";
  }
  renderList(characters);
  renderDetail(characters.find((item) => item.name === state.selectedName), characters.length);
}

searchInput.addEventListener("input", (event) => {
  state.keyword = event.target.value.trim();
  const filtered = getCharacters();
  if (!filtered.some((item) => item.name === state.selectedName)) {
    state.selectedName = filtered[0]?.name || "";
  }
  render();
});

mobileMenuBtn.addEventListener("click", () => {
  sidebar.classList.toggle("open");
});

init();