// ==========================================================================
// WORD/TABS/TAB_REFERENCES.JS — ВКЛАДКА «ССЫЛКИ»: ОГЛАВЛЕНИЕ, СНОСКИ, НАЗВАНИЯ
// ==========================================================================

window.AEGIS_RIBBON_SCHEMA = window.AEGIS_RIBBON_SCHEMA || {};
window.AEGIS_RIBBON_MENUS = window.AEGIS_RIBBON_MENUS || {};
window.AEGIS_CMD_HANDLERS = window.AEGIS_CMD_HANDLERS || {};

Object.assign(window.AEGIS_RIBBON_MENUS, {
    tocMenu: Array.of(
        { label: 'Автособираемое оглавление 1', cmd: 'insertToc' },
        { label: 'Автособираемое оглавление 2 (компакт)', cmd: 'insertTocCompact' },
        { label: 'Удалить оглавление', cmd: 'removeToc' }
    ),
    bibStyleMenu: Array.of(
        { label: 'APA (7th Edition)', cmd: 'bibStyle_APA' },
        { label: 'IEEE (Нумерованный)', cmd: 'bibStyle_IEEE' },
        { label: 'ISO 690', cmd: 'bibStyle_ISO' }
    )
});

window.AEGIS_RIBBON_SCHEMA.references = Array.of(
    { title: 'Оглавление', items: Array.of(
        { cmd: 'insertToc', label: 'Оглавление', icon: 'toc', tall: true, menu: 'tocMenu' },
        { stack: Array.of(
            { cmd: 'addToToc', label: 'Добавить текст', icon: 'indent' },
            { cmd: 'updateToc', label: 'Обновить таблицу', icon: 'rotate' }
        )}
    )},
    { title: 'Сноски', items: Array.of(
        { cmd: 'insertFootnote', label: 'Вставить сноску', icon: 'page', tall: true },
        { stack: Array.of(
            { cmd: 'insertEndnote', label: 'Концевая сноска', icon: 'page' },
            { cmd: 'nextFootnote', label: 'Следующая сноска', icon: 'find' },
            { cmd: 'removeAllNotes', label: 'Удалить сноски', icon: 'close' }
        )}
    )},
    { title: 'Ссылки и списки литературы', items: Array.of(
        { cmd: 'insertBibliography', label: 'Вставить ссылку', icon: 'link', tall: true },
        { stack: Array.of(
            { cmd: 'manageSources', label: 'Управление источниками', icon: 'toc' },
            { cmd: 'bibStyle_APA', label: 'Стиль: APA', icon: 'star', menu: 'bibStyleMenu' },
            { cmd: 'insertBibliography', label: 'Список литературы', icon: 'toc' }
        )}
    )},
    { title: 'Названия и указатели', items: Array.of(
        { cmd: 'dlgCaption', label: 'Вставить название', icon: 'textBox', tall: true },
        { stack: Array.of(
            { cmd: 'insertListOfFigures', label: 'Список иллюстраций', icon: 'image' },
            { cmd: 'dlgCrossRef', label: 'Перекрёстная ссылка', icon: 'link' },
            { cmd: 'insertIndexTable', label: 'Предметный указатель', icon: 'toc' }
        )}
    )}
);

