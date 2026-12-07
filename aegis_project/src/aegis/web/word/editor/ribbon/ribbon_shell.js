// ==========================================================================
// WORD/RIBBON/RIBBON_SHELL.JS — ИКОНКИ, КОНТРОЛЛЕР ВКЛАДОК И РЕЕСТР СТИЛЕЙ
// ==========================================================================

window.AEGIS_RIBBON_SCHEMA = window.AEGIS_RIBBON_SCHEMA || {};
window.AEGIS_RIBBON_MENUS = window.AEGIS_RIBBON_MENUS || {};

window.RB_ICONS = {
    paste: '<svg viewBox="0 0 24 24"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/></svg>',
    cut: '<svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg>',
    copy: '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    brush: '<svg viewBox="0 0 24 24"><path d="M18.37 2.63 14 7l-1.59-1.59a2 2 0 0 0-2.82 0L8 7l9 9 1.59-1.59a2 2 0 0 0 0-2.82L17 10l4.37-4.37a2.12 2.12 0 1 0-3-3Z"/><path d="M9 8c-2 3-4 3.5-7 4l8 10c2-1 6-5 6-7"/></svg>',
    ul: '<svg viewBox="0 0 24 24"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg>',
    ol: '<svg viewBox="0 0 24 24"><line x1="10" y1="6" x2="21" y2="6"/><line x1="10" y1="12" x2="21" y2="12"/><line x1="10" y1="18" x2="21" y2="18"/><path d="M4 6h1v4"/><path d="M4 10h2"/><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/></svg>',
    outdent: '<svg viewBox="0 0 24 24"><polyline points="7 8 3 12 7 16"/><line x1="21" y1="12" x2="11" y2="12"/><line x1="21" y1="6" x2="11" y2="6"/><line x1="21" y1="18" x2="11" y2="18"/></svg>',
    indent: '<svg viewBox="0 0 24 24"><polyline points="3 8 7 12 3 16"/><line x1="21" y1="12" x2="11" y2="12"/><line x1="21" y1="6" x2="11" y2="6"/><line x1="21" y1="18" x2="11" y2="18"/></svg>',
    alignL: '<svg viewBox="0 0 24 24"><line x1="17" y1="10" x2="3" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="17" y1="18" x2="3" y2="18"/></svg>',
    alignC: '<svg viewBox="0 0 24 24"><line x1="18" y1="10" x2="6" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="18" y1="18" x2="6" y2="18"/></svg>',
    alignR: '<svg viewBox="0 0 24 24"><line x1="21" y1="10" x2="7" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="21" y1="18" x2="7" y2="18"/></svg>',
    alignJ: '<svg viewBox="0 0 24 24"><line x1="21" y1="10" x2="3" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="21" y1="18" x2="3" y2="18"/></svg>',
    spacing: '<svg viewBox="0 0 24 24"><polyline points="6 9 3 6 6 3"/><polyline points="6 21 3 18 6 15"/><line x1="3" y1="6" x2="3" y2="18"/><line x1="11" y1="6" x2="21" y2="6"/><line x1="11" y1="12" x2="21" y2="12"/><line x1="11" y1="18" x2="21" y2="18"/></svg>',
    border: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="1"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="12" y1="3" x2="12" y2="21"/></svg>',
    find: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    replace: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6"/><path d="M20 4 12 12"/><path d="M4 20h16"/><path d="M4 14h6"/></svg>',
    page: '<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
    pageBreak: '<svg viewBox="0 0 24 24"><path d="M5 4h14v5H5z"/><path d="M5 15h14v5H5z"/><line x1="2" y1="12" x2="22" y2="12" stroke-dasharray="3 3"/></svg>',
    table: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/></svg>',
    image: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>',
    shapes: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="8" height="8" rx="1"/><circle cx="17.5" cy="7.5" r="4"/><polygon points="12 14 19 21 5 21"/></svg>',
    chart: '<svg viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/></svg>',
    header: '<svg viewBox="0 0 24 24"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="7" y1="6" x2="17" y2="6"/><line x1="7" y1="18" x2="17" y2="18"/></svg>',
    textBox: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><polyline points="9 9 15 9"/><line x1="12" y1="9" x2="12" y2="15"/></svg>',
    toc: '<svg viewBox="0 0 24 24"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="4" y2="6"/><line x1="3" y1="12" x2="4" y2="12"/><line x1="3" y1="18" x2="4" y2="18"/></svg>',
    link: '<svg viewBox="0 0 24 24"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    comment: '<svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    track: '<svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    ruler: '<svg viewBox="0 0 24 24"><path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/></svg>',
    hilite: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/></svg>',
    dropcap: '<svg viewBox="0 0 24 24"><path d="M4 18V6h5a3 3 0 0 1 0 6H4"/><line x1="14" y1="6" x2="21" y2="6"/><line x1="14" y1="12" x2="21" y2="12"/><line x1="4" y1="18" x2="21" y2="18"/></svg>',
    columns: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="12" y1="3" x2="12" y2="21"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    sigma: '<svg viewBox="0 0 24 24"><path d="M18 7V4H6l6 8-6 8h12v-3"/></svg>',
    hand: '<svg viewBox="0 0 24 24"><path d="M18 11V6a2 2 0 0 0-4 0v4"/><path d="M14 10V4a2 2 0 0 0-4 0v6"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg>',
    zoomFit: '<svg viewBox="0 0 24 24"><path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/></svg>',
    speaker: '<svg viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    mail: '<svg viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="22,6 12,13 2,6"/></svg>',
    layers: '<svg viewBox="0 0 24 24"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    help: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    star: '<svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    check: '<svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>',
    close: '<svg viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    calendar: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    rotate: '<svg viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>',
    compare: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="18" rx="1"/><rect x="14" y="3" width="7" height="18" rx="1"/></svg>',
    multilist: '<svg viewBox="0 0 24 24"><line x1="9" y1="6" x2="21" y2="6"/><line x1="12" y1="12" x2="21" y2="12"/><line x1="15" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1.2"/><circle cx="7" cy="12" r="1.2"/><circle cx="10" cy="18" r="1.2"/></svg>',
    bucket: '<svg viewBox="0 0 24 24"><path d="m19 11-8-8-8.6 8.6a2 2 0 0 0 0 2.8l5.2 5.2c.8.8 2 .8 2.8 0L19 11Z"/><path d="m5 2 5 5"/><path d="M2 13h15"/><path d="M22 20a2 2 0 1 1-4 0c0-1.6 1.7-2.4 2-4 .3 1.6 2 2.4 2 4Z"/></svg>',
    clearFmt: '<svg viewBox="0 0 24 24"><path d="M4 17L9 5l5 12"/><line x1="6" y1="13" x2="12" y2="13"/><path d="m14.5 19.5 5-5-3.5-3.5-5 5 2 3.5h1.5Z"/></svg>',
    ai: '<svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>'
};
window.AEGIS_RIBBON_UI = {
    activeTab: 'home',
    locks: { canUndo: false, canRedo: false, hasSelection: false, readOnly: false },
    syncLocks(newLocks) {
        Object.assign(this.locks, newLocks || {});
        const host = document.getElementById('wordRibbonPanelsHost');
        if (!host) return;
        host.querySelectorAll('[data-lock]').forEach(btn => {
            const req = btn.dataset.lock;
            const locked = (req === 'selection' && !this.locks.hasSelection) || (req === 'edit' && this.locks.readOnly);
            btn.disabled = locked;
            btn.classList.toggle('is-locked', locked);
        });
    },
    updateContextTabs({ inTable, inObject }) {
        const tblTab = document.getElementById('ctxTabTable');
        const objTab = document.getElementById('ctxTabObject');
        if (tblTab) tblTab.style.display = inTable ? 'inline-flex' : 'none';
        if (objTab) objTab.style.display = inObject ? 'inline-flex' : 'none';
        if (!inTable && this.activeTab === 'tableTools') this.switchTab('home');
        if (!inObject && this.activeTab === 'objectTools') this.switchTab('home');
    },
    switchTab(tabKey) {
        this.activeTab = tabKey;
        document.querySelectorAll('.ribbon-tab-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.ribbonTab === tabKey));
        window.renderAegisRibbonTab(tabKey);
    }
};

window.AEGIS_DEFAULT_STYLES = Array.of(
    { id: 'normal', name: 'Обычный', parentId: '', tag: 'p', font: 'Calibri', size: 11, bold: false, italic: false, color: '#111111', align: 'left', indent: 0, lineHeight: '1.15', spaceAfter: 8, builtin: true },
    { id: 'noSpacing', name: 'Без интервала', parentId: 'normal', tag: 'p', font: 'Calibri', size: 11, bold: false, italic: false, color: '#111111', align: 'left', indent: 0, lineHeight: '1.0', spaceAfter: 0, builtin: true },
    { id: 'title', name: 'Название', parentId: 'normal', tag: 'h1', font: 'Calibri Light', size: 26, bold: false, italic: false, color: '#111111', align: 'left', indent: 0, lineHeight: '1.1', spaceAfter: 12, builtin: true },
    { id: 'subtitle', name: 'Подзаголовок', parentId: 'normal', tag: 'p', font: 'Calibri', size: 14, bold: false, italic: true, color: '#595959', align: 'left', indent: 0, lineHeight: '1.15', spaceAfter: 10, builtin: true },
    { id: 'h1', name: 'Заголовок 1', parentId: 'normal', tag: 'h1', font: 'Calibri Light', size: 16, bold: true, italic: false, color: '#2F5496', align: 'left', indent: 0, lineHeight: '1.2', spaceAfter: 6, builtin: true },
    { id: 'h2', name: 'Заголовок 2', parentId: 'h1', tag: 'h2', font: 'Calibri Light', size: 13, bold: true, italic: false, color: '#2F5496', align: 'left', indent: 0, lineHeight: '1.2', spaceAfter: 4, builtin: true },
    { id: 'h3', name: 'Заголовок 3', parentId: 'h2', tag: 'h3', font: 'Calibri', size: 12, bold: true, italic: false, color: '#1F3763', align: 'left', indent: 0, lineHeight: '1.2', spaceAfter: 4, builtin: true },
    { id: 'quote', name: 'Цитата', parentId: 'normal', tag: 'blockquote', font: 'Calibri', size: 11, bold: false, italic: true, color: '#404040', align: 'left', indent: 0.8, lineHeight: '1.15', spaceAfter: 8, builtin: true },
    { id: 'intenseQuote', name: 'Выделенная цитата', parentId: 'quote', tag: 'blockquote', font: 'Calibri', size: 11, bold: true, italic: true, color: '#2F5496', align: 'center', indent: 1.0, lineHeight: '1.15', spaceAfter: 10, builtin: true }
);

window.getAegisStyles = function() {
    try {
        const saved = JSON.parse(localStorage.getItem('aegis_doc_styles_v1') || 'null');
        if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch (e) {}
    return JSON.parse(JSON.stringify(window.AEGIS_DEFAULT_STYLES));
};

window.saveAegisStyles = function(list) {
    try { localStorage.setItem('aegis_doc_styles_v1', JSON.stringify(list)); } catch (e) {}
};
window.AEGIS_TOOLTIPS = {
    paste: Array.of('Вставить (Ctrl+V)', 'Вставляет скопированный текст или картинку в место курсора.'),
    cut: Array.of('Вырезать (Ctrl+X)', 'Удаляет выделенный фрагмент со страницы и помещает его в буфер обмена.'),
    copy: Array.of('Копировать (Ctrl+C)', 'Копирует выделенный фрагмент в буфер обмена без удаления.'),
    formatPainter: Array.of('Формат по образцу', 'Копирует шрифт, цвет и размер с выделенного слова.'),
    bold: Array.of('Полужирный (Ctrl+B)', 'Делает выделенный текст жирным.'),
    italic: Array.of('Курсив (Ctrl+I)', 'Наклоняет буквы вправо.'),
    underline: Array.of('Подчёркнутый (Ctrl+U)', 'Проводит линию под текстом. Нажмите ▾ для выбора стиля линии.'),
    strikeThrough: Array.of('Зачёркнутый', 'Перечёркивает текст горизонтальной чертой.'),
    subscript: Array.of('Подстрочный знак', 'Опускает символы ниже строки (H₂O).'),
    superscript: Array.of('Надстрочный знак', 'Поднимает символы выше строки (м²).'),
    hilite: Array.of('Цвет выделения (Маркер)', 'Подсвечивает фон за выделенным текстом.'),
    fore: Array.of('Цвет текста', 'Изменяет цвет букв. Нажмите ▾ для выбора оттенка темы.'),
    shade: Array.of('Заливка абзаца', 'Заливает фон за выбранным абзацем.'),
    caseUpper: Array.of('Регистр символов (Аа)', 'Меняет регистр выделенного текста.'),
    removeFormat: Array.of('Очистить форматирование', 'Сбрасывает оформление выделенного текста до стандартного вида.'),
    togglePilcrow: Array.of('Отобразить все знаки (¶)', 'Показывает скрытые символы конца абзаца (¶) и разрывы листов.'),
    insertTable: Array.of('Вставить таблицу', 'Откройте сетку ячеек и выберите размер таблицы.')
};

window.initRibbonRichTooltips = function() {
    let tip = document.getElementById('wordRichTooltip');
    if (!tip) {
        tip = Object.assign(document.createElement('div'), { id: 'wordRichTooltip', className: 'word-rich-tooltip' });
        tip.innerHTML = '<div class="word-tt-title" id="wordTtTitle"></div><div class="word-tt-desc" id="wordTtDesc"></div>';
        document.body.appendChild(tip);
    }
    let titleTimer = null, descTimer = null, activeTarget = null;
    const hideTip = () => {
        clearTimeout(titleTimer); clearTimeout(descTimer);
        activeTarget = null; tip.style.display = 'none'; tip.classList.remove('show-desc');
    };
    document.addEventListener('mouseover', (e) => {
        const target = e.target.closest('[data-tip]');
        if (!target || target === activeTarget) return;
        const cleanTitle = target.textContent.trim().replace('▾', '').trim() || 'Команда';
        const info = window.AEGIS_TOOLTIPS[target.dataset.tip] || Array.of(cleanTitle, 'Инструмент редактирования документа A.E.G.I.S.');
        hideTip();
        activeTarget = target;
        document.getElementById('wordTtTitle').textContent = info.at(0);
        document.getElementById('wordTtDesc').textContent = info.at(1);
        const rect = target.getBoundingClientRect();
        tip.style.left = Math.min(window.innerWidth - 265, Math.max(8, rect.left)) + 'px';
        tip.style.top = (rect.bottom + 6) + 'px';
        titleTimer = setTimeout(() => { if (activeTarget === target) tip.style.display = 'block'; }, 700);
        descTimer = setTimeout(() => { if (activeTarget === target) tip.classList.add('show-desc'); }, 3000);
    });
    document.addEventListener('mouseout', (e) => {
        const target = e.target.closest('[data-tip]');
        if (target && !target.contains(e.relatedTarget)) hideTip();
    });
    document.addEventListener('mousedown', hideTip);
};

window.closeAllRibbonPopups = function() {
    document.querySelectorAll('.rb-color-popover, .rb-dropdown-menu, .rb-font-dropdown, .table-grid-popover').forEach(el => el.remove());
};

window.bindPopupAutoClose = function(pop, anchorBtn) {
    const cleanup = () => {
        pop.remove();
        document.removeEventListener('click', onDocClick);
        document.removeEventListener('mousemove', onMouseFar);
        window.removeEventListener('blur', cleanup);
    };
    const onDocClick = (e) => { if (!pop.contains(e.target) && !anchorBtn.contains(e.target)) cleanup(); };
    const onMouseFar = (e) => {
        const r = pop.getBoundingClientRect();
        const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right);
        const dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom);
        if (Math.hypot(dx, dy) > 240) cleanup();
    };
    setTimeout(() => {
        document.addEventListener('click', onDocClick);
        document.addEventListener('mousemove', onMouseFar);
        window.addEventListener('blur', cleanup);
    }, 10);
};
window.openColorPalettePopover = function(mode, anchorBtn, onPick) {
    const existing = document.querySelector('.rb-color-popover[data-mode="' + mode + '"]');
    window.closeAllRibbonPopups();
    if (existing) return;
    const pop = Object.assign(document.createElement('div'), { className: 'rb-color-popover' });
    pop.dataset.mode = mode;
    const rect = anchorBtn.getBoundingClientRect();
    pop.style.left = Math.min(window.innerWidth - 260, rect.left) + 'px';
    pop.style.top = (rect.bottom + 5) + 'px';

    const themeColors = Array.of(
        '#FFFFFF', '#000000', '#E7E6E6', '#44546A', '#4472C4', '#ED7D31', '#A5A5A5', '#FFC000', '#5B9BD5', '#70AD47',
        '#F2F2F2', '#7F7F7F', '#D0CECE', '#D6DCE4', '#D9E2F3', '#FBE5D5', '#EDEDED', '#FFF2CC', '#DEEBF6', '#E2EFD9',
        '#D8D8D8', '#595959', '#AEABAB', '#ADB9CA', '#B4C6E7', '#F7CBAC', '#DBDBDB', '#FFE599', '#BDD7EE', '#C5E0B3',
        '#BFBFBF', '#3F3F3F', '#757070', '#8496B0', '#8EAADB', '#F4B183', '#C9C9C9', '#FFD965', '#9CC3E5', '#A8D08D',
        '#A5A5A5', '#262626', '#3A3838', '#323F4F', '#2F5496', '#C55A11', '#7B7B7B', '#BF8F00', '#2E75B5', '#538135'
    );
    const stdColors = Array.of('#C00000', '#FF0000', '#FFC000', '#FFFF00', '#92D050', '#00B050', '#00B0F0', '#0070C0', '#002060', '#7030A0');
    const makeGrid = (colors) => {
        const g = Object.assign(document.createElement('div'), { className: 'rb-palette-grid-10' });
        colors.forEach(hex => {
            const sw = Object.assign(document.createElement('div'), { className: 'rb-swatch', title: hex });
            sw.style.background = hex;
            sw.onclick = () => { pop.remove(); onPick(hex); };
            g.appendChild(sw);
        });
        return g;
    };
    pop.innerHTML = '<div class="rb-palette-title">Цвета темы</div>';
    pop.appendChild(makeGrid(themeColors));
    pop.insertAdjacentHTML('beforeend', '<div class="rb-palette-title">Стандартные цвета</div>');
    pop.appendChild(makeGrid(stdColors));
    const clearBtn = Object.assign(document.createElement('div'), { className: 'rb-dropdown-item', textContent: '✕ Без цвета / Авто' });
    clearBtn.onclick = () => { pop.remove(); onPick(mode === 'hilite' || mode === 'shade' ? 'transparent' : '#111111'); };
    pop.appendChild(clearBtn);
    document.body.appendChild(pop);
    window.bindPopupAutoClose(pop, anchorBtn);
};

