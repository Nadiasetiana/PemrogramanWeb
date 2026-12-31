const searchInput = document.querySelector("#search-input");
const mediaButtons = document.querySelectorAll(".media-button");
const auraButtons = document.querySelectorAll(".aura-button");
const loadingState = document.querySelector("#loading-state");
const errorState = document.querySelector("#error-state");
const errorMessage = document.querySelector("#error-message");
const retryButton = document.querySelector("#retry-button");
const mediaGrid = document.querySelector("#media-grid");
const emptyState = document.querySelector("#empty-state");
const resultsCount = document.querySelector("#results-count");

const API_URLS = {
    aniList: "https://graphql.anilist.co",
    tvMaze: "https://api.tvmaze.com/shows?page=0"
};
const ANILIST_QUERY = `
    query {
        anime: Page(perPage: 12) {
            media(type: ANIME, sort: POPULARITY_DESC) {
                id title { english romaji } genres averageScore episodes siteUrl coverImage { large }
            }
        }
        manga: Page(perPage: 12) {
            media(type: MANGA, sort: POPULARITY_DESC) {
                id title { english romaji } genres averageScore chapters siteUrl coverImage { large }
            }
        }
    }
`;
const mediaCache = { anime: null, manga: null, drama: null };
const AURA_GENRES = {
    energy: ["action", "adventure"],
    melancholy: ["drama", "romance"]
};
const HTML_ENTITIES = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
};
let mediaList = [];
let selectedMedia = "all";
let selectedAura = "all";
let isLoading = false;

// Fetch API dipakai untuk meminta data; timeout mencegah loading berlangsung tanpa batas.
async function fetchJSON(url, options = {}) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
        const response = await fetch(url, { ...options, signal: controller.signal });
        if (!response.ok) {
            const reason = response.status === 429
                ? "API membatasi permintaan (HTTP 429)."
                : `API membalas HTTP ${response.status}.`;
            throw new Error(reason);
        }
        return await response.json();
    } catch (error) {
        if (controller.signal.aborted) {
            throw new Error("Permintaan melewati batas waktu 10 detik.");
        }
        throw error;
    } finally {
        clearTimeout(timeoutId);
    }
}

function safeExternalURL(value) {
    try {
        const url = new URL(value);
        return ["https:", "http:"].includes(url.protocol) ? url.href : "";
    } catch {
        return "";
    }
}

function normalizeGenres(genres) {
    return Array.isArray(genres)
        ? genres.filter((genre) => typeof genre === "string")
        : [];
}

function hasAuraGenre(genres, aura) {
    return genres.some((genre) => AURA_GENRES[aura].includes(genre.toLowerCase()));
}

function normalizeAniList(item, type) {
    if (!item || !Number.isFinite(item.id)) return null;

    const title = item.title?.english || item.title?.romaji;
    const genres = normalizeGenres(item.genres);
    const count = type === "anime" ? item.episodes : item.chapters;
    const countName = type === "anime" ? "episode" : "chapter";

    return {
        id: `${type}-${item.id}`,
        type,
        title: typeof title === "string" && title.trim() ? title : "Judul belum tersedia",
        image: safeExternalURL(item.coverImage?.large),
        genres,
        score: Number.isFinite(item.averageScore)
            ? `${(item.averageScore / 10).toFixed(1)}/10`
            : null,
        detail: Number.isFinite(count)
            ? `${count} ${countName}`
            : `Jumlah ${countName} belum tersedia`,
        url: safeExternalURL(item.siteUrl),
        energy: hasAuraGenre(genres, "energy"),
        melancholy: hasAuraGenre(genres, "melancholy"),
        binge: Number.isFinite(count) && count >= (type === "anime" ? 24 : 50)
    };
}