Object.assign(window.AEGIS_CMD_HANDLERS, {
    buildTocHtml() {
        const paper = window.AEGIS_RIBBON_CMD.getPaper();
        if (!paper) return '';
        const pages = Array.from(paper.querySelectorAll('.a4-page-card'));
        const headings = Array.from(paper.querySelectorAll('h1, h2, h3'));
        if (!headings.length) return '<div class="aegis-toc-block" contenteditable="false" style="border:1px solid #D4D4D8;padding:12px;margin:10px 0;"><b>ОГЛАВЛЕНИЕ</b><div style="color:#71717A;font-size:11pt;">Заголовки H1–H3 пока не добавлены.</div></div>';
        const rows = headings.map(h => {
            const pageNum = Math.max(1, pages.indexOf(h.closest('.a4-page-card')) + 1);
            const lvl = Number(h.tagName.replace('H', '')) || 1;
            return '<div style="display:flex;justify-content:space-between;padding-left:' + ((lvl - 1) * 16) + 'px;border-bottom:1px dotted #A1A1AA;margin:4px 0;"><span>' + h.textContent.trim() + '</span><b>' + pageNum + '</b></div>';
        }).join('');
        return '<div class="aegis-toc-block" contenteditable="false" style="border:1px solid #D4D4D8;background:#FAFAFA;padding:14px 16px;margin:12px 0;border-radius:6px;"><div style="font-weight:700;margin-bottom:8px;text-align:center;">ОГЛАВЛЕНИЕ</div>' + rows + '</div><p><br></p>';
    },
    insertToc() {
        const firstPg = window.AEGIS_RIBBON_CMD.getPaper()?.querySelector('.a4-page-card');
        if (!firstPg) return;
        firstPg.querySelector('.aegis-toc-block')?.remove();
        firstPg.insertAdjacentHTML('afterbegin', this.buildTocHtml());
    },
    insertTocCompact() { this.insertToc(); },
    removeToc() { window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.aegis-toc-block').forEach(el => el.remove()); },
    addToToc() {
        const blk = window.AEGIS_RIBBON_CMD.getActiveBlock();
        if (!blk) return;
        const h2 = document.createElement('h2'); h2.innerHTML = blk.innerHTML; blk.replaceWith(h2);
        this.updateToc();
    },
    updateToc() {
        const existing = window.AEGIS_RIBBON_CMD.getPaper()?.querySelector('.aegis-toc-block');
        if (existing) existing.outerHTML = this.buildTocHtml();
        else this.insertToc();
    },
    insertFootnote() {
        const pg = window.AEGIS_RIBBON_CMD.getActivePage();
        if (!pg) return;
        const count = (window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.aegis-fn-ref').length || 0) + 1;
        window.AEGIS_RIBBON_CMD.insertHtmlAtCursor('<sup class="aegis-fn-ref" style="color:#2563EB;font-weight:700;">[' + count + ']</sup>');
        let box = pg.querySelector('.aegis-footnotes-area');
        if (!box) { pg.insertAdjacentHTML('beforeend', '<div class="aegis-footnotes-area" style="margin-top:24px;padding-top:8px;border-top:1px solid #71717A;font-size:10pt;"></div>'); box = pg.querySelector('.aegis-footnotes-area'); }
        box.insertAdjacentHTML('beforeend', '<div contenteditable="true">[' + count + '] Текст сноски...</div>');
    },
    insertEndnote() {
        const lastPg = window.AEGIS_RIBBON_CMD.getPaper()?.querySelector('.a4-page-card:last-child');
        if (!lastPg) return;
        const n = (window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.aegis-endnote-ref').length || 0) + 1;
        window.AEGIS_RIBBON_CMD.insertHtmlAtCursor('<sup class="aegis-endnote-ref" style="color:#7C3AED;font-weight:700;">[i' + n + ']</sup>');
        lastPg.insertAdjacentHTML('beforeend', '<div contenteditable="true" style="font-size:10pt;color:#52525B;">[i' + n + '] Концевая сноска...</div>');
    },
    nextFootnote() { window.AEGIS_RIBBON_CMD.getPaper()?.querySelector('.aegis-fn-ref, .aegis-endnote-ref')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); },
    removeAllNotes() { window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.aegis-fn-ref, .aegis-endnote-ref, .aegis-footnotes-area').forEach(el => el.remove()); },
    insertHyperlink() {
        const url = prompt('Введите адрес ссылки (URL):', 'https://');
        if (!url) return;
        const sel = window.getSelection();
        if (sel && !sel.isCollapsed) document.execCommand('createLink', false, url);
        else window.AEGIS_RIBBON_CMD.insertHtmlAtCursor('<a href="' + url + '" target="_blank" style="color:#2563EB;text-decoration:underline;">' + url + '</a>');
    },
    insertBookmark() {
        const name = prompt('Название закладки:', 'Раздел_1');
        if (name) window.AEGIS_RIBBON_CMD.insertHtmlAtCursor('<span data-bookmark="' + name + '" style="background:rgba(59,130,246,0.18);border-bottom:1px dashed #2563EB;padding:0 3px;" title="Закладка: ' + name + '">🔖</span>');
    },
    manageSources() {
        const src = prompt('Добавить источник (Автор, Название, Год):', 'Иванов И.И., Архитектура ИИ-систем, 2026');
        if (src) window.AEGIS_RIBBON_CMD.insertHtmlAtCursor('<p style="font-size:11pt;color:#3F3F46;">[Источник: ' + src + ']</p>');
    },
    insertBibliography() {
        const lastPg = window.AEGIS_RIBBON_CMD.getPaper()?.querySelector('.a4-page-card:last-child');
        lastPg?.insertAdjacentHTML('beforeend', '<h2>Список использованных источников</h2><ol><li>Источник 1. Автор, название, год издания.</li><li>Источник 2. Электронный ресурс [URL].</li></ol>');
    },
    insertCaptionItem({ kind, caption }) {
        const num = (window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.aegis-caption-label').length || 0) + 1;
        window.AEGIS_RIBBON_CMD.insertHtmlAtCursor('<p class="aegis-caption-label" style="text-align:center;font-size:10.5pt;font-style:italic;color:#3F3F46;">' + kind + ' ' + num + (caption ? ' — ' + caption : '') + '</p>');
    },
    insertCrossRefItem({ index }) {
        const items = Array.from(document.querySelectorAll('#a4PaperSheet h1, #a4PaperSheet h2, #a4PaperSheet h3, #a4PaperSheet [data-bookmark]'));
        const target = items.at(index);
        if (!target) return;
        const label = target.dataset.bookmark || target.textContent.trim().slice(0, 35);
        window.AEGIS_RIBBON_CMD.insertHtmlAtCursor('<span style="color:#2563EB;text-decoration:underline;cursor:pointer;" title="Ссылка на: ' + label + '">[см. «' + label + '»]</span>&nbsp;');
    },
    insertListOfFigures() {
        const caps = Array.from(document.querySelectorAll('#a4PaperSheet .aegis-caption-label'));
        const rows = caps.length ? caps.map(c => '<div>' + c.textContent + '</div>').join('') : '<div style="color:#71717A;">Подписи к объектам пока не добавлены.</div>';
        window.AEGIS_RIBBON_CMD.insertHtmlAtCursor('<div style="border:1px solid #D4D4D8;padding:12px;margin:10px 0;"><b>СПИСОК ИЛЛЮСТРАЦИЙ</b>' + rows + '</div><p><br></p>');
    },
    insertIndexTable() {
        window.AEGIS_RIBBON_CMD.insertHtmlAtCursor('<div style="border:1px solid #D4D4D8;padding:12px;margin:10px 0;"><b>ПРЕДМЕТНЫЙ УКАЗАТЕЛЬ</b><div style="color:#71717A;font-size:10.5pt;">Термины документа индексируются автоматически.</div></div><p><br></p>');
    }
});