window.AEGIS_FONTS_LIST = Array.of('Times New Roman', 'Arial', 'Calibri', 'Cambria', 'Georgia', 'Verdana', 'Tahoma', 'Trebuchet MS', 'Consolas', 'Courier New', 'Segoe UI', 'Impact');
window.AEGIS_CYRILLIC_FONTS = new Set(window.AEGIS_FONTS_LIST);

window.detectSystemFonts = async function() {
    if ('queryLocalFonts' in window) {
        try {
            const list = await window.queryLocalFonts();
            if (list && list.length > 0) window.AEGIS_FONTS_LIST = Array.from(new Set(list.map(f => f.family))).sort();
        } catch (e) {}
    }
    const cvs = document.createElement('canvas'), ctx = cvs.getContext('2d');
    const sample = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдеёжзийклмнопрстуфхцчшщъыьэюя';
    ctx.font = '48px monospace';
    const baseW = ctx.measureText(sample).width;
    const cyr = new Set();
    window.AEGIS_FONTS_LIST.forEach(f => { ctx.font = '48px "' + f + '", monospace'; if (ctx.measureText(sample).width !== baseW) cyr.add(f); });
    window.AEGIS_CYRILLIC_FONTS = cyr;
};

window.createFontComboWidget = function(onFontSelect) {
    const wrap = Object.assign(document.createElement('div'), { className: 'rb-font-combo' });
    const inp = Object.assign(document.createElement('input'), { className: 'rb-font-input', id: 'rbFontFamilyInput', value: 'Times New Roman' });
    const arr = Object.assign(document.createElement('button'), { className: 'rb-font-arrow', textContent: '▾' });
    wrap.append(inp, arr);
    let onlyCyr = false;
    const symbolRe = /(wingdings|webdings|symbol|marlett|arabesque|dingbat|emoji|mdl2|hololens|mt extra|bookshelf)/i;
    const openDropdown = (toggle = false) => {
        const wasOpen = document.querySelector('.rb-font-dropdown');
        window.closeAllRibbonPopups();
        if (toggle && wasOpen) return;
        const dd = Object.assign(document.createElement('div'), { className: 'rb-font-dropdown' });
        const rect = wrap.getBoundingClientRect();
        dd.style.left = rect.left + 'px'; dd.style.top = (rect.bottom + 4) + 'px';
        const listBox = Object.assign(document.createElement('div'), { className: 'rb-font-list-scroll' });
        const renderItems = (filterText = '') => {
            listBox.innerHTML = '';
            const q = filterText.toLowerCase();
            window.AEGIS_FONTS_LIST.filter(f => (!onlyCyr || window.AEGIS_CYRILLIC_FONTS.has(f)) && (!q || f.toLowerCase().includes(q))).forEach(f => {
                const isSym = symbolRe.test(f);
                const it = Object.assign(document.createElement('div'), { className: 'rb-font-item', textContent: isSym ? f + ' (символы)' : f });
                it.style.fontFamily = isSym ? '"Segoe UI", sans-serif' : '"' + f + '", "Segoe UI", sans-serif';
                if (inp.value === f) it.classList.add('is-selected');
                it.onclick = () => { inp.value = f; window.closeAllRibbonPopups(); onFontSelect(f); };
                listBox.appendChild(it);
            });
        };
        const filters = Object.assign(document.createElement('div'), { className: 'rb-font-filters' });
        const btnAll = Object.assign(document.createElement('button'), { className: 'rb-font-filter-btn active', textContent: 'Все шрифты' });
        const btnCyr = Object.assign(document.createElement('button'), { className: 'rb-font-filter-btn', textContent: 'Кириллица' });
        btnAll.onclick = (e) => { e.stopPropagation(); onlyCyr = false; btnAll.classList.add('active'); btnCyr.classList.remove('active'); renderItems(''); };
        btnCyr.onclick = (e) => { e.stopPropagation(); onlyCyr = true; btnCyr.classList.add('active'); btnAll.classList.remove('active'); renderItems(''); };
        filters.append(btnAll, btnCyr);
        dd.append(listBox, filters);
        renderItems('');
        document.body.appendChild(dd);
        inp.oninput = () => renderItems(inp.value);
        window.bindPopupAutoClose(dd, wrap);
    };
    arr.onclick = (e) => { e.stopPropagation(); openDropdown(true); };
    inp.onfocus = () => openDropdown(false);
    inp.onkeydown = (e) => { if (e.key === 'Enter') { window.closeAllRibbonPopups(); onFontSelect(inp.value); } };
    return wrap;
};
window.setActiveRibbonStyleTile = function(styleKey) {
    document.querySelectorAll('.rb-style-tile').forEach(tile => {
        tile.classList.toggle('is-active', tile.dataset.styleKey === styleKey);
    });
};

