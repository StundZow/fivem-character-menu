const FAVORITES_KEY = 'character_menu_favorites';
const ALL_CATEGORY_ID = 'all';

const ALL_CATEGORY = {
  id: ALL_CATEGORY_ID,
  label: 'Tout',
  peds: [...new Set(PED_CATEGORIES.flatMap(c => c.peds))]
};

const SIDEBAR_CATEGORIES = [ALL_CATEGORY, ...PED_CATEGORIES];

let currentCategoryId = ALL_CATEGORY_ID;
let favoritesMode = false;
let applying = false;
let favorites = loadFavorites();

const app = document.getElementById('app');
const gallery = document.getElementById('gallery');
const categoryList = document.getElementById('categoryList');
const categoryTitle = document.getElementById('categoryTitle');
const resultCount = document.getElementById('resultCount');
const searchInput = document.getElementById('search');
const closeBtn = document.getElementById('closeBtn');
const resetBtn = document.getElementById('resetBtn');
const favoritesBtn = document.getElementById('favoritesBtn');
const toast = document.getElementById('toast');

let toastTimer = null;

function loadFavorites() {
  try {
    return new Set(JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]'));
  } catch (e) {
    return new Set();
  }
}

function saveFavorites() {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify([...favorites]));
}

function postNui(name, data) {
  return fetch(`https://${GetParentResourceName()}/${name}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=UTF-8' },
    body: JSON.stringify(data || {})
  }).then(r => r.json()).catch(() => ({ ok: false }));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add('hidden'), 2200);
}

function getCategory(id) {
  return SIDEBAR_CATEGORIES.find(c => c.id === id) || ALL_CATEGORY;
}

function closeMenu() {
  postNui('close');
  app.classList.add('hidden');
}

function renderCategoryList() {
  categoryList.innerHTML = '';

  SIDEBAR_CATEGORIES.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = 'category-btn' + (!favoritesMode && cat.id === currentCategoryId ? ' active' : '');
    btn.innerHTML = `<span>${escapeHtml(cat.label)}</span><span class="category-count">${cat.peds.length}</span>`;
    btn.addEventListener('click', () => {
      currentCategoryId = cat.id;
      favoritesMode = false;
      searchInput.value = '';
      favoritesBtn.classList.remove('active');
      renderCategoryList();
      renderGallery();
    });
    categoryList.appendChild(btn);
  });
}

function renderGallery() {
  const filter = searchInput.value.trim().toLowerCase();
  let peds;
  let title;

  if (favoritesMode) {
    peds = [...favorites];
    title = 'Favoris';
  } else {
    const category = getCategory(currentCategoryId);
    peds = category.peds;
    title = category.label;
  }

  if (filter) {
    peds = peds.filter(p => p.toLowerCase().includes(filter));
  }

  categoryTitle.textContent = title;
  resultCount.textContent = `${peds.length} personnage${peds.length > 1 ? 's' : ''}`;

  gallery.innerHTML = '';

  if (peds.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = favoritesMode ? 'Aucun favori pour le moment.' : 'Aucun résultat.';
    gallery.appendChild(empty);
    return;
  }

  const frag = document.createDocumentFragment();

  peds.forEach(model => {
    const card = document.createElement('div');
    card.className = 'ped-card';
    card.dataset.model = model;

    const imgWrap = document.createElement('div');
    imgWrap.className = 'ped-image';

    const img = document.createElement('img');
    img.src = PED_IMAGE_BASE + model + '.webp';
    img.alt = model;
    img.loading = 'lazy';
    img.draggable = false;
    img.addEventListener('error', () => {
      imgWrap.innerHTML = '<span class="fallback">👤</span>';
    });

    imgWrap.appendChild(img);

    const star = document.createElement('div');
    star.className = 'fav-star' + (favorites.has(model) ? ' active' : '');
    star.textContent = favorites.has(model) ? '★' : '☆';
    star.title = 'Ajouter/retirer des favoris';
    star.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFavorite(model, star, card);
    });

    const name = document.createElement('div');
    name.className = 'ped-name';
    name.textContent = model;

    card.appendChild(imgWrap);
    card.appendChild(star);
    card.appendChild(name);

    card.addEventListener('click', () => selectPed(card, model));

    frag.appendChild(card);
  });

  gallery.appendChild(frag);
  gallery.scrollTop = 0;
}

function toggleFavorite(model, star, card) {
  if (favorites.has(model)) {
    favorites.delete(model);
  } else {
    favorites.add(model);
  }
  saveFavorites();

  if (favoritesMode) {
    renderGallery();
    return;
  }

  star.classList.toggle('active');
  star.textContent = favorites.has(model) ? '★' : '☆';
}

async function selectPed(card, model) {
  if (applying) return;
  applying = true;
  card.classList.add('applying');

  const res = await postNui('selectPed', { model });

  card.classList.remove('applying');
  applying = false;

  if (res && res.ok) {
    closeMenu();
  } else {
    card.classList.add('flash-fail');
    setTimeout(() => card.classList.remove('flash-fail'), 500);
    showToast("Impossible d'appliquer ce personnage.");
  }
}

async function resetToDefault() {
  if (applying) return;
  applying = true;
  resetBtn.disabled = true;

  const res = await postNui('reset');

  resetBtn.disabled = false;
  applying = false;

  showToast(res && res.ok ? 'Personnage réinitialisé (Franklin).' : 'Échec de la réinitialisation.');
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

searchInput.addEventListener('input', () => renderGallery());
closeBtn.addEventListener('click', () => postNui('close'));
resetBtn.addEventListener('click', resetToDefault);

favoritesBtn.addEventListener('click', () => {
  favoritesMode = !favoritesMode;
  favoritesBtn.classList.toggle('active', favoritesMode);
  searchInput.value = '';
  renderCategoryList();
  renderGallery();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    postNui('close');
  }
});

window.addEventListener('message', (event) => {
  const data = event.data;

  if (data.action === 'open') {
    app.classList.remove('hidden');
    currentCategoryId = ALL_CATEGORY_ID;
    favoritesMode = false;
    favoritesBtn.classList.remove('active');
    searchInput.value = '';
    renderCategoryList();
    renderGallery();
  } else if (data.action === 'close') {
    app.classList.add('hidden');
  }
});
