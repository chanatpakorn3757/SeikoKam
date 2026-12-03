document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  // 1. ซิงก์ธีมหลักและเฉดสีทั้งหมดร่วมกับ SEIKO KAMINARI
  // ==========================================
  const baseThemes = {
    abyssal:  { label: 'ABYSSAL',   defaultHex: '#38bdf8' },
    phosphor: { label: 'PHOSPHOR',  defaultHex: '#4ade80' },
    amber:    { label: 'AMBER CRT', defaultHex: '#fbbf24' },
    titanium: { label: 'TITANIUM',  defaultHex: '#0284c7' }
  };

  const themeOrder = ['abyssal', 'phosphor', 'amber', 'titanium'];

  const colorNameCatalog = [
    { name: 'Sky Blue',    hex: '#38bdf8' },
    { name: 'Cobalt',      hex: '#3b82f6' },
    { name: 'Indigo',      hex: '#818cf8' },
    { name: 'Violet',      hex: '#a78bfa' },
    { name: 'Fuchsia',     hex: '#e879f9' },
    { name: 'Rose Pink',   hex: '#f472b6' },
    { name: 'Coral Red',   hex: '#f87171' },
    { name: 'Orange',      hex: '#fb923c' },
    { name: 'Amber Gold',  hex: '#fbbf24' },
    { name: 'Lime',        hex: '#a3e635' },
    { name: 'Emerald',     hex: '#4ade80' },
    { name: 'Teal Cyan',   hex: '#2dd4bf' },
    { name: 'Deep Cobalt', hex: '#0284c7' }
  ];

  let activeThemeId = localStorage.getItem('seiko_labs_theme') || 'abyssal';
  if (!baseThemes[activeThemeId]) activeThemeId = 'abyssal';

  let activeAccentHex = localStorage.getItem('seiko_custom_accent') || baseThemes[activeThemeId].defaultHex;

  function hexToRgb(hex) {
    const clean = hex.replace('#', '');
    const bigint = parseInt(clean, 16);
    return {
      r: (bigint >> 16) & 255,
      g: (bigint >> 8) & 255,
      b: bigint & 255
    };
  }

  function getShadeNameFromCatalog(targetHex) {
    const cleanTarget = targetHex.toLowerCase();
    const exact = colorNameCatalog.find(c => c.hex.toLowerCase() === cleanTarget);
    if (exact) return exact.name;

    const tRgb = hexToRgb(cleanTarget);
    let nearestName = 'Custom Shade';
    let minDistance = Infinity;

    colorNameCatalog.forEach(item => {
      const cRgb = hexToRgb(item.hex);
      const dist = Math.hypot(tRgb.r - cRgb.r, tRgb.g - cRgb.g, tRgb.b - cRgb.b);
      if (dist < minDistance) {
        minDistance = dist;
        nearestName = item.name;
      }
    });

    return nearestName;
  }

  function applySyncedTheme(themeId, customHex) {
    activeThemeId = themeId;
    activeAccentHex = customHex.toLowerCase();

    const root = document.documentElement;
    root.setAttribute('data-theme', activeThemeId);

    const { r, g, b } = hexToRgb(activeAccentHex);
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    const contrastText = brightness > 145 ? '#03060e' : '#ffffff';

    root.style.setProperty('--accent', activeAccentHex);
    root.style.setProperty('--accent-contrast', contrastText);
    root.style.setProperty('--accent-soft', `rgba(${r}, ${g}, ${b}, 0.16)`);
    root.style.setProperty('--border-strong', `rgba(${r}, ${g}, ${b}, 0.58)`);

    localStorage.setItem('seiko_labs_theme', activeThemeId);
    localStorage.setItem('seiko_custom_accent', activeAccentHex);

    const upperHex = activeAccentHex.toUpperCase();
    const shadeTitle = getShadeNameFromCatalog(activeAccentHex).toUpperCase();

    document.getElementById('themeLabel').textContent = shadeTitle;
    const syncReadout = document.getElementById('syncShadeReadout');
    if (syncReadout) {
      syncReadout.textContent = `${shadeTitle} (${upperHex})`;
    }
  }

  // กดปุ่มบน Header เพื่อสลับ 4 ธีมหลัก (หรือกลับไปตั้งเฉดสีละเอียดได้ที่ Seiko Kaminari)
  document.getElementById('themeBtn').addEventListener('click', () => {
    const nextIdx = (themeOrder.indexOf(activeThemeId) + 1) % themeOrder.length;
    const nextTheme = themeOrder[nextIdx];
    applySyncedTheme(nextTheme, baseThemes[nextTheme].defaultHex);
  });

  applySyncedTheme(activeThemeId, activeAccentHex);

  // ==========================================
  // 2. ระบบกรองหมวดหมู่วิชา & ค้นหาบทเรียนแบบ Real-Time
  // ==========================================
  let activeCategory = 'all';
  const filterBtns = document.querySelectorAll('.f-pill');
  const portalSections = document.querySelectorAll('.portal-section');
  const searchInput = document.getElementById('moduleSearchInput');

  function filterModules() {
    const query = searchInput.value.trim().toLowerCase();

    portalSections.forEach(sec => {
      const secCat = sec.dataset.section;
      const matchesCat = activeCategory === 'all' || activeCategory === secCat;

      if (!matchesCat) {
        sec.style.display = 'none';
        return;
      }

      let visibleCount = 0;
      sec.querySelectorAll('.module-card').forEach(card => {
        const text = (card.dataset.search + ' ' + card.textContent).toLowerCase();
        const isMatch = query === '' || text.includes(query);
        card.style.display = isMatch ? '' : 'none';
        if (isMatch) visibleCount++;
      });

      sec.style.display = visibleCount > 0 ? '' : 'none';
    });
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.dataset.cat;
      filterModules();
    });
  });

  searchInput.addEventListener('input', filterModules);
});