function normalizeDrama(item) {
    if (!item || !Number.isFinite(item.id)) return null;

    const genres = normalizeGenres(item.genres);
    const image = item.image?.original || item.image?.medium;

    return {
        id: `drama-${item.id}`,
        type: "drama",
        title: typeof item.name === "string" && item.name.trim()
            ? item.name
            : "Judul belum tersedia",
        image: safeExternalURL(image),
        genres,
        score: Number.isFinite(item.rating?.average)
            ? `${item.rating.average.toFixed(1)}/10`
            : null,
        detail: item.premiered
            ? `Tayang sejak ${item.premiered}`
            : `Status: ${item.status || "Belum diketahui"}`,
        url: safeExternalURL(item.url),
        energy: hasAuraGenre(genres, "energy"),
        melancholy: hasAuraGenre(genres, "melancholy"),
        // Daftar TVmaze tidak menyertakan total episode, jadi tidak menebak Binge Mode.
        binge: false
    };
}

// Anime dan manga diambil dalam satu request AniList; drama dimuat bersamaan dari TVmaze.
async function loadAniList() {
    const result = await fetchJSON(API_URLS.aniList, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ query: ANILIST_QUERY })
    });

    if (result.errors?.length) {
        throw new Error(result.errors.map((error) => error.message).join("; "));
    }

    const anime = result.data?.anime?.media;
    const manga = result.data?.manga?.media;
    if (!Array.isArray(anime) || !Array.isArray(manga)) {
        throw new Error("Format data anime/manga dari AniList tidak sesuai.");
    }

    mediaCache.anime = anime.map((item) => normalizeAniList(item, "anime")).filter(Boolean);
    mediaCache.manga = manga.map((item) => normalizeAniList(item, "manga")).filter(Boolean);
    updateMediaList();
    renderMedia();
}

async function loadDrama() {
    const result = await fetchJSON(API_URLS.tvMaze);
    if (!Array.isArray(result)) {
        throw new Error("Format data drama dari TVmaze tidak sesuai.");
    }

    mediaCache.drama = result.slice(0, 12)
        .map(normalizeDrama)
        .filter(Boolean);
    updateMediaList();
    renderMedia();
}

function updateMediaList() {
    mediaList = Object.values(mediaCache).flatMap((items) =>
        Array.isArray(items) ? items : []
    );
}

function getErrorDescription(error) {
    if (error.message.includes("timeout")) return error.message;
    if (error.message.includes("429")) return error.message;
    if (error instanceof TypeError) {
        return "Jaringan atau akses CORS bermasalah. Periksa koneksi internet.";
    }
    return error.message;
}

async function fetchMedia() {
    if (isLoading) return;
    const requests = [];

    if (!Array.isArray(mediaCache.anime) || !Array.isArray(mediaCache.manga)) {
        requests.push({
            name: "Anime & Manga (AniList)",
            load: loadAniList
        });
    }
    if (!Array.isArray(mediaCache.drama)) {
        requests.push({
            name: "Drama (TVmaze)",
            load: loadDrama
        });
    }

    if (requests.length === 0) {
        renderMedia();
        return;
    }

    // Tampilkan indikator selama sumber data yang belum ada sedang dimuat.
    isLoading = true;
    loadingState.classList.remove("hidden");
    errorState.classList.add("hidden");
    emptyState.classList.add("hidden");
    retryButton.disabled = true;
    resultsCount.textContent = mediaList.length
        ? `Menampilkan ${filterMedia().length} dari ${mediaList.length} media yang berhasil dimuat.`
        : "";

    const failedSources = [];
    await Promise.all(requests.map(async ({ name, load }) => {
        try {
            await load();
        } catch (error) {
            // Sumber yang gagal dilaporkan; data dari sumber yang berhasil tetap ditampilkan.
            failedSources.push(`${name}: ${getErrorDescription(error)}`);
            console.error(`${name} gagal dimuat:`, error);
        }
    }));

    isLoading = false;
    loadingState.classList.add("hidden");
    retryButton.disabled = false;
    renderMedia();

    if (failedSources.length) {
        errorMessage.textContent =
            `Sebagian data belum berhasil dimuat: ${failedSources.join(" · ")} Data dari kategori lain tetap tersedia.`;
        errorState.classList.remove("hidden");
    }
}

