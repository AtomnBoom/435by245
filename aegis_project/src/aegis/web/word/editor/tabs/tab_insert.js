// ==========================================================================
// WORD/TABS/TAB_INSERT.JS — ВКЛАДКА «ВСТАВКА»: МЕНЮ, СХЕМА И КОМАНДЫ
// ==========================================================================

window.AEGIS_RIBBON_SCHEMA = window.AEGIS_RIBBON_SCHEMA || {};
window.AEGIS_RIBBON_MENUS = window.AEGIS_RIBBON_MENUS || {};
window.AEGIS_CMD_HANDLERS = window.AEGIS_CMD_HANDLERS || {};

Object.assign(window.AEGIS_RIBBON_MENUS, {
    coverMenu: Array.of(
        { label: 'Титульный лист (Классический)', cmd: 'insertCoverPage' },
        { label: 'Титульный лист (С рамкой)', cmd: 'insertCoverBoxed' }
    ),
    breaksMenu: Array.of(
        { label: 'Разрыв страницы', cmd: 'insertPageBreak' },
        { label: 'Разрыв столбца', cmd: 'insertColBreak' },
        { label: 'Горизонтальная линия', cmd: 'insertHorLine' }
    ),
    picMenu: Array.of(
        { label: 'Это устройство (Файл)...', cmd: 'insertPicture' },
        { label: 'Изображение по ссылке (URL)...', cmd: 'insertPictureUrl' }
    ),
    shapesQuickMenu: Array.of(
        { label: '▭ Прямоугольник', cmd: 'quickShape_rect' },
        { label: '▢ Скруглённый блок', cmd: 'quickShape_roundRect' },
        { label: '◯ Овал', cmd: 'quickShape_oval' },
        { label: '➔ Стрелка', cmd: 'quickShape_arrow' },
        { label: '💬 Выноска', cmd: 'quickShape_callout' },
        { label: 'Все фигуры...', cmd: 'openShapeDialog' }
    ),
    headerFooter: Array.of(
        { label: 'Верхний колонтитул', cmd: 'insertHeader' },
        { label: 'Нижний колонтитул', cmd: 'insertFooter' },
        { label: 'Номер страницы внизу', cmd: 'insertPageNum' },
        { label: 'Номер страницы вверху', cmd: 'insertPageNumTop' }
    ),
    textBoxMenu: Array.of(
        { label: 'Простая надпись', cmd: 'insertTextBox' },
        { label: 'Боковая врезка', cmd: 'insertSidebarBox' }
    ),
    equationMenu: Array.of(
        { label: 'E = mc² + ∑(xᵢ)', cmd: 'insertEquation' },
        { label: 'x = (-b ± √(b² − 4ac)) / 2a', cmd: 'eq_quadratic' },
        { label: 'A = πr²', cmd: 'eq_circle' },
        { label: 'eˣ = 1 + x + x²/2! + ...', cmd: 'eq_taylor' }
    ),
    symbolQuickMenu: Array.of(
        { label: '§ Параграф', cmd: 'sym_§' },
        { label: '© Авторское право', cmd: 'sym_©' },
        { label: '° Градус', cmd: 'sym_°' },
        { label: '± Плюс-минус', cmd: 'sym_±' },
        { label: '≠ Не равно', cmd: 'sym_≠' },
        { label: '≤ Меньше или равно', cmd: 'sym_≤' },
        { label: '≥ Больше или равно', cmd: 'sym_≥' },
        { label: 'Другие символы Ω...', cmd: 'openSymbolDialog' }
    ),
    controlsMenu: Array.of(
        { label: 'Поле ввода текста', cmd: 'ctrlText' },
        { label: 'Флажок (Чекбокс)', cmd: 'ctrlCheckbox' },
        { label: 'Выбор даты', cmd: 'ctrlDate' },
        { label: 'Выпадающий список', cmd: 'ctrlDropdown' }
    )
});

