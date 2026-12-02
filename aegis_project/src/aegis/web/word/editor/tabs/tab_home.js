// ==========================================================================
// WORD/TABS/TAB_HOME.JS — ВКЛАДКА «ГЛАВНАЯ»: МЕНЮ, СХЕМА И КОМАНДЫ
// ==========================================================================

window.AEGIS_RIBBON_SCHEMA = window.AEGIS_RIBBON_SCHEMA || {};
window.AEGIS_RIBBON_MENUS = window.AEGIS_RIBBON_MENUS || {};
window.AEGIS_CMD_HANDLERS = window.AEGIS_CMD_HANDLERS || {};

Object.assign(window.AEGIS_RIBBON_MENUS, {
    paste: Array.of(
        { label: 'Вставить с форматированием', cmd: 'paste' },
        { label: 'Вставить только текст', cmd: 'pastePlain' }
    ),
    underline: Array.of(
        { label: '─── Одинарное сплошное', cmd: 'underline_solid' },
        { label: '═══ Двойное подчёркивание', cmd: 'underline_double' },
        { label: '━━━ Толстая линия', cmd: 'underline_thick' },
        { label: '···· Пунктирная линия', cmd: 'underline_dotted' },
        { label: '╌╌╌ Штриховая линия', cmd: 'underline_dashed' },
        { label: '〰〰 Волнистая линия', cmd: 'underline_wavy' },
        { label: '✕ Убрать подчёркивание', cmd: 'underline_none' }
    ),
    case: Array.of(
        { label: 'Как в предложениях', cmd: 'caseSentence' },
        { label: 'все строчные', cmd: 'caseLower' },
        { label: 'ВСЕ ПРОПИСНЫЕ', cmd: 'caseUpper' },
        { label: 'Начинать С Прописных', cmd: 'caseCapitalize' }
    ),
    textEffectsMenu: Array.of(
        { label: '✦ Синий акцент с тенью', cmd: 'textEffect_blueShadow' },
        { label: '✦ Фиолетовое свечение A.E.G.I.S.', cmd: 'textEffect_purpleGlow' },
        { label: '✦ Контурный заголовок', cmd: 'textEffect_outline' },
        { label: '✦ Тиснение / Рельеф', cmd: 'textEffect_emboss' },
        { label: '✕ Сбросить эффект', cmd: 'textEffect_none' }
    ),
    bulletsMenu: Array.of(
        { label: '• Точки (стандарт)', cmd: 'listBullet_disc' },
        { label: '◦ Кружки', cmd: 'listBullet_circle' },
        { label: '▪ Квадраты', cmd: 'listBullet_square' }
    ),
    numbersMenu: Array.of(
        { label: '1, 2, 3 (Арабские)', cmd: 'listNum_decimal' },
        { label: 'I, II, III (Римские)', cmd: 'listNum_roman' },
        { label: 'а, б, в (Строчные)', cmd: 'listNum_alpha' }
    ),
    lineSpace: Array.of(
        { label: '1.0 (Одинарный)', cmd: 'spacing_1.0' },
        { label: '1.15', cmd: 'spacing_1.15' },
        { label: '1.5 (Полуторный)', cmd: 'spacing_1.5' },
        { label: '2.0 (Двойной)', cmd: 'spacing_2.0' },
        { label: '2.5', cmd: 'spacing_2.5' }
    ),
    borders: Array.of(
        { label: 'Нижняя граница', cmd: 'borderBottom' },
        { label: 'Верхняя граница', cmd: 'borderTop' },
        { label: 'Все границы', cmd: 'borderAll' },
        { label: 'Нет границ', cmd: 'borderNone' }
    ),
    findMenu: Array.of(
        { label: 'Найти (Ctrl+F)', cmd: 'openFind' },
        { label: 'Расширенный поиск и замена', cmd: 'openReplace' },
        { label: 'Перейти к странице...', cmd: 'goToPagePrompt' }
    ),
    selectMenu: Array.of(
        { label: 'Выделить всё (Ctrl+A)', cmd: 'selectAll' },
        { label: 'Выделить все заголовки', cmd: 'selectAllHeadings' }
    )
});

window.AEGIS_RIBBON_SCHEMA.home = Array.of(
    { title: 'Буфер обмена', items: Array.of(
        { cmd: 'paste', label: 'Вставить', icon: 'paste', tall: true, menu: 'paste', tip: 'paste' },
        { stack: Array.of(
            { cmd: 'cut', label: 'Вырезать', icon: 'cut', lock: 'selection', tip: 'cut' },
            { cmd: 'copy', label: 'Копировать', icon: 'copy', lock: 'selection', tip: 'copy' },
            { cmd: 'formatPainter', label: 'Формат по образцу', icon: 'brush', tip: 'formatPainter' }
        )}
    )},
    { title: 'Шрифт', launcher: 'dlgFont', items: Array.of(
        { stack: Array.of(
            { fontWidget: true, extraTop: Array.of(
                { cmd: 'caseUpper', label: 'Аа', menu: 'case', tip: 'caseUpper' },
                { cmd: 'removeFormat', icon: 'clearFmt', tip: 'removeFormat' }
            )},
            { row: Array.of(
                { cmd: 'bold', label: 'Ж', tip: 'bold' }, { cmd: 'italic', label: 'К', tip: 'italic' },
                { cmd: 'underline', label: 'Ч', menu: 'underline', tip: 'underline' }, { cmd: 'strikeThrough', label: 'ab', tip: 'strikeThrough' },
                { cmd: 'subscript', label: 'X₂', tip: 'subscript' }, { cmd: 'superscript', label: 'X²', tip: 'superscript' },
                { cmd: 'textEffect_blueShadow', label: 'A✦', menu: 'textEffectsMenu', tip: 'textGlowEffect' },
                { colorBtn: 'hilite', icon: 'hilite', barColor: '#FACC15' },
                { colorBtn: 'fore', label: 'A', barColor: '#EF4444' }
            )}
        )}
    )},
    { title: 'Абзац', launcher: 'dlgParagraph', items: Array.of(
        { stack: Array.of(
            { row: Array.of(
                { cmd: 'insertUnorderedList', icon: 'ul', menu: 'bulletsMenu' },
                { cmd: 'insertOrderedList', icon: 'ol', menu: 'numbersMenu' },
                { cmd: 'insertMultilevelList', icon: 'multilist' },
                { cmd: 'outdent', icon: 'outdent' }, { cmd: 'indent', icon: 'indent' },
                { cmd: 'sortParagraphs', label: 'А↓Я' }, { cmd: 'togglePilcrow', label: '¶', tip: 'togglePilcrow' }
            )},
            { row: Array.of(
                { cmd: 'justifyLeft', icon: 'alignL' }, { cmd: 'justifyCenter', icon: 'alignC' },
                { cmd: 'justifyRight', icon: 'alignR' }, { cmd: 'justifyFull', icon: 'alignJ' },
                { cmd: 'spacing_1.5', icon: 'spacing', menu: 'lineSpace' },
                { colorBtn: 'shade', icon: 'bucket', barColor: '#3B82F6' },
                { cmd: 'borderAll', icon: 'border', menu: 'borders' }
            )}
        )}
    )},
    { title: 'Стили', flex: true, launcher: 'dlgStyles', dynamicStyles: true, items: Array.of() },
    { title: 'Редактирование', items: Array.of(
        { stack: Array.of(
            { cmd: 'openFind', label: 'Найти', icon: 'find', menu: 'findMenu' },
            { cmd: 'openReplace', label: 'Заменить', icon: 'replace' },
            { cmd: 'selectAll', label: 'Выделить', icon: 'compare', menu: 'selectMenu' }
        )}
    )}
);
Object.assign(window.AEGIS_CMD_HANDLERS, {
    paste() { document.execCommand('paste'); },
    async pastePlain() {
        try {
            const txt = await navigator.clipboard.readText();
            window.AEGIS_RIBBON_CMD.insertHtmlAtCursor(txt.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\r?\n/g, '<br>'));
        } catch (e) { document.execCommand('paste'); }
    },
    cut() { document.execCommand('cut'); },
    copy() { document.execCommand('copy'); },
    formatPainter() { window.AEGIS_RIBBON_CMD.captureFormatPainter(); },

    bold() { document.execCommand('bold'); },
    italic() { document.execCommand('italic'); },
    underline() { document.execCommand('underline'); },
    underline_solid() { window.AEGIS_RIBBON_CMD.wrapSelectionWithSpan({ textDecoration: 'underline solid' }); },
    underline_double() { window.AEGIS_RIBBON_CMD.wrapSelectionWithSpan({ textDecoration: 'underline double' }); },
    underline_thick() { window.AEGIS_RIBBON_CMD.wrapSelectionWithSpan({ textDecoration: 'underline solid 2.5px' }); },
    underline_dotted() { window.AEGIS_RIBBON_CMD.wrapSelectionWithSpan({ textDecoration: 'underline dotted' }); },
    underline_dashed() { window.AEGIS_RIBBON_CMD.wrapSelectionWithSpan({ textDecoration: 'underline dashed' }); },
    underline_wavy() { window.AEGIS_RIBBON_CMD.wrapSelectionWithSpan({ textDecoration: 'underline wavy' }); },
    underline_none() { window.AEGIS_RIBBON_CMD.wrapSelectionWithSpan({ textDecoration: 'none' }); },
    strikeThrough() { document.execCommand('strikeThrough'); },
    subscript() { document.execCommand('subscript'); },
    superscript() { document.execCommand('superscript'); },
    fontName(val) {
        if (!window.AEGIS_RIBBON_CMD.wrapSelectionWithSpan({ fontFamily: '"' + val + '", sans-serif' })) {
            const blk = window.AEGIS_RIBBON_CMD.getActiveBlock();
            if (blk) blk.style.fontFamily = '"' + val + '", sans-serif';
        }
    },
    fontSizePt(pt) {
        if (!window.AEGIS_RIBBON_CMD.wrapSelectionWithSpan({ fontSize: pt + 'pt' })) {
            const blk = window.AEGIS_RIBBON_CMD.getActiveBlock();
            if (blk) blk.style.fontSize = pt + 'pt';
        }
    },
    fontSizeStep(delta) {
        const selEl = document.getElementById('rbFontSizeSelect');
        if (!selEl) return;
        selEl.selectedIndex = Math.max(0, Math.min(selEl.options.length - 1, selEl.selectedIndex + delta));
        this.fontSizePt(selEl.value);
    },
    foreColor(hex) { document.execCommand('foreColor', false, hex); },
    hiliteColor(hex) { document.execCommand('hiliteColor', false, hex); },
    paraShadeColor(hex) { window.AEGIS_RIBBON_CMD.getSelectedBlocks().forEach(b => b.style.backgroundColor = hex); },
    removeFormat() {
        document.execCommand('removeFormat');
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0 && !sel.isCollapsed) document.execCommand('insertText', false, sel.toString());
    },
    transformCase(mode) {
        const sel = window.getSelection();
        if (!sel || sel.isCollapsed) return;
        let t = sel.toString();
        if (mode === 'upper') t = t.toUpperCase();
        else if (mode === 'lower') t = t.toLowerCase();
        else if (mode === 'sentence') t = t.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, c => c.toUpperCase());
        else if (mode === 'cap') t = t.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
        document.execCommand('insertText', false, t);
    },
    caseUpper() { this.transformCase('upper'); },
    caseLower() { this.transformCase('lower'); },
    caseSentence() { this.transformCase('sentence'); },
    caseCapitalize() { this.transformCase('cap'); },
    customFontFull(cfg) {
        const hasStrike = cfg.strike || cfg.dblStrike;
        const dec = cfg.underType !== 'none' ? 'underline ' + cfg.underType + ' ' + cfg.underColor : (hasStrike ? 'line-through' : 'none');
        window.AEGIS_RIBBON_CMD.wrapSelectionWithSpan({
            fontFamily: '"' + cfg.font + '", sans-serif',
            fontSize: cfg.pos === 'none' ? cfg.size + 'pt' : Math.round(cfg.size * 0.72) + 'pt',
            verticalAlign: cfg.pos === 'super' ? 'super' : (cfg.pos === 'sub' ? 'sub' : 'baseline'),
            fontWeight: cfg.style.includes('b') ? '700' : '400',
            fontStyle: cfg.style.includes('i') ? 'italic' : 'normal',
            color: cfg.color, textDecoration: dec,
            textTransform: cfg.caps ? 'uppercase' : 'none',
            fontVariant: cfg.smallCaps ? 'small-caps' : 'normal',
            letterSpacing: cfg.spacing + 'px',
            display: Number(cfg.scale) !== 100 ? 'inline-block' : '',
            transform: Number(cfg.scale) !== 100 ? 'scaleX(' + (cfg.scale / 100) + ')' : ''
        });
    }
});
Object.assign(window.AEGIS_CMD_HANDLERS, {
    insertUnorderedList() { document.execCommand('insertUnorderedList'); },
    insertOrderedList() { document.execCommand('insertOrderedList'); },
    insertMultilevelList() {
        window.AEGIS_RIBBON_CMD.insertHtmlAtCursor('<ol style="list-style-type:decimal;"><li>Раздел 1<ol style="list-style-type:lower-alpha;"><li>Подраздел 1.1</li></ol></li></ol>');
    },
    outdent() { document.execCommand('outdent'); },
    indent() { document.execCommand('indent'); },
    justifyLeft() { document.execCommand('justifyLeft'); },
    justifyCenter() { document.execCommand('justifyCenter'); },
    justifyRight() { document.execCommand('justifyRight'); },
    justifyFull() { document.execCommand('justifyFull'); },
    togglePilcrow() { window.AEGIS_RIBBON_CMD.getPaper()?.classList.toggle('show-pilcrow'); },
    sortParagraphs() {
        const pg = window.AEGIS_RIBBON_CMD.getActivePage();
        if (!pg) return;
        const paras = Array.from(pg.querySelectorAll(':scope > p, :scope > li')).filter(p => p.innerText.trim());
        paras.sort((a, b) => a.innerText.trim().localeCompare(b.innerText.trim(), 'ru'));
        paras.forEach(p => pg.appendChild(p));
    },
    setLineSpacing(val) { window.AEGIS_RIBBON_CMD.getSelectedBlocks().forEach(b => b.style.lineHeight = val); },
    borderBottom() { window.AEGIS_RIBBON_CMD.getSelectedBlocks().forEach(b => b.style.borderBottom = '1.5px solid #111111'); },
    borderTop() { window.AEGIS_RIBBON_CMD.getSelectedBlocks().forEach(b => b.style.borderTop = '1.5px solid #111111'); },
    borderAll() { window.AEGIS_RIBBON_CMD.getSelectedBlocks().forEach(b => { b.style.border = '1.5px solid #111111'; b.style.padding = '6px 8px'; }); },
    borderNone() { window.AEGIS_RIBBON_CMD.getSelectedBlocks().forEach(b => { b.style.border = 'none'; b.style.padding = ''; }); },
    customParaFull(cfg) {
        const blk = window.AEGIS_RIBBON_CMD.getActiveBlock();
        if (blk) {
            Object.assign(blk.style, {
                textAlign: cfg.align, textIndent: cfg.indent + 'cm', marginLeft: cfg.left + 'cm', marginRight: cfg.right + 'cm',
                marginTop: cfg.before + 'pt', marginBottom: cfg.after + 'pt', lineHeight: cfg.lineHeight,
                pageBreakAfter: cfg.keepNext ? 'avoid' : '', breakInside: cfg.keepLines ? 'avoid' : '', pageBreakBefore: cfg.pageBefore ? 'always' : ''
            });
        }
        window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.a4-page-card').forEach(pg => {
            pg.style.padding = cfg.mrgT + 'mm ' + cfg.mrgR + 'mm ' + cfg.mrgB + 'mm ' + cfg.mrgL + 'mm';
        });
    },
    applyResolvedStyle(styleId) {
        const all = window.getAegisStyles ? window.getAegisStyles() : Array.of();
        let st = all.find(s => s.id === styleId);
        if (!st) return;
        const chain = Array.of(st);
        let guard = 0;
        while (st.parentId && guard++ < 8) {
            const parent = all.find(s => s.id === st.parentId);
            if (!parent) break;
            chain.unshift(parent); st = parent;
        }
        const merged = Object.assign({}, ...chain);
        const blk = window.AEGIS_RIBBON_CMD.getActiveBlock() || window.AEGIS_RIBBON_CMD.getActivePage()?.querySelector('p');
        if (!blk) return;
        let targetEl = blk;
        const desiredTag = (merged.tag || 'p').toUpperCase();
        if (blk.tagName !== desiredTag && Array.of('P', 'H1', 'H2', 'H3', 'BLOCKQUOTE').includes(blk.tagName)) {
            const repl = document.createElement(desiredTag.toLowerCase());
            repl.innerHTML = blk.innerHTML; blk.replaceWith(repl); targetEl = repl;
        }
        Object.assign(targetEl.style, {
            fontFamily: '"' + merged.font + '", sans-serif', fontSize: merged.size + 'pt',
            fontWeight: merged.bold ? '700' : '400', fontStyle: merged.italic ? 'italic' : 'normal',
            textDecoration: merged.underline ? 'underline' : 'none', textTransform: merged.caps ? 'uppercase' : 'none',
            color: merged.color, textAlign: merged.align, textIndent: (merged.indent || 0) + 'cm',
            paddingLeft: (merged.leftPad || 0) + 'cm', lineHeight: merged.lineHeight || '1.15',
            marginBottom: (merged.spaceAfter || 0) + 'pt', backgroundColor: merged.useBg ? (merged.bgColor || 'transparent') : '', border: 'none'
        });
        if (merged.border === 'left') { targetEl.style.borderLeft = '3px solid #2F5496'; targetEl.style.paddingLeft = '10px'; }
        if (merged.border === 'bottom') { targetEl.style.borderBottom = '1.5px solid #2F5496'; targetEl.style.paddingBottom = '4px'; }
        if (merged.border === 'box') { targetEl.style.border = '1px solid #52525B'; targetEl.style.padding = '8px 10px'; }
    },
    selectAll() {
        const pg = window.AEGIS_RIBBON_CMD.getActivePage();
        if (!pg) return;
        const r = document.createRange(); r.selectNodeContents(pg);
        const s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
    },
    selectAllHeadings() {
        const paper = window.AEGIS_RIBBON_CMD.getPaper(), sel = window.getSelection();
        if (!paper || !sel) return;
        sel.removeAllRanges();
        paper.querySelectorAll('h1, h2, h3').forEach(h => { const r = document.createRange(); r.selectNodeContents(h); sel.addRange(r); });
    },
    goToPagePrompt() {
        const pages = Array.from(window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.a4-page-card') || Array.of());
        const num = parseInt(prompt('Введите номер страницы (1–' + pages.length + '):', '1'), 10);
        if (num >= 1 && num <= pages.length) pages.at(num - 1).scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    openFind() {
        const bar = document.getElementById('docFindReplaceBar');
        if (!bar) return;
        bar.style.display = 'flex'; document.getElementById('docReplaceGroup').style.display = 'none';
        document.getElementById('docFindModeTitle').textContent = 'Найти:'; document.getElementById('docFindInput')?.focus();
    },
    openReplace() {
        const bar = document.getElementById('docFindReplaceBar');
        if (!bar) return;
        bar.style.display = 'flex'; document.getElementById('docReplaceGroup').style.display = 'inline-flex';
        document.getElementById('docFindModeTitle').textContent = 'Заменить:'; document.getElementById('docFindInput')?.focus();
    }
});