// Search/filter sederhana: filter() menggabungkan judul, kategori, dan Aura.
function filterMedia() {
    const keyword = searchInput.value.trim().toLowerCase();

    return mediaList.filter((item) => {
        const matchesSearch = item.title.toLowerCase().includes(keyword);
        const matchesCategory = selectedMedia === "all" || item.type === selectedMedia;
        const matchesAura = selectedAura === "all" || item[selectedAura];

        return matchesSearch && matchesCategory && matchesAura;
    });
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => HTML_ENTITIES[character]);
}

function renderMedia() {
    const filteredMedia = filterMedia();
    const labels = {
        anime: "Anime",
        manga: "Manga",
        drama: "Drama"
    };

    mediaGrid.innerHTML = filteredMedia.map((item) => {
        const imageHTML = item.image
            ? `<img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.title)}" class="w-full h-64 object-cover" loading="lazy">`
            : `<div class="w-full h-64 flex items-center justify-center bg-slate-800 text-emerald-200">Gambar tidak tersedia</div>`;
        const genreText = item.genres.length
            ? item.genres.join(", ")
            : "Genre belum tersedia";

        return `
            <article class="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden flex flex-col">
                ${imageHTML}
                <div class="p-5 flex flex-col flex-1">
                    <p class="text-emerald-200 text-sm font-semibold mb-2">${labels[item.type]}</p>
                    <h2 class="text-xl font-bold mb-3">${escapeHTML(item.title)}</h2>
                    <p class="text-slate-300 text-sm mb-2">Genre: ${escapeHTML(genreText)}</p>
                    <p class="text-slate-300 text-sm mb-2">Skor: ${escapeHTML(item.score ?? "Belum tersedia")}</p>
                    <p class="text-slate-300 text-sm mb-4">${escapeHTML(item.detail)}</p>
                </div>
            </article>`;
    }).join("");

    const hasLoadedCategory = Object.values(mediaCache).some(Array.isArray);
    if (hasLoadedCategory) {
        resultsCount.textContent =
            `Menampilkan ${filteredMedia.length} dari ${mediaList.length} media yang berhasil dimuat.`;
    }
    emptyState.classList.toggle(
        "hidden",
        !hasLoadedCategory || isLoading || filteredMedia.length > 0
    );
}

// ===== Event handling: input untuk search, click untuk filter, dan click untuk retry =====
function updateButtonState(buttons, selectedButton) {
    buttons.forEach((button) => {
        const active = button === selectedButton;
        button.setAttribute("aria-pressed", String(active));
        button.classList.toggle("bg-pink-600", active);
        button.classList.toggle("bg-slate-800", !active);
    });
}

function bindFilterButtons(buttons, dataKey, onSelect) {
    buttons.forEach((button) => {
        button.addEventListener("click", () => {
            onSelect(button.dataset[dataKey]);
            updateButtonState(buttons, button);
            renderMedia();
        });
    });
}

// Event input menjalankan pencarian langsung setiap kali teks berubah.
searchInput.addEventListener("input", renderMedia);
bindFilterButtons(mediaButtons, "media", (value) => { selectedMedia = value; });
bindFilterButtons(auraButtons, "aura", (value) => { selectedAura = value; });

// Event click retry hanya meminta ulang sumber yang sebelumnya gagal dimuat.
retryButton.addEventListener("click", fetchMedia);
const initialMedia = new URLSearchParams(window.location.search).get("media");
if (["anime", "manga", "drama"].includes(initialMedia)) {
    selectedMedia = initialMedia;
    const activeButton = [...mediaButtons].find((button) => button.dataset.media === initialMedia);
    if (activeButton) updateButtonState(mediaButtons, activeButton);
}

fetchMedia();