const FAVORITES_KEY = 'character_menu_favorites';
const SAVED_OUTFITS_KEY = 'character_menu_saved_outfits';
const ALL_CATEGORY_ID = 'all';
const DEFAULT_OUTFIT_ICON = '🧍';

const OUTFIT_ICONS = [
  '🧍', '🕴️', '🤵', '👮', '💂', '🕵️', '🥷',
  '🦹', '🦸', '🤠', '🧑‍🚀', '🧑‍🌾', '🧑‍🍳', '🧑‍🔧',
  '🧑‍🎤', '🧑‍🎨', '🎭', '🤡', '💀', '👻', '🧟',
  '🧛', '👽', '🤖', '🐻', '🐺', '👑', '🎩',
  '🧢', '🕶️', '👔', '👗', '🥋', '🎖️', '💍'
];

const ALL_CATEGORY = {
  id: ALL_CATEGORY_ID,
  label: 'Tout',
  peds: [...new Set(PED_CATEGORIES.flatMap(c => c.peds))]
};

const SIDEBAR_CATEGORIES = [ALL_CATEGORY, ...PED_CATEGORIES];

let currentCategoryId = ALL_CATEGORY_ID;
let favoritesMode = false;
let favoritesFilter = 'all';
let applying = false;
let favorites = loadFavorites();
let savedOutfits = loadSavedOutfits();

const app = document.getElementById('app');
const gallery = document.getElementById('gallery');
const categoryList = document.getElementById('categoryList');
const categoryTitle = document.getElementById('categoryTitle');
const resultCount = document.getElementById('resultCount');
const searchInput = document.getElementById('search');
const closeBtn = document.getElementById('closeBtn');
const resetBtn = document.getElementById('resetBtn');
const saveBtn = document.getElementById('saveBtn');
const favoritesBtn = document.getElementById('favoritesBtn');
const favFilterRow = document.getElementById('favFilterRow');
const toast = document.getElementById('toast');
const saveModal = document.getElementById('saveModal');
const saveNameInput = document.getElementById('saveNameInput');
const saveCancelBtn = document.getElementById('saveCancelBtn');
const saveConfirmBtn = document.getElementById('saveConfirmBtn');
const iconPickerModal = document.getElementById('iconPickerModal');
const iconGrid = document.getElementById('iconGrid');
const iconPickerCloseBtn = document.getElementById('iconPickerCloseBtn');

let toastTimer = null;
let iconPickerTargetId = null;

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

function loadSavedOutfits() {
  try {
    return JSON.parse(localStorage.getItem(SAVED_OUTFITS_KEY) || '[]');
  } catch (e) {
    return [];
  }
}

function persistSavedOutfits() {
  localStorage.setItem(SAVED_OUTFITS_KEY, JSON.stringify(savedOutfits));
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
      favFilterRow.classList.add('hidden');
      renderCategoryList();
      renderGallery();
    });
    categoryList.appendChild(btn);
  });
}

function getFavoritesItems() {
  const starred = [...favorites].map(model => ({ type: 'model', model }));
  const saved = savedOutfits.map(outfit => ({ type: 'saved', outfit }));

  if (favoritesFilter === 'saved') return saved;
  return [...starred, ...saved];
}

function renderGallery() {
  const filter = searchInput.value.trim().toLowerCase();
  let items;
  let title;

  if (favoritesMode) {
    items = getFavoritesItems();
    title = favoritesFilter === 'saved' ? 'Sauvegardes' : 'Favoris';
  } else {
    const category = getCategory(currentCategoryId);
    items = category.peds.map(model => ({ type: 'model', model }));
    title = category.label;
  }

  if (filter) {
    items = items.filter(item => {
      const label = item.type === 'saved' ? item.outfit.name : item.model;
      return label.toLowerCase().includes(filter);
    });
  }

  categoryTitle.textContent = title;
  resultCount.textContent = `${items.length} personnage${items.length > 1 ? 's' : ''}`;

  gallery.innerHTML = '';

  if (items.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = favoritesMode ? 'Aucun favori pour le moment.' : 'Aucun résultat.';
    gallery.appendChild(empty);
    return;
  }

  const frag = document.createDocumentFragment();

  items.forEach(item => {
    frag.appendChild(item.type === 'saved' ? createSavedCard(item.outfit) : createModelCard(item.model));
  });

  gallery.appendChild(frag);
  gallery.scrollTop = 0;
}

function createModelCard(model) {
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
    toggleFavorite(model, star);
  });

  const name = document.createElement('div');
  name.className = 'ped-name';
  name.textContent = model;

  card.appendChild(imgWrap);
  card.appendChild(star);
  card.appendChild(name);

  card.addEventListener('click', () => selectPed(card, model));

  return card;
}

