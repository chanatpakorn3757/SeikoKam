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
    document.getElementById('themeLabel').textContent = t.label;
    localStorage.setItem('seiko_labs_theme', t.id);
  }

  document.getElementById('themeBtn').addEventListener('click', () => {
    currentThemeIdx = (currentThemeIdx + 1) % themes.length;
    applyTheme(currentThemeIdx);
  });
  applyTheme(currentThemeIdx);

  // ==========================================
  // 2. ระบบค้นหา (Search) และกรองหมวดหมู่ (Filter)
  // ==========================================
  const searchInput = document.getElementById('moduleSearchInput');
  const filterPills = document.querySelectorAll('.f-pill');
  const sections = document.querySelectorAll('.portal-section');
  const emptySearchMsg = document.getElementById('emptySearchMsg');

  let activeCategory = 'all';

  function filterModules() {
    const keyword = searchInput.value.trim().toLowerCase();
    let totalVisibleCards = 0;

    sections.forEach(sec => {
      const secCat = sec.dataset.section;
      const catMatch = (activeCategory === 'all' || activeCategory === secCat);

      if (!catMatch) {
        sec.classList.add('hidden');
        return;
      }

      const cards = sec.querySelectorAll('.module-card');
      let sectionVisibleCount = 0;

      cards.forEach(card => {
        const text = card.textContent.toLowerCase();
        const isMatch = text.includes(keyword);
        card.classList.toggle('hidden', !isMatch);
        if (isMatch) {
          sectionVisibleCount++;
          totalVisibleCards++;
        }
      });

      sec.classList.toggle('hidden', sectionVisibleCount === 0);
    });

    emptySearchMsg.classList.toggle('hidden', totalVisibleCards > 0);
  }

  searchInput.addEventListener('input', filterModules);

  filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      filterPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      activeCategory = pill.dataset.cat;
      filterModules();
    });
  });
});
