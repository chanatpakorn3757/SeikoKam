document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  // 1. ระบบเปลี่ยน THEME ร่วมกันทั้งเครือข่าย SEIKO
  // ==========================================
  const themes = [
    { id: 'abyssal',  label: 'ABYSSAL' },
    { id: 'phosphor', label: 'PHOSPHOR' },
    { id: 'amber',    label: 'AMBER CRT' },
    { id: 'titanium', label: 'TITANIUM' }
  ];

  let currentThemeIdx = 0;
  const savedThemeId = localStorage.getItem('seiko_labs_theme');
  if (savedThemeId) {
    const idx = themes.findIndex(t => t.id === savedThemeId);
    if (idx !== -1) currentThemeIdx = idx;
  }

  function applyTheme(idx) {
    const t = themes[idx];
    document.documentElement.setAttribute('data-theme', t.id);
    const labelEl = document.getElementById('themeLabel');
    if (labelEl) labelEl.textContent = t.label;
    localStorage.setItem('seiko_labs_theme', t.id);
  }

  document.getElementById('themeBtn').addEventListener('click', () => {
    currentThemeIdx = (currentThemeIdx + 1) % themes.length;
    applyTheme(currentThemeIdx);
  });
  applyTheme(currentThemeIdx);

  // ==========================================
  // 2. ระบบกรองตามรายวิชา & ค้นหา
  // ==========================================
  const facTabs = document.querySelectorAll('.fac-tab');
  const facSections = document.querySelectorAll('.faculty-section');
  const searchInput = document.getElementById('globalSearchInput');
  const emptySearchMsg = document.getElementById('emptySearchMsg');

  let selectedFaculty = 'all';

  function filterNetwork() {
    const query = searchInput.value.trim().toLowerCase();
    let visibleSections = 0;

    facSections.forEach(sec => {
      const facMatch = selectedFaculty === 'all' || sec.dataset.faculty === selectedFaculty;
      if (!facMatch) {
        sec.classList.add('hidden');
        return;
      }

      if (!query) {
        sec.classList.remove('hidden');
        sec.querySelectorAll('.module-card, .featured-portal-card').forEach(c => c.classList.remove('hidden'));
        visibleSections++;
        return;
      }

      const cards = sec.querySelectorAll('.module-card, .featured-portal-card');
      let anyCardMatch = false;

      cards.forEach(card => {
        const text = (card.textContent + ' ' + (card.dataset.keywords || '')).toLowerCase();
        const match = text.includes(query);
        card.classList.toggle('hidden', !match);
        if (match) anyCardMatch = true;
      });

      sec.classList.toggle('hidden', !anyCardMatch);
      if (anyCardMatch) visibleSections++;
    });

    emptySearchMsg.classList.toggle('hidden', visibleSections > 0);
  }

  facTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      facTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      selectedFaculty = tab.dataset.faculty;
      filterNetwork();
    });
  });

  searchInput.addEventListener('input', filterNetwork);
});