function createSavedCard(outfit) {
  const icon = outfit.icon || DEFAULT_OUTFIT_ICON;

  const card = document.createElement('div');
  card.className = 'ped-card saved-card';

  const imgWrap = document.createElement('div');
  imgWrap.className = 'ped-image';
  imgWrap.innerHTML = `<span class="placeholder-icon">${icon}</span>`;

  const saveBadge = document.createElement('div');
  saveBadge.className = 'save-badge';
  saveBadge.title = 'Tenue sauvegardée';
  saveBadge.innerHTML = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v10"/><path d="M8 9l4 4 4-4"/><rect x="4" y="16" width="16" height="4" rx="1"/></svg>';

  const deleteBadge = document.createElement('div');
  deleteBadge.className = 'delete-badge';
  deleteBadge.title = 'Supprimer cette tenue';
  deleteBadge.textContent = '✕';
  deleteBadge.addEventListener('click', (e) => {
    e.stopPropagation();
    deleteSavedOutfit(outfit.id);
  });

  const nameRow = document.createElement('div');
  nameRow.className = 'saved-name-row';

  const iconBtn = document.createElement('button');
  iconBtn.className = 'icon-picker-btn';
  iconBtn.textContent = icon;
  iconBtn.title = "Changer l'icône";
  iconBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    openIconPicker(outfit.id);
  });

  const name = document.createElement('div');
  name.className = 'ped-name';
  name.textContent = outfit.name;

  nameRow.appendChild(iconBtn);
  nameRow.appendChild(name);

  card.appendChild(imgWrap);
  card.appendChild(saveBadge);
  card.appendChild(deleteBadge);
  card.appendChild(nameRow);

  card.addEventListener('click', () => applySavedOutfit(card, outfit));

  return card;
}

function toggleFavorite(model, star) {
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

function deleteSavedOutfit(id) {
  savedOutfits = savedOutfits.filter(o => o.id !== id);
  persistSavedOutfits();
  renderGallery();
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

async function applySavedOutfit(card, outfit) {
  if (applying) return;
  applying = true;
  card.classList.add('applying');

  const res = await postNui('applySaved', { snapshot: outfit.snapshot });

  card.classList.remove('applying');
  applying = false;

  if (res && res.ok) {
    closeMenu();
  } else {
    card.classList.add('flash-fail');
    setTimeout(() => card.classList.remove('flash-fail'), 500);
    showToast("Impossible d'appliquer cette tenue.");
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

function openIconPicker(outfitId) {
  iconPickerTargetId = outfitId;
  iconPickerModal.classList.remove('hidden');
}

function closeIconPicker() {
  iconPickerModal.classList.add('hidden');
  iconPickerTargetId = null;
}

function selectOutfitIcon(icon) {
  const outfit = savedOutfits.find(o => o.id === iconPickerTargetId);
  if (outfit) {
    outfit.icon = icon;
    persistSavedOutfits();
    renderGallery();
  }
  closeIconPicker();
}

function buildIconGrid() {
  iconGrid.innerHTML = '';
  OUTFIT_ICONS.forEach(icon => {
    const btn = document.createElement('button');
    btn.className = 'icon-option';
    btn.textContent = icon;
    btn.addEventListener('click', () => selectOutfitIcon(icon));
    iconGrid.appendChild(btn);
  });
}

function openSaveModal() {
  saveNameInput.value = '';
  saveModal.classList.remove('hidden');
  saveNameInput.focus();
}

function closeSaveModal() {
  saveModal.classList.add('hidden');
}

async function confirmSaveOutfit() {
  const name = saveNameInput.value.trim();
  if (!name) {
    saveNameInput.focus();
    return;
  }

  saveConfirmBtn.disabled = true;
  const snapshot = await postNui('captureOutfit');
  saveConfirmBtn.disabled = false;

  if (!snapshot || !snapshot.model) {
    showToast("Impossible de capturer la tenue actuelle.");
    return;
  }

  savedOutfits.push({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name,
    icon: DEFAULT_OUTFIT_ICON,
    snapshot,
    createdAt: Date.now()
  });
  persistSavedOutfits();

  closeSaveModal();
  showToast(`Tenue « ${name} » enregistrée dans les favoris.`);

  if (favoritesMode) {
    renderGallery();
  }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

searchInput.addEventListener('input', () => renderGallery());
closeBtn.addEventListener('click', () => postNui('close'));
resetBtn.addEventListener('click', resetToDefault);
saveBtn.addEventListener('click', openSaveModal);
saveCancelBtn.addEventListener('click', closeSaveModal);
saveConfirmBtn.addEventListener('click', confirmSaveOutfit);
iconPickerCloseBtn.addEventListener('click', closeIconPicker);
buildIconGrid();

saveNameInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    confirmSaveOutfit();
  }
});

favoritesBtn.addEventListener('click', () => {
  favoritesMode = !favoritesMode;
  favoritesFilter = 'all';
  favoritesBtn.classList.toggle('active', favoritesMode);
  favFilterRow.classList.toggle('hidden', !favoritesMode);
  [...favFilterRow.querySelectorAll('.fav-filter-btn')].forEach(b => b.classList.toggle('active', b.dataset.filter === 'all'));
  searchInput.value = '';
  renderCategoryList();
  renderGallery();
});

[...favFilterRow.querySelectorAll('.fav-filter-btn')].forEach(btn => {
  btn.addEventListener('click', () => {
    favoritesFilter = btn.dataset.filter;
    [...favFilterRow.querySelectorAll('.fav-filter-btn')].forEach(b => b.classList.toggle('active', b === btn));
    renderGallery();
  });
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!iconPickerModal.classList.contains('hidden')) {
      closeIconPicker();
    } else if (!saveModal.classList.contains('hidden')) {
      closeSaveModal();
    } else {
      postNui('close');
    }
  }
});

window.addEventListener('message', (event) => {
  const data = event.data;

  if (data.action === 'open') {
    app.classList.remove('hidden');
    currentCategoryId = ALL_CATEGORY_ID;
    favoritesMode = false;
    favoritesFilter = 'all';
    favoritesBtn.classList.remove('active');
    favFilterRow.classList.add('hidden');
    closeSaveModal();
    closeIconPicker();
    searchInput.value = '';
    renderCategoryList();
    renderGallery();
  } else if (data.action === 'close') {
    app.classList.add('hidden');
  }
});