window.AEGIS_RIBBON_SCHEMA.insert = Array.of(
    { title: 'Страницы', items: Array.of(
        { cmd: 'insertCoverPage', label: 'Титульная стр.', icon: 'page', tall: true, menu: 'coverMenu' },
        { cmd: 'insertBlankPage', label: 'Пустая стр.', icon: 'page', tall: true },
        { cmd: 'insertPageBreak', label: 'Разрывы', icon: 'pageBreak', tall: true, menu: 'breaksMenu' }
    )},
    { title: 'Таблицы', items: Array.of({ tableGridBtn: true }) },
    { title: 'Иллюстрации', items: Array.of(
        { cmd: 'insertPicture', label: 'Рисунки', icon: 'image', tall: true, menu: 'picMenu' },
        { cmd: 'openShapeDialog', label: 'Фигуры', icon: 'shapes', tall: true, menu: 'shapesQuickMenu' },
        { stack: Array.of(
            { cmd: 'openSymbolDialog', label: 'Значки', icon: 'star' },
            { cmd: 'openSmartArtDialog', label: 'SmartArt', icon: 'layers' },
            { cmd: 'openChartDialog', label: 'Диаграмма', icon: 'chart' }
        )},
        { cmd: 'insertScreenshot', label: 'Снимок', icon: 'image', tall: true }
    )},
    { title: 'Мультимедиа', items: Array.of(
        { cmd: 'insertOnlineVideo', label: 'Видео из Сети', icon: 'globe', tall: true }
    )},
    { title: 'Ссылки и примечания', items: Array.of(
        { cmd: 'insertHyperlink', label: 'Ссылка', icon: 'link', tall: true },
        { cmd: 'insertBookmark', label: 'Закладка', icon: 'link', tall: true },
        { cmd: 'dlgCrossRef', label: 'Перекр. ссылка', icon: 'link', tall: true },
        { cmd: 'addComment', label: 'Примечание', icon: 'comment', tall: true }
    )},
    { title: 'Колонтитулы', items: Array.of(
        { stack: Array.of(
            { cmd: 'insertHeader', label: 'Верхний колонтитул', icon: 'header', menu: 'headerFooter' },
            { cmd: 'insertFooter', label: 'Нижний колонтитул', icon: 'header', menu: 'headerFooter' },
            { cmd: 'insertPageNum', label: 'Номер страницы', icon: 'page', menu: 'headerFooter' }
        )}
    )},
    { title: 'Текст', items: Array.of(
        { cmd: 'insertTextBox', label: 'Текстовое поле', icon: 'textBox', tall: true, menu: 'textBoxMenu' },
        { stack: Array.of(
            { cmd: 'insertTextArt', label: 'WordArt', icon: 'textBox' },
            { cmd: 'insertDropCap', label: 'Буквица', icon: 'dropcap' },
            { cmd: 'insertDateTime', label: 'Дата и время', icon: 'calendar' }
        )}
    )},
    { title: 'Символы и формы', items: Array.of(
        { cmd: 'insertEquation', label: 'Уравнение', icon: 'sigma', tall: true, menu: 'equationMenu' },
        { cmd: 'openSymbolDialog', label: 'Символ Ω', tall: true, menu: 'symbolQuickMenu' },
        { cmd: 'ctrlText', label: 'Поля формы', icon: 'textBox', tall: true, menu: 'controlsMenu' }
    )}
);
Object.assign(window.AEGIS_CMD_HANDLERS, {
    insertCoverPage() {
        const firstPg = window.AEGIS_RIBBON_CMD.getPaper()?.querySelector('.a4-page-card');
        firstPg?.insertAdjacentHTML('afterbegin', '<div style="text-align:center;padding:90px 20px 120px;border-bottom:2px solid #2F5496;margin-bottom:24px;"><h1 style="font-size:26pt;color:#2F5496;margin-bottom:12px;">НАЗВАНИЕ ДОКУМЕНТА</h1><p style="font-size:14pt;color:#52525B;">Подзаголовок или краткое описание</p><p style="margin-top:80px;font-size:11pt;color:#71717A;">Автор · ' + new Date().getFullYear() + '</p></div>');
    },
    insertCoverBoxed() {
        const firstPg = window.AEGIS_RIBBON_CMD.getPaper()?.querySelector('.a4-page-card');
        firstPg?.insertAdjacentHTML('afterbegin', '<div style="border:3px double #2F5496;padding:80px 30px;text-align:center;margin-bottom:24px;"><h1 style="font-size:24pt;color:#2F5496;">ОТЧЁТ / ДОКУМЕНТ</h1><p style="font-size:13pt;color:#52525B;margin-top:16px;">Подготовлено в A.E.G.I.S. Studio</p></div>');
    },
    insertBlankPage() {
        const paper = window.AEGIS_RIBBON_CMD.getPaper();
        if (!paper) return;
        const pg = Object.assign(document.createElement('div'), { className: 'a4-page-card', contentEditable: 'true', spellcheck: true });
        pg.innerHTML = '<p><br></p>'; paper.appendChild(pg); pg.focus();
    },
    insertPageBreak() { this.insertBlankPage(); },
    insertColBreak() { window.AEGIS_RIBBON_CMD.insertHtmlAtCursor('<div style="break-after:column;page-break-after:always;height:1px;"></div>'); },
    insertHorLine() { window.AEGIS_RIBBON_CMD.insertHtmlAtCursor('<hr style="border:none;border-top:1.5px solid #52525B;margin:12px 0;"><p><br></p>'); },
    insertTableGrid({ rows, cols }) {
        let html = '<table class="ir-table-editable"><thead><tr>';
        for (let c = 1; c <= cols; c++) html += '<th>Заголовок ' + c + '</th>';
        html += '</tr></thead><tbody>';
        for (let r = 1; r < rows; r++) { html += '<tr>'; for (let c = 1; c <= cols; c++) html += '<td><br></td>'; html += '</tr>'; }
        html += '</tbody></table><p><br></p>';
        window.AEGIS_RIBBON_CMD.insertHtmlAtCursor(html);
    },
    insertPicture() { document.getElementById('hiddenImageInsertInput')?.click(); },
    insertPictureUrl() {
        const url = prompt('Вставьте прямую ссылку (URL) на изображение:', 'https://');
        if (url && url.startsWith('http')) window.AEGIS_RIBBON_CMD.insertHtmlAtCursor('<div class="aegis-shape-box" contenteditable="false" style="text-align:center;margin:10px 0;"><img src="' + url + '" style="max-width:100%;border-radius:4px;"></div><p><br></p>');
    },
    insertScreenshot() { alert('Нажмите Win+Shift+S (или PrintScreen), затем вставьте снимок на лист через Ctrl+V.'); },
    insertOnlineVideo() {
        const url = prompt('Вставьте ссылку на видео (YouTube / RuTube / MP4):', 'https://');
        if (url && url.startsWith('http')) window.AEGIS_RIBBON_CMD.insertHtmlAtCursor('<div class="aegis-shape-box" contenteditable="false" style="border:1px solid #3F3F46;background:#18181C;color:#E4E4E7;padding:14px;border-radius:8px;margin:12px 0;text-align:center;">🎬 <b>Видео из Сети:</b> <a href="' + url + '" target="_blank" style="color:#C084FC;text-decoration:underline;">' + url + '</a></div><p><br></p>');
    },
    insertShape(shapeType) {
        const map = {
            rect: '<div class="aegis-shape-box" contenteditable="true" style="border:2px solid #2563EB;background:#EFF6FF;color:#1E3A8A;padding:12px 16px;margin:10px 0;">Блок текста</div>',
            roundRect: '<div class="aegis-shape-box" contenteditable="true" style="border:2px solid #7C3AED;background:#F5F3FF;color:#4C1D95;border-radius:14px;padding:12px 16px;margin:10px 0;">Скруглённый блок</div>',
            oval: '<div class="aegis-shape-box" contenteditable="true" style="width:180px;height:90px;border:2px solid #059669;background:#ECFDF5;color:#065F46;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:10px auto;">Овал</div>',
            arrow: '<div class="aegis-shape-box" contenteditable="false" style="text-align:center;font-size:24pt;color:#2563EB;margin:8px 0;">➔</div>',
            diamond: '<div class="aegis-shape-box" contenteditable="true" style="border:2px dashed #D97706;background:#FFFBEB;color:#92400E;padding:12px;text-align:center;margin:10px auto;max-width:260px;">◇ Условие</div>',
            callout: '<div class="aegis-shape-box" contenteditable="true" style="border-left:4px solid #8B5CF6;background:#F4F4F5;color:#18181B;padding:10px 14px;border-radius:0 8px 8px 0;margin:10px 0;">💬 Выноска: примечание</div>',
            badge: '<div class="aegis-shape-box" contenteditable="true" style="border:2px solid #0284C7;background:#F0F9FF;color:#075985;padding:10px 18px;border-radius:999px;display:inline-block;margin:8px 0;">Ключевой тезис</div>',
            note: '<div class="aegis-shape-box" contenteditable="true" style="border:1px solid #FACC15;background:#FEF9C3;color:#713F12;padding:12px 14px;margin:10px 0;">📄 Карточка заметки</div>',
            line: '<hr class="aegis-shape-box" style="border:none;border-top:2px solid #2563EB;margin:14px 0;">'
        };
        window.AEGIS_RIBBON_CMD.insertHtmlAtCursor((map[shapeType] || map.rect) + '<p><br></p>');
    },
    insertSmartArt(cfg) {
        const raw = typeof cfg === 'string' ? cfg : (cfg?.items || '');
        const palette = { blue: { bg: '#EFF6FF', br: '#2563EB', tx: '#1E3A8A' }, purple: { bg: '#F5F3FF', br: '#7C3AED', tx: '#4C1D95' }, green: { bg: '#ECFDF5', br: '#059669', tx: '#065F46' } }[cfg?.theme || 'blue'];
        const steps = raw.split(',').map(s => s.trim()).filter(Boolean);
        if (!steps.length) return;
        const nodesHtml = steps.map((st, idx) => '<div class="word-sa-node" contenteditable="true" style="background:' + palette.bg + ';border-color:' + palette.br + ';color:' + palette.tx + ';">' + st + '</div>' + (idx < steps.length - 1 ? '<span class="word-sa-arrow" style="color:' + palette.br + ';">➔</span>' : '')).join('');
        window.AEGIS_RIBBON_CMD.insertHtmlAtCursor('<div class="word-smartart-box" contenteditable="false">' + nodesHtml + '</div><p><br></p>');
    },
    insertChart({ title, labels, values }) {
        const lbls = String(labels || '').split(',').map(s => s.trim()), vals = String(values || '').split(',').map(v => Math.max(0, parseFloat(v) || 0)), maxVal = Math.max(1, ...vals);
        const bars = lbls.map((lb, i) => { const v = vals.at(i) ?? 0, h = Math.round((v / maxVal) * 140); return '<div style="display:flex;flex-direction:column;align-items:center;gap:4px;flex:1;"><span style="font-size:10pt;font-weight:700;color:#1E3A8A;">' + v + '</span><div style="width:36px;height:' + h + 'px;background:linear-gradient(180deg,#3B82F6,#1D4ED8);border-radius:4px 4px 0 0;"></div><span style="font-size:9.5pt;color:#3F3F46;">' + (lb || '') + '</span></div>'; }).join('');
        window.AEGIS_RIBBON_CMD.insertHtmlAtCursor('<div class="word-chart-container" contenteditable="false"><div style="font-weight:700;font-size:12pt;color:#111;margin-bottom:12px;">' + (title || 'Диаграмма') + '</div><div style="display:flex;align-items:flex-end;justify-content:space-around;height:185px;border-bottom:1.5px solid #71717A;padding:0 12px;">' + bars + '</div></div><p><br></p>');
    },
    insertHeader() { window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.a4-page-card').forEach(pg => { if (!pg.querySelector('.aegis-page-header-slot')) pg.insertAdjacentHTML('afterbegin', '<div class="aegis-page-header-slot" contenteditable="true">Верхний колонтитул документа</div>'); }); },
    insertFooter() { window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.a4-page-card').forEach(pg => { if (!pg.querySelector('.aegis-page-footer-slot')) pg.insertAdjacentHTML('beforeend', '<div class="aegis-page-footer-slot" contenteditable="true">Нижний колонтитул</div>'); }); },
    insertPageNum() { window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.a4-page-card').forEach((pg, idx) => { let ft = pg.querySelector('.aegis-page-footer-slot'); if (!ft) pg.insertAdjacentHTML('beforeend', '<div class="aegis-page-footer-slot" contenteditable="true" style="text-align:center;">Страница ' + (idx + 1) + '</div>'); else { ft.textContent = 'Страница ' + (idx + 1); ft.style.textAlign = 'center'; } }); },
    insertPageNumTop() { window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.a4-page-card').forEach((pg, idx) => { let hd = pg.querySelector('.aegis-page-header-slot'); if (!hd) pg.insertAdjacentHTML('afterbegin', '<div class="aegis-page-header-slot" contenteditable="true" style="text-align:right;">Страница ' + (idx + 1) + '</div>'); else { hd.textContent = 'Страница ' + (idx + 1); hd.style.textAlign = 'right'; } }); },
    insertTextBox() { window.AEGIS_RIBBON_CMD.insertHtmlAtCursor('<div class="aegis-shape-box" contenteditable="true" style="border:1.5px solid #52525B;padding:10px 14px;margin:10px 0;background:#FAFAFA;color:#111;">Текстовая надпись</div><p><br></p>'); },
    insertSidebarBox() { window.AEGIS_RIBBON_CMD.insertHtmlAtCursor('<div class="aegis-shape-box" contenteditable="true" style="float:right;width:220px;border-left:3px solid #8B5CF6;background:#F4F4F5;padding:10px 12px;margin:4px 0 10px 14px;font-size:11pt;"><b>Ключевая заметка</b><br>Текст боковой врезки...</div>'); },
    insertTextArt() { window.AEGIS_RIBBON_CMD.insertHtmlAtCursor('<div class="aegis-shape-box" contenteditable="true" style="font-size:24pt;font-weight:800;color:#2F5496;text-shadow:2px 2px 6px rgba(47,84,150,0.28);margin:12px 0;">Художественный заголовок</div><p><br></p>'); },
    insertDropCap() { const blk = window.AEGIS_RIBBON_CMD.getActiveBlock(); if (!blk || !blk.textContent.trim()) return; const txt = blk.textContent.trim(); blk.innerHTML = '<span style="float:left;font-size:3.2em;line-height:0.82;padding-right:8px;font-weight:700;color:#2F5496;">' + txt.charAt(0) + '</span>' + txt.slice(1); },
    insertDateTime() { window.AEGIS_RIBBON_CMD.insertHtmlAtCursor('' + new Date().toLocaleDateString('ru-RU') + ''); },
    insertEquation() { window.AEGIS_RIBBON_CMD.insertHtmlAtCursor('E = mc² + ∑(xᵢ) '); },
    insertTextRaw(txt) { window.AEGIS_RIBBON_CMD.insertHtmlAtCursor(txt); },
    ctrlText() { window.AEGIS_RIBBON_CMD.insertHtmlAtCursor('[Введите текст] '); },
    ctrlCheckbox() { window.AEGIS_RIBBON_CMD.insertHtmlAtCursor(' Пункт выбора '); },
    ctrlDate() { window.AEGIS_RIBBON_CMD.insertHtmlAtCursor(' '); },
    ctrlDropdown() { window.AEGIS_RIBBON_CMD.insertHtmlAtCursor('Вариант 1Вариант 2 '); }
});