// ==========================================================================
// WORD/TABS/TAB_LAYOUT.JS — ВКЛАДКА «МАКЕТ»: ПОЛЯ, КОЛОНКИ, АБЗАЦ, УПОРЯДОЧЕНИЕ
// ==========================================================================

window.AEGIS_RIBBON_SCHEMA = window.AEGIS_RIBBON_SCHEMA || {};
window.AEGIS_RIBBON_MENUS = window.AEGIS_RIBBON_MENUS || {};
window.AEGIS_CMD_HANDLERS = window.AEGIS_CMD_HANDLERS || {};

Object.assign(window.AEGIS_RIBBON_MENUS, {
    margins: Array.of(
        { label: 'Обычные (25.4 мм)', cmd: 'marginsNormal' },
        { label: 'Узкие (12.7 мм)', cmd: 'marginsNarrow' },
        { label: 'Умеренные (В/Н:25.4, Л/П:19.1)', cmd: 'marginsModerate' },
        { label: 'Широкие (Л/П: 50.8 мм)', cmd: 'marginsWide' }
    ),
    orientation: Array.of(
        { label: 'Книжная (вертикально)', cmd: 'orientPortrait' },
        { label: 'Альбомная (горизонтально)', cmd: 'orientLandscape' }
    ),
    pageSize: Array.of(
        { label: 'A4 (210 × 297 мм)', cmd: 'sizeA4' },
        { label: 'A5 (148 × 210 мм)', cmd: 'sizeA5' },
        { label: 'Letter (216 × 279 мм)', cmd: 'sizeLetter' }
    ),
    columnsMenu: Array.of(
        { label: 'Одна колонка', cmd: 'cols_1' },
        { label: 'Две колонки', cmd: 'cols_2' },
        { label: 'Три колонки', cmd: 'cols_3' },
        { label: 'Настроить колонки...', cmd: 'dlgColumns' }
    ),
    wrapMenu: Array.of(
        { label: 'В тексте', cmd: 'wrapInline' },
        { label: 'По центру (обтекание сверху/снизу)', cmd: 'wrapCenter' },
        { label: 'Слева (обтекание справа)', cmd: 'wrapLeft' },
        { label: 'Справа (обтекание слева)', cmd: 'wrapRight' }
    ),
    alignObjMenu: Array.of(
        { label: 'Выровнять по левому краю', cmd: 'objAlignLeft' },
        { label: 'Выровнять по центру', cmd: 'objAlignCenter' },
        { label: 'Выровнять по правому краю', cmd: 'objAlignRight' }
    )
});

window.AEGIS_RIBBON_SCHEMA.layout = Array.of(
    { title: 'Параметры страницы', launcher: 'dlgParagraph', items: Array.of(
        { cmd: 'marginsNormal', label: 'Поля', icon: 'page', tall: true, menu: 'margins' },
        { cmd: 'orientLandscape', label: 'Ориентация', icon: 'page', tall: true, menu: 'orientation' },
        { cmd: 'sizeA4', label: 'Размер', icon: 'page', tall: true, menu: 'pageSize' },
        { cmd: 'cols_2', label: 'Колонки', icon: 'columns', tall: true, menu: 'columnsMenu' },
        { stack: Array.of(
            { cmd: 'insertPageBreak', label: 'Разрывы', icon: 'pageBreak', menu: 'breaksMenu' },
            { cmd: 'toggleLineNumbers', label: 'Номера строк', icon: 'ol' },
            { cmd: 'toggleHyphenation', label: 'Переносы', icon: 'alignJ' }
        )}
    )},
    { title: 'Абзац', launcher: 'dlgParagraph', items: Array.of(
        { spinGroup: Array.of(
            { label: 'Слева (см):', id: 'rbSpinIndentL', val: 0, step: 0.25, cmd: 'spinIndentLeft' },
            { label: 'Справа (см):', id: 'rbSpinIndentR', val: 0, step: 0.25, cmd: 'spinIndentRight' }
        )},
        { spinGroup: Array.of(
            { label: 'До (пт):', id: 'rbSpinSpaceB', val: 0, step: 2, cmd: 'spinSpaceBefore' },
            { label: 'После (пт):', id: 'rbSpinSpaceA', val: 8, step: 2, cmd: 'spinSpaceAfter' }
        )}
    )},
    { title: 'Упорядочение', items: Array.of(
        { cmd: 'wrapCenter', label: 'Положение', icon: 'image', tall: true, menu: 'wrapMenu' },
        { cmd: 'wrapLeft', label: 'Обтекание', icon: 'layers', tall: true, menu: 'wrapMenu' },
        { stack: Array.of(
            { cmd: 'objBringFront', label: 'Переместить вперёд', icon: 'layers' },
            { cmd: 'objSendBack', label: 'Переместить назад', icon: 'layers' },
            { cmd: 'toggleOutlinePane', label: 'Область выделения', icon: 'toc' }
        )},
        { stack: Array.of(
            { cmd: 'objAlignCenter', label: 'Выровнять', icon: 'alignC', menu: 'alignObjMenu' },
            { cmd: 'objBorderToggle', label: 'Рамка объекта', icon: 'border' },
            { cmd: 'objRotate90', label: 'Повернуть', icon: 'rotate' }
        )}
    )}
);

