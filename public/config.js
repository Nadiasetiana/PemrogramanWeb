// Konfigurasi terpusat API. Karena frontend disajikan Laravel yang sama,
// gunakan origin server aktif dan tidak perlu mengubah URL di banyak file.
window.FLIPPLAY_CONFIG = {
  API_BASE_URL: `${window.location.origin}/api`
};
