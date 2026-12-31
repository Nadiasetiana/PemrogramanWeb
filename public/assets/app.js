(() => {
  const API = window.FLIPPLAY_CONFIG?.API_BASE_URL || `${location.origin}/api`;
  const TOKEN_KEY = 'flipplay_jwt';
  let currentUser = null;
  let authMode = 'login';
  let toastTimer;

  const $ = (selector) => document.querySelector(selector);
  const token = () => localStorage.getItem(TOKEN_KEY);
  const setToken = (value) => value ? localStorage.setItem(TOKEN_KEY, value) : localStorage.removeItem(TOKEN_KEY);

  function showLoading(show, message = 'Memproses...') {
    $('#loadingText').textContent = message;
    $('#loading').classList.toggle('hidden', !show);
  }

  function toast(message) {
    const el = $('#toast');
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  }

  function errorText(error) {
    if (error?.errors) {
      return Object.values(error.errors).flat().join(' ');
    }
    return error?.message || 'Terjadi kesalahan. Silakan coba lagi.';
  }

  async function api(path, options = {}) {
    const headers = { Accept: 'application/json', ...(options.headers || {}) };
    if (token()) headers.Authorization = `Bearer ${token()}`;
    const isForm = options.body instanceof FormData;
    if (options.body && !isForm && typeof options.body !== 'string') {
      headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(options.body);
    }
    const response = await fetch(`${API}${path}`, { ...options, headers });
    const data = response.status === 204 ? {} : await response.json().catch(() => ({}));
    if (!response.ok) {
      if (response.status === 401 && token()) {
        setToken(null);
        currentUser = null;
        updateAccount();
      }
      throw data;
    }
    return data;
  }

  async function withLoading(callback, message = 'Memproses...') {
    showLoading(true, message);
    try { return await callback(); }
    finally { showLoading(false); }
  }

  function updateAccount() {
    const area = $('#accountArea');
    if (!currentUser) {
      area.innerHTML = '<button class="btn btn-ghost" id="showLogin">Masuk</button><button class="btn btn-primary" id="showRegister">Daftar</button>';
      $('#collectionNav').classList.add('hidden');
      $('#creatorNav').classList.add('hidden');
      return;
    }
    area.innerHTML = `<span class="muted">${escapeHtml(currentUser.name)} · ${escapeHtml(currentUser.role)}</span><button class="btn btn-ghost" id="logoutBtn">Keluar</button>`;
    $('#collectionNav').classList.remove('hidden');
    $('#creatorNav').classList.toggle('hidden', currentUser.role !== 'creator');
  }

  function escapeHtml(value = '') {
    return String(value).replace(/[&<>"']/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
    }[char]));
  }

  function view(name) {
    ['catalog', 'collection', 'creator'].forEach((key) => {
      $(`#${key}View`).classList.toggle('hidden', key !== name);
    });
    if (name === 'catalog') loadCatalog();
    if (name === 'collection') loadCollection();
    if (name === 'creator') {
      if (currentUser?.role !== 'creator') {
        toast('Fitur ini hanya tersedia untuk creator.');
        view('catalog');
        return;
      }
      loadCreatorMedia();
    }
    window.scrollTo({ top: 250, behavior: 'smooth' });
  }

  function openAuth(mode) {
    authMode = mode;
    $('#authPanel').classList.remove('hidden');
    $('#authTitle').textContent = mode === 'login' ? 'Masuk' : 'Buat akun';
    $('#authSubmit').textContent = mode === 'login' ? 'Masuk' : 'Daftar';
    $('#nameField').classList.toggle('hidden', mode === 'login');
    $('#confirmField').classList.toggle('hidden', mode === 'login');
    $('#authSwitch').innerHTML = mode === 'login'
      ? 'Belum punya akun? <button type="button" class="text-btn" id="switchAuth">Daftar</button>'
      : 'Sudah punya akun? <button type="button" class="text-btn" id="switchAuth">Masuk</button>';
    $('#authError').textContent = '';
    $('#authForm').reset();
    $('#authPanel').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  async function submitAuth(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body = Object.fromEntries(form.entries());
    const endpoint = authMode === 'login' ? '/login' : '/register';
    $('#authError').textContent = '';
    try {
      const result = await withLoading(() => api(endpoint, { method: 'POST', body }), 'Menghubungkan ke server...');
      setToken(result.access_token);
      currentUser = result.user;
      updateAccount();
      $('#authPanel').classList.add('hidden');
      toast(authMode === 'login' ? 'Login berhasil.' : 'Pendaftaran berhasil.');
      view('catalog');
    } catch (error) {
      $('#authError').textContent = errorText(error);
    }
  }

  async function loadCurrentUser() {
    if (!token()) return;
    try {
      const result = await api('/me');
      currentUser = result.user;
    } catch (_) {
      setToken(null);
      currentUser = null;
    }
    updateAccount();
  }

  async function logout() {
    try {
      if (token()) await withLoading(() => api('/logout', { method: 'POST' }), 'Keluar dari akun...');
    } catch (error) {
      toast(errorText(error));
    } finally {
      setToken(null);
      currentUser = null;
      updateAccount();
      view('catalog');
      toast('Kamu sudah logout.');
    }
  }

  function mediaCard(item, mode = 'catalog') {
    const cover = item.cover_url
      ? `<img src="${escapeHtml(item.cover_url)}" alt="Cover ${escapeHtml(item.title)}" loading="lazy">`
      : `<span>${escapeHtml(item.type?.toUpperCase() || 'FP')}</span>`;
    const genres = Array.isArray(item.genres) ? item.genres : [];
    const detail = item.type === 'anime' ? `${item.episodes || '-'} episode`
      : item.type === 'drama' ? (item.premiered || 'Drama') : `${item.chapters || '-'} chapter`;
    let actions = '';
    if (mode === 'catalog' && currentUser) {
      actions = `<button class="btn btn-primary" data-action="save" data-id="${item.id}">Simpan</button>`;
    }
    if (mode === 'creator') {
      actions = `<button class="btn btn-ghost" data-action="edit" data-id="${item.id}">Edit</button><button class="btn btn-ghost" data-action="delete" data-id="${item.id}">Hapus</button>`;
    }
    return `<article class="media-card" data-media-id="${item.id}">
      <div class="cover">${cover}</div>
      <div class="card-body"><h3>${escapeHtml(item.title)}</h3>
        <div class="card-meta">${escapeHtml(item.type)} · ${escapeHtml(detail)} · ★ ${escapeHtml(item.score ?? '-')}</div>
        <div class="tags">${genres.map(g => `<span class="tag">${escapeHtml(g)}</span>`).join('')}</div>
        ${item.creator?.name ? `<p class="card-meta">Creator: ${escapeHtml(item.creator.name)}</p>` : ''}
        <div class="card-actions">${actions}</div>
      </div></article>`;
  }

  function renderGrid(selector, items, mode, emptyText) {
    const grid = $(selector);
    grid.innerHTML = items.length ? items.map(item => mediaCard(item, mode)).join('')
      : `<div class="empty">${emptyText}</div>`;
  }

  async function loadCatalog() {
    const grid = $('#catalogGrid');
    grid.innerHTML = '<div class="empty">Memuat katalog...</div>';
    $('#catalogMessage').textContent = '';
    try {
      const params = new URLSearchParams();
      if ($('#searchInput').value.trim()) params.set('search', $('#searchInput').value.trim());
      if ($('#typeFilter').value) params.set('type', $('#typeFilter').value);
      const result = await withLoading(() => api(`/media?${params}`), 'Memuat katalog...');
      renderGrid('#catalogGrid', result.data || [], 'catalog', 'Belum ada konten. Creator dapat menambahkan konten melalui Creator Studio.');
    } catch (error) {
      grid.innerHTML = `<div class="empty">${escapeHtml(errorText(error))}</div>`;
    }
  }

  async function loadCollection() {
    try {
      const result = await withLoading(() => api('/collection'), 'Memuat koleksi...');
      renderGrid('#collectionGrid', result.data || [], 'collection', 'Koleksimu masih kosong. Simpan konten dari katalog.');
    } catch (error) {
      $('#collectionGrid').innerHTML = `<div class="empty">${escapeHtml(errorText(error))}</div>`;
    }
  }

  async function loadCreatorMedia() {
    try {
      const result = await withLoading(() => api('/creator/media'), 'Memuat Creator Studio...');
      renderGrid('#creatorGrid', result.data || [], 'creator', 'Kamu belum membuat konten.');
    } catch (error) {
      $('#creatorGrid').innerHTML = `<div class="empty">${escapeHtml(errorText(error))}</div>`;
    }
  }

  async function saveMedia(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const id = values.get('media_id');
    const body = new FormData();
    ['title', 'type', 'score', 'episodes', 'premiered', 'chapters'].forEach(key => {
      const value = values.get(key);
      if (value !== null && value !== '') body.append(key, value);
    });
    values.get('genres').split(',').map(g => g.trim()).filter(Boolean)
      .forEach(genre => body.append('genres[]', genre));
    const cover = values.get('cover');
    if (cover && cover.size) body.append('cover', cover);
    if (id) body.append('_method', 'PATCH');

    $('#mediaError').textContent = '';
    try {
      await withLoading(() => api(id ? `/creator/media/${id}` : '/creator/media', {
        method: 'POST', body
      }), id ? 'Memperbarui konten...' : 'Mengunggah konten...');
      toast(id ? 'Konten berhasil diperbarui.' : 'Konten berhasil ditambahkan.');
      resetMediaForm();
      await Promise.all([loadCreatorMedia(), loadCatalog()]);
    } catch (error) {
      $('#mediaError').textContent = errorText(error);
    }
  }

  function resetMediaForm() {
    $('#mediaForm').reset();
    $('[name="media_id"]').value = '';
    $('#mediaFormTitle').textContent = 'Tambah konten';
    $('#saveMedia').textContent = 'Simpan konten';
    $('#cancelEdit').classList.add('hidden');
    updateTypeFields();
  }

  function updateTypeFields() {
    const type = $('#mediaType').value;
    $('#episodesField').classList.toggle('hidden', type !== 'anime');
    $('#premieredField').classList.toggle('hidden', type !== 'drama');
    $('#chaptersField').classList.toggle('hidden', type !== 'manga');
  }

  async function editMedia(id) {
    try {
      const result = await api(`/media/${id}`);
      const item = result.data || result;
      const form = $('#mediaForm');
      form.elements.media_id.value = item.id;
      form.elements.title.value = item.title || '';
      form.elements.type.value = item.type || 'anime';
      form.elements.genres.value = (item.genres || []).join(', ');
      form.elements.score.value = item.score ?? '';
      form.elements.episodes.value = item.episodes ?? '';
      form.elements.premiered.value = item.premiered ?? '';
      form.elements.chapters.value = item.chapters ?? '';
      $('#mediaFormTitle').textContent = 'Edit konten';
      $('#saveMedia').textContent = 'Simpan perubahan';
      $('#cancelEdit').classList.remove('hidden');
      updateTypeFields();
      $('#mediaForm').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
      toast(errorText(error));
    }
  }

  async function deleteMedia(id) {
    if (!confirm('Hapus konten ini?')) return;
    try {
      await withLoading(() => api(`/creator/media/${id}`, { method: 'DELETE' }), 'Menghapus konten...');
      toast('Konten berhasil dihapus.');
      await Promise.all([loadCreatorMedia(), loadCatalog()]);
    } catch (error) {
      toast(errorText(error));
    }
  }

  async function saveToCollection(id) {
    if (!currentUser) {
      openAuth('login');
      toast('Masuk terlebih dahulu untuk menyimpan konten.');
      return;
    }
    try {
      await withLoading(() => api('/collection', { method: 'POST', body: { media_id: id } }), 'Menyimpan ke koleksi...');
      toast('Konten masuk ke koleksimu.');
    } catch (error) {
      toast(errorText(error));
    }
  }

  document.addEventListener('click', (event) => {
    const viewButton = event.target.closest('[data-view]');
    if (viewButton) view(viewButton.dataset.view);
    if (event.target.id === 'showLogin') openAuth('login');
    if (event.target.id === 'showRegister') openAuth('register');
    if (event.target.id === 'switchAuth') openAuth(authMode === 'login' ? 'register' : 'login');
    if (event.target.id === 'closeAuth') $('#authPanel').classList.add('hidden');
    if (event.target.id === 'logoutBtn') logout();
    const action = event.target.closest('[data-action]');
    if (action) {
      const { action: name, id } = action.dataset;
      if (name === 'save') saveToCollection(id);
      if (name === 'edit') editMedia(id);
      if (name === 'delete') deleteMedia(id);
    }
  });

  $('#authForm').addEventListener('submit', submitAuth);
  $('#mediaForm').addEventListener('submit', saveMedia);
  $('#cancelEdit').addEventListener('click', resetMediaForm);
  $('#mediaType').addEventListener('change', updateTypeFields);
  $('#searchInput').addEventListener('input', debounce(loadCatalog, 350));
  $('#typeFilter').addEventListener('change', loadCatalog);

  function debounce(fn, delay) {
    let timer;
    return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), delay); };
  }

  (async function init() {
    await loadCurrentUser();
    updateTypeFields();
    await loadCatalog();
  })();
})();