window.AEGIS_PREFIX_DISPATCHER = function(cmd) {
    if (cmd.startsWith('spacing_')) window.AEGIS_CMD_HANDLERS.setLineSpacing(cmd.replace('spacing_', ''));
    else if (cmd.startsWith('listBullet_')) { document.execCommand('insertUnorderedList'); const ul = window.AEGIS_RIBBON_CMD.getActiveBlock()?.closest('ul'); if (ul) ul.style.listStyleType = cmd.replace('listBullet_', ''); }
    else if (cmd.startsWith('listNum_')) { document.execCommand('insertOrderedList'); const ol = window.AEGIS_RIBBON_CMD.getActiveBlock()?.closest('ol'); const m = { decimal: 'decimal', roman: 'upper-roman', alpha: 'lower-alpha' }; if (ol) ol.style.listStyleType = m[cmd.replace('listNum_', '')] || 'decimal'; }
    else if (cmd.startsWith('textEffect_')) {
        const fx = cmd.replace('textEffect_', '');
        const styles = { blueShadow: { color: '#2F5496', textShadow: '0 2px 5px rgba(47,84,150,0.45)', fontWeight: '600' }, purpleGlow: { color: '#7C3AED', textShadow: '0 0 8px rgba(139,92,246,0.65)', fontWeight: '600' }, outline: { color: '#FFFFFF', webkitTextStroke: '1px #1E3A8A', fontWeight: '700' }, emboss: { color: '#3F3F46', textShadow: '1px 1px 0 #FFF, -1px -1px 0 #A1A1AA', fontWeight: '600' }, none: { color: '', textShadow: 'none', webkitTextStroke: '' } };
        window.AEGIS_RIBBON_CMD.wrapSelectionWithSpan(styles[fx] || styles.none);
    }
    else if (cmd.startsWith('applyStyle_')) window.AEGIS_CMD_HANDLERS.applyResolvedStyle(cmd.replace('applyStyle_', ''));
    else if (cmd.startsWith('quickShape_')) window.AEGIS_CMD_HANDLERS.insertShape?.(cmd.replace('quickShape_', ''));
    else if (cmd.startsWith('eq_')) { const eqs = { quadratic: 'x = (-b ± √(b² − 4ac)) / 2a', circle: 'A = πr²', taylor: 'eˣ = 1 + x + x²/2! + x³/3! + ...' }; window.AEGIS_RIBBON_CMD.insertHtmlAtCursor('<span class="aegis-shape-box" contenteditable="true" style="font-family:Cambria Math,serif;font-style:italic;background:#F4F4F5;padding:2px 8px;border-radius:4px;">' + (eqs[cmd.replace('eq_', '')] || 'E = mc²') + '</span>&nbsp;'); }
    else if (cmd.startsWith('sym_')) window.AEGIS_RIBBON_CMD.insertHtmlAtCursor(cmd.replace('sym_', ''));
    else if (cmd.startsWith('bibStyle_')) alert('Выбран стиль ссылок: ' + cmd.replace('bibStyle_', ''));
    else if (cmd.startsWith('mailField_')) { const map = { FirstName: '«Имя»', LastName: '«Фамилия»', Company: '«Компания»', Title: '«Должность»', Email: '«Email»' }; window.AEGIS_RIBBON_CMD.insertHtmlAtCursor('<span style="background:rgba(139,92,246,0.18);padding:0 4px;border-radius:3px;">' + (map[cmd.replace('mailField_', '')] || '«Поле»') + '</span>&nbsp;'); }
};