Object.assign(window.AEGIS_CMD_HANDLERS, {
    marginsNormal() { window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.a4-page-card').forEach(pg => pg.style.padding = '25.4mm'); window.syncAegisRulers?.(); },
    marginsNarrow() { window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.a4-page-card').forEach(pg => pg.style.padding = '12.7mm'); window.syncAegisRulers?.(); },
    marginsModerate() { window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.a4-page-card').forEach(pg => pg.style.padding = '25.4mm 19.1mm'); window.syncAegisRulers?.(); },
    marginsWide() { window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.a4-page-card').forEach(pg => pg.style.padding = '25.4mm 50.8mm'); window.syncAegisRulers?.(); },
    orientPortrait() { window.AEGIS_RIBBON_CMD.getPaper()?.classList.remove('landscape-mode'); window.syncAegisRulers?.(); },
    orientLandscape() { window.AEGIS_RIBBON_CMD.getPaper()?.classList.add('landscape-mode'); window.syncAegisRulers?.(); },
    sizeA4() { window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.a4-page-card').forEach(pg => { pg.style.width = '794px'; pg.style.minHeight = '1123px'; }); window.syncAegisRulers?.(); },
    sizeA5() { window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.a4-page-card').forEach(pg => { pg.style.width = '559px'; pg.style.minHeight = '794px'; }); window.syncAegisRulers?.(); },
    sizeLetter() { window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.a4-page-card').forEach(pg => { pg.style.width = '816px'; pg.style.minHeight = '1056px'; }); window.syncAegisRulers?.(); },
    cols_1() { this.applyCustomColumns({ count: 1, gap: 0, divider: false }); },
    cols_2() { this.applyCustomColumns({ count: 2, gap: 12, divider: false }); },
    cols_3() { this.applyCustomColumns({ count: 3, gap: 10, divider: false }); },
    applyCustomColumns({ count, gap, divider }) {
        const pg = window.AEGIS_RIBBON_CMD.getActivePage();
        if (!pg) return;
        pg.style.columnCount = String(count);
        pg.style.columnGap = gap + 'mm';
        pg.style.columnRule = divider ? '1px solid #A1A1AA' : 'none';
    },
    toggleLineNumbers() {
        const pg = window.AEGIS_RIBBON_CMD.getActivePage();
        if (!pg) return;
        const on = pg.dataset.lineNums !== '1';
        pg.dataset.lineNums = on ? '1' : '0';
        pg.querySelectorAll('p').forEach((p, idx) => p.setAttribute('data-ln', on ? (idx + 1) + '. ' : ''));
        if (on && !document.getElementById('aegisLnStyle')) {
            document.head.insertAdjacentHTML('beforeend', '<style id="aegisLnStyle">.a4-page-card[data-line-nums="1"] p::before{content:attr(data-ln);color:#71717A;font-size:9pt;margin-right:6px;user-select:none;}</style>');
        }
    },
    toggleHyphenation() { const pg = window.AEGIS_RIBBON_CMD.getActivePage(); if (pg) pg.style.hyphens = pg.style.hyphens === 'auto' ? 'none' : 'auto'; },
    resetSpacing() { window.AEGIS_RIBBON_CMD.getSelectedBlocks().forEach(b => { b.style.marginTop = '0pt'; b.style.marginBottom = '0pt'; b.style.lineHeight = '1.15'; }); },
    spinIndentLeft(v) { window.AEGIS_RIBBON_CMD.getSelectedBlocks().forEach(b => b.style.marginLeft = v + 'cm'); },
    spinIndentRight(v) { window.AEGIS_RIBBON_CMD.getSelectedBlocks().forEach(b => b.style.marginRight = v + 'cm'); },
    spinSpaceBefore(v) { window.AEGIS_RIBBON_CMD.getSelectedBlocks().forEach(b => b.style.marginTop = v + 'pt'); },
    spinSpaceAfter(v) { window.AEGIS_RIBBON_CMD.getSelectedBlocks().forEach(b => b.style.marginBottom = v + 'pt'); }
});