window.openRibbonDropdownMenu = function(menuKey, anchorBtn, onCmd) {
    const existing = document.querySelector('.rb-dropdown-menu[data-menu-key="' + menuKey + '"]');
    window.closeAllRibbonPopups();
    if (existing) return;
    const items = window.AEGIS_RIBBON_MENUS[menuKey];
    if (!items) return;
    const menu = Object.assign(document.createElement('div'), { className: 'rb-dropdown-menu' });
    menu.dataset.menuKey = menuKey;
    const rect = anchorBtn.getBoundingClientRect();
    menu.style.left = Math.min(window.innerWidth - 240, rect.left) + 'px';
    menu.style.top = (rect.bottom + 4) + 'px';
    items.forEach(it => {
        const row = Object.assign(document.createElement('div'), { className: 'rb-dropdown-item', textContent: it.label });
        row.onclick = () => { window.closeAllRibbonPopups(); onCmd(it.cmd); };
        menu.appendChild(row);
    });
    document.body.appendChild(menu);
    window.bindPopupAutoClose(menu, anchorBtn);
};

window.openTableGridPopover = function(anchorBtn, onCreate) {
    const existing = document.querySelector('.table-grid-popover');
    window.closeAllRibbonPopups();
    if (existing) return;
    const pop = Object.assign(document.createElement('div'), { className: 'table-grid-popover' });
    const rect = anchorBtn.getBoundingClientRect();
    pop.style.left = rect.left + 'px'; pop.style.top = (rect.bottom + 4) + 'px';
    pop.innerHTML = '<div class="table-grid-caption" id="tgCap">Таблица 1 × 1</div><div class="table-grid-cells" style="grid-template-columns:repeat(10,16px);"></div>';
    const grid = pop.querySelector('.table-grid-cells');
    for (let r = 1; r <= 8; r++) {
        for (let c = 1; c <= 10; c++) {
            const cell = Object.assign(document.createElement('div'), { className: 'tg-cell' });
            cell.dataset.r = r; cell.dataset.c = c;
            cell.onmouseover = () => {
                pop.querySelector('#tgCap').textContent = 'Таблица ' + r + ' × ' + c;
                grid.querySelectorAll('.tg-cell').forEach(x => x.classList.toggle('active', Number(x.dataset.r) <= r && Number(x.dataset.c) <= c));
            };
            cell.onclick = () => { window.closeAllRibbonPopups(); onCreate(r, c); };
            grid.appendChild(cell);
        }
    }
    document.body.appendChild(pop);
    window.bindPopupAutoClose(pop, anchorBtn);
};
window.renderAegisRibbonTab = function(tabKey) {
    const host = document.getElementById('wordRibbonPanelsHost');
    if (!host) return;
    host.innerHTML = '';
    const groups = window.AEGIS_RIBBON_SCHEMA[tabKey] || Array.of();
    const run = (cmd, val) => {
        if ((cmd && cmd.startsWith('dlg')) || Array.of('openShapeDialog', 'openSmartArtDialog', 'openChartDialog', 'openSymbolDialog').includes(cmd)) {
            window.openWordDialog?.(cmd);
        } else {
            window.AEGIS_RIBBON_CMD?.exec?.(cmd, val);
        }
    };

    const buildControl = (it) => {
        if (it.themeGallery) {
            const gal = Object.assign(document.createElement('div'), { className: 'rb-themes-gallery' });
            const presets = Array.of(
                { cmd: 'applyClassicTheme', title: 'Классика', font: 'Times New Roman', color: '#111111', bg: '#FFFFFF' },
                { cmd: 'applyModernStyle', title: 'Современный', font: 'Calibri', color: '#2F5496', bg: '#FFFFFF' },
                { cmd: 'applyAcademicTheme', title: 'Академия', font: 'Georgia', color: '#1E3A8A', bg: '#FFFDF7' },
                { cmd: 'applyMinimalTheme', title: 'Минимализм', font: 'Segoe UI', color: '#18181B', bg: '#F8FAFC' },
                { cmd: 'toggleDarkPaper', title: 'Тёмный лист', font: 'Segoe UI', color: '#C084FC', bg: '#18181C' }
            );
            presets.forEach((p, idx) => {
                const c = Object.assign(document.createElement('button'), { type: 'button', className: 'rb-theme-card' + (idx === 0 ? ' is-active' : '') });
                c.style.background = p.bg; c.style.fontFamily = '"' + p.font + '", sans-serif';
                c.innerHTML = '<span class="rb-theme-card-h" style="color:' + p.color + ';">Заголовок</span><span class="rb-theme-card-p" style="color:' + (p.bg === '#18181C' ? '#E4E4E7' : '#3F3F46') + ';">' + p.title + '</span>';
                c.onclick = () => { gal.querySelectorAll('.rb-theme-card').forEach(x => x.classList.remove('is-active')); c.classList.add('is-active'); run(p.cmd); };
                gal.appendChild(c);
            });
            return gal;
        }
        if (it.spinGroup) {
            const st = Object.assign(document.createElement('div'), { className: 'rb-stack-2' });
            it.spinGroup.forEach(sp => {
                const row = Object.assign(document.createElement('div'), { style: 'display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:11px;color:#A1A1AA;' });
                const inp = Object.assign(document.createElement('input'), { type: 'number', className: 'rb-num-input', id: sp.id, value: sp.val, step: sp.step, style: 'width:56px;' });
                inp.onchange = () => run(sp.cmd, inp.value);
                row.append(sp.label, inp);
                st.appendChild(row);
            });
            return st;
        }
        if (it.fontWidget) {
            const row = Object.assign(document.createElement('div'), { style: 'display:flex;align-items:center;gap:4px;' });
            row.appendChild(window.createFontComboWidget(f => run('fontName', f)));
            const selS = Object.assign(document.createElement('select'), { className: 'rb-select', id: 'rbFontSizeSelect' });
            Array.of(8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 24, 26, 28, 36, 48, 72).forEach(s => selS.add(new Option(String(s), s, s === 14, s === 14)));
            selS.onchange = () => run('fontSizePt', selS.value);
            const btnUp = Object.assign(document.createElement('button'), { className: 'rb-btn', textContent: 'A▲' });
            btnUp.onclick = () => run('fontSizeStep', 1);
            const btnDn = Object.assign(document.createElement('button'), { className: 'rb-btn', textContent: 'A▼' });
            btnDn.onclick = () => run('fontSizeStep', -1);
            row.append(selS, btnUp, btnDn);
            (it.extraTop || Array.of()).forEach(ex => row.appendChild(buildControl(ex)));
            return row;
        }
        if (it.colorBtn) {
            const sp = Object.assign(document.createElement('div'), { className: 'rb-color-split' });
            sp.dataset.tip = it.colorBtn;
            const topInner = it.icon && window.RB_ICONS[it.icon] ? window.RB_ICONS[it.icon] : '<span>' + it.label + '</span>';
            const main = Object.assign(document.createElement('button'), { className: 'rb-color-main', innerHTML: topInner + '<span class="rb-color-bar" style="background:' + it.barColor + ';"></span>' });
            const arr = Object.assign(document.createElement('button'), { className: 'rb-color-arrow', textContent: '▾' });
            let lastHex = it.barColor;
            const mapColorCmd = (m) => m === 'hilite' ? 'hiliteColor' : (m === 'pageBg' ? 'pageBgColor' : (m === 'shade' ? 'paraShadeColor' : 'foreColor'));
            main.onclick = () => run(mapColorCmd(it.colorBtn), lastHex);
            arr.onclick = (e) => {
                e.stopPropagation();
                window.openColorPalettePopover(it.colorBtn, arr, (hex) => {
                    lastHex = hex;
                    main.querySelector('.rb-color-bar').style.background = hex === 'transparent' ? '#52525B' : hex;
                    run(mapColorCmd(it.colorBtn), hex);
                });
            };
            sp.append(main, arr);
            return sp;
        }
        if (it.tableGridBtn) {
            const b = Object.assign(document.createElement('button'), { className: 'rb-btn rb-btn-tall', innerHTML: window.RB_ICONS.table + '<span>Таблица ▾</span>' });
            b.dataset.tip = 'insertTable';
            b.onclick = (e) => { e.stopPropagation(); window.openTableGridPopover(b, (r, c) => run('insertTableGrid', { rows: r, cols: c })); };
            return b;
        }
        if (it.styleTile) {
            const t = Object.assign(document.createElement('div'), { className: 'rb-style-tile' });
            t.dataset.styleKey = it.styleTile;
            if (it.styleTile === 'normal') t.classList.add('is-active');
            const st = it.stObj || {};
            const pv = Object.assign(document.createElement('span'), { className: 'rb-style-preview', textContent: 'АаБбВв' });
            pv.style.fontFamily = '"' + (st.font || 'Calibri') + '", sans-serif';
            pv.style.fontSize = Math.min(18, Math.max(10, Number(st.size) || 12)) + 'px';
            pv.style.fontWeight = st.bold ? '700' : '400';
            pv.style.fontStyle = st.italic ? 'italic' : 'normal';
            pv.style.color = st.color || '#111111';
            const tg = Object.assign(document.createElement('span'), { className: 'rb-style-tag', textContent: '¶ ' + it.title });
            t.append(pv, tg);
            t.onclick = () => { window.setActiveRibbonStyleTile(it.styleTile); run('applyStyle_' + it.styleTile); };
            return t;
        }
        const iconHtml = it.icon && window.RB_ICONS[it.icon] ? window.RB_ICONS[it.icon] : '';
        if (it.tall && it.menu) {
            const sp = Object.assign(document.createElement('div'), { className: 'rb-split-tall' });
            sp.dataset.tip = it.tip || it.cmd;
            const main = Object.assign(document.createElement('button'), { className: 'rb-split-tall-main', innerHTML: iconHtml + '<span>' + it.label + '</span>' });
            const sub = Object.assign(document.createElement('button'), { className: 'rb-split-tall-sub', textContent: '▾' });
            main.onclick = () => run(it.cmd);
            sub.onclick = (e) => { e.stopPropagation(); window.openRibbonDropdownMenu(it.menu, sub, c => run(c)); };
            sp.append(main, sub);
            return sp;
        }
        if (it.menu) {
            const sp = Object.assign(document.createElement('div'), { className: 'rb-split-wrap' });
            sp.dataset.tip = it.tip || it.cmd;
            const main = Object.assign(document.createElement('button'), { className: 'rb-btn', innerHTML: iconHtml + (it.label ? '<span>' + it.label + '</span>' : '') });
            const arr = Object.assign(document.createElement('button'), { className: 'rb-split-arrow', textContent: '▾' });
            main.onclick = () => run(it.cmd);
            arr.onclick = (e) => { e.stopPropagation(); window.openRibbonDropdownMenu(it.menu, arr, c => run(c)); };
            sp.append(main, arr);
            return sp;
        }
        const b = Object.assign(document.createElement('button'), { className: it.tall ? 'rb-btn rb-btn-tall' : 'rb-btn', innerHTML: iconHtml + (it.label ? '<span>' + it.label + '</span>' : '') });
        b.dataset.tip = it.tip || it.cmd;
        if (it.lock) b.dataset.lock = it.lock;
        b.onclick = () => run(it.cmd);
        return b;
    };

    groups.forEach(grp => {
        const gEl = Object.assign(document.createElement('div'), { className: 'ribbon-group' + (grp.flex ? ' group-styles-flex' : '') });
        const ctrls = Object.assign(document.createElement('div'), { className: 'ribbon-group-controls' });
        if (grp.flex) {
            const gal = Object.assign(document.createElement('div'), { className: 'rb-styles-gallery' });
            const list = grp.dynamicStyles ? window.getAegisStyles() : grp.items;
            list.forEach(st => {
                const it = grp.dynamicStyles ? { styleTile: st.id, title: st.name, stObj: st } : st;
                gal.appendChild(buildControl(it));
            });
            ctrls.appendChild(gal);
        } else {
            grp.items.forEach(it => {
                if (it.stack) {
                    const st = Object.assign(document.createElement('div'), { className: it.stack.length === 2 ? 'rb-stack-2' : 'rb-stack-3' });
                    it.stack.forEach(sub => {
                        if (sub.row) {
                            const rw = Object.assign(document.createElement('div'), { style: 'display:flex;align-items:center;gap:2px;' });
                            sub.row.forEach(rBtn => rw.appendChild(buildControl(rBtn)));
                            st.appendChild(rw);
                        } else st.appendChild(buildControl(sub));
                    });
                    ctrls.appendChild(st);
                } else ctrls.appendChild(buildControl(it));
            });
        }
        gEl.appendChild(ctrls);
        const ftr = Object.assign(document.createElement('div'), { className: 'ribbon-group-footer', innerHTML: '<span class="ribbon-group-label">' + grp.title + '</span>' });
        if (grp.launcher) {
            const lBtn = Object.assign(document.createElement('button'), { className: 'ribbon-dialog-launcher', textContent: '⤢', title: 'Дополнительные параметры' });
            lBtn.onclick = () => run(grp.launcher);
            ftr.appendChild(lBtn);
        }
        gEl.appendChild(ftr);
        host.appendChild(gEl);
    });
    window.AEGIS_RIBBON_UI.syncLocks();
};
document.addEventListener('DOMContentLoaded', () => {
    const pinBtn = document.getElementById('ribbonPinBtn');
    const shell = document.getElementById('wordRibbonShell');
    let hoverCloseTimer = null;

    const openUnpinnedRibbon = (tabKey) => {
        if (!shell || !shell.classList.contains('is-unpinned')) return;
        clearTimeout(hoverCloseTimer);
        shell.classList.add('is-hover-open');
        if (tabKey) window.AEGIS_RIBBON_UI.switchTab(tabKey);
    };

    const scheduleCloseUnpinnedRibbon = () => {
        if (!shell || !shell.classList.contains('is-unpinned')) return;
        clearTimeout(hoverCloseTimer);
        hoverCloseTimer = setTimeout(() => {
            if (!document.querySelector('.rb-color-popover, .rb-dropdown-menu, .rb-font-dropdown, .table-grid-popover')) {
                shell.classList.remove('is-hover-open');
            }
        }, 60);
    };

    document.querySelectorAll('.ribbon-tab-btn').forEach(btn => {
        btn.onclick = () => {
            window.AEGIS_RIBBON_UI.switchTab(btn.dataset.ribbonTab);
            openUnpinnedRibbon();
        };
    });

    if (pinBtn && shell) {
        pinBtn.onclick = () => {
            const pinned = shell.classList.toggle('is-pinned');
            shell.classList.toggle('is-unpinned', !pinned);
            shell.classList.remove('is-hover-open');
            pinBtn.classList.toggle('active', pinned);
            document.getElementById('ribbonPinHint').textContent = pinned ? 'Закреплено' : 'Скрыто';
            setTimeout(() => window.syncAegisRulers?.(), 50);
        };
        shell.addEventListener('mouseenter', () => openUnpinnedRibbon());
        shell.addEventListener('mouseleave', (e) => {
            const rect = shell.getBoundingClientRect();
            if (e.clientY >= rect.bottom - 2) {
                scheduleCloseUnpinnedRibbon();
            }
        });
        document.querySelector('.doc-workspace-body')?.addEventListener('mouseenter', () => {
            scheduleCloseUnpinnedRibbon();
        });
        document.getElementById('a4PaperSheet')?.addEventListener('mousedown', () => {
            if (shell.classList.contains('is-unpinned')) shell.classList.remove('is-hover-open');
        });
    }
    const tellInp = document.getElementById('ribbonTellMeInput');
    const tellDd = document.getElementById('ribbonTellMeDropdown');
    if (tellInp && tellDd) {
        const allActions = Array.of(
            { name: 'Вставить таблицу', cmd: 'insertTableGrid', arg: { rows: 3, cols: 3 }, tab: 'Вставка' },
            { name: 'Автособираемое оглавление', cmd: 'insertToc', tab: 'Ссылки' },
            { name: 'Найти и заменить', cmd: 'openReplace', tab: 'Главная' },
            { name: 'Добавить сноску', cmd: 'insertFootnote', tab: 'Ссылки' },
            { name: 'Запись исправлений', cmd: 'toggleTrackChanges', tab: 'Рецензирование' },
            { name: 'ИИ: Разбить на главы', cmd: 'aiGenerateChapters', tab: 'ИИ-Инструменты' }
        );
        tellInp.oninput = () => {
            const q = tellInp.value.trim().toLowerCase();
            if (!q) { tellDd.style.display = 'none'; return; }
            const hits = allActions.filter(a => a.name.toLowerCase().includes(q));
            tellDd.innerHTML = hits.map((h, i) => '<div class="tell-me-item" data-idx="' + i + '"><span>' + h.name + '</span><span>' + h.tab + '</span></div>').join('');
            tellDd.style.display = hits.length ? 'block' : 'none';
            tellDd.querySelectorAll('.tell-me-item').forEach(row => {
                row.onclick = () => {
                    const hit = hits.at(Number(row.dataset.idx));
                    tellDd.style.display = 'none'; tellInp.value = '';
                    window.AEGIS_RIBBON_CMD?.exec?.(hit.cmd, hit.arg);
                };
            });
        };
    }
    document.addEventListener('selectionchange', () => {
        const sel = window.getSelection();
        const paper = document.getElementById('a4PaperSheet');
        if (!sel || !sel.anchorNode || !paper?.contains(sel.anchorNode)) return;
        const el = sel.anchorNode.nodeType === 3 ? sel.anchorNode.parentElement : sel.anchorNode;
        const block = el?.closest('h1, h2, h3, blockquote, p, div');
        if (!block) return;
        const tag = block.tagName.toLowerCase();
        if (tag === 'h1' || tag === 'h2' || tag === 'h3') window.setActiveRibbonStyleTile(tag);
        else if (tag === 'blockquote') window.setActiveRibbonStyleTile('quote');
        else window.setActiveRibbonStyleTile('normal');
    });

    const zoomSlider = document.getElementById('wbsZoomSlider');
    if (zoomSlider) zoomSlider.oninput = () => window.AEGIS_CMD_HANDLERS.applyZoom?.(Number(zoomSlider.value));
    const btnMinus = document.getElementById('wbsZoomMinus');
    if (btnMinus) btnMinus.onclick = () => window.AEGIS_CMD_HANDLERS.applyZoom?.(window.AEGIS_RIBBON_CMD.zoomLevel - 10);
    const btnPlus = document.getElementById('wbsZoomPlus');
    if (btnPlus) btnPlus.onclick = () => window.AEGIS_CMD_HANDLERS.applyZoom?.(window.AEGIS_RIBBON_CMD.zoomLevel + 10);
    document.querySelectorAll('[data-wbs-cmd]').forEach(btn => {
        btn.onclick = () => {
            document.querySelectorAll('[data-wbs-cmd]').forEach(x => x.classList.remove('active'));
            btn.classList.add('active');
            window.AEGIS_RIBBON_CMD.exec(btn.dataset.wbsCmd);
        };
    });

    window.initRibbonRichTooltips();
    window.initInteractiveWordRuler?.();
    window.detectSystemFonts();
    window.AEGIS_RIBBON_UI.switchTab('home');
});
