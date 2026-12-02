// ==========================================================================
// WORD/TABS/TAB_VIEW.JS — ВКЛАДКА «ВИД»: РЕЖИМЫ ПРОСМОТРА, ЛИНЕЙКИ И МАСШТАБ
// ==========================================================================

window.AEGIS_RIBBON_SCHEMA = window.AEGIS_RIBBON_SCHEMA || {};
window.AEGIS_RIBBON_MENUS = window.AEGIS_RIBBON_MENUS || {};
window.AEGIS_CMD_HANDLERS = window.AEGIS_CMD_HANDLERS || {};

window.AEGIS_RIBBON_MENUS.zoomMenu = Array.of(
    { label: '50%', cmd: 'zoom_50' },
    { label: '75%', cmd: 'zoom_75' },
    { label: '100%', cmd: 'zoom_100' },
    { label: '125%', cmd: 'zoom_125' },
    { label: '150%', cmd: 'zoom_150' },
    { label: '200%', cmd: 'zoom_200' }
);

window.AEGIS_RIBBON_SCHEMA.view = Array.of(
    { title: 'Режимы', items: Array.of(
        { cmd: 'viewReadMode', label: 'Режим чтения', icon: 'toc', tall: true },
        { cmd: 'viewPrintLayout', label: 'Разметка стр.', icon: 'page', tall: true },
        { cmd: 'viewWebLayout', label: 'Веб-документ', icon: 'globe', tall: true },
        { stack: Array.of(
            { cmd: 'toggleOutlinePane', label: 'Структура', icon: 'toc' },
            { cmd: 'viewDraftMode', label: 'Черновик', icon: 'page' }
        )}
    )},
    { title: 'Перемещение между страницами', items: Array.of(
        { cmd: 'scrollVertical', label: 'По вертикали', icon: 'page', tall: true },
        { cmd: 'scrollHorizontal', label: 'По горизонтали', icon: 'columns', tall: true }
    )},
    { title: 'Отображение', items: Array.of(
        { stack: Array.of(
            { cmd: 'toggleRuler', label: 'Линейка', icon: 'ruler' },
            { cmd: 'toggleGrid', label: 'Сетка', icon: 'border' },
            { cmd: 'toggleOutlinePane', label: 'Область навигации', icon: 'toc' }
        )},
        { stack: Array.of(
            { cmd: 'toggleStatusBar', label: 'Строка состояния', icon: 'compare' },
            { cmd: 'viewHandTool', label: 'Инструмент Рука', icon: 'hand' }
        )}
    )},
    { title: 'Масштаб и окно', items: Array.of(
        { cmd: 'zoom_100', label: '100%', icon: 'find', tall: true, menu: 'zoomMenu' },
        { stack: Array.of(
            { cmd: 'zoomFitPage', label: 'Одна страница', icon: 'page' },
            { cmd: 'toggleMultiPage', label: 'Несколько страниц', icon: 'columns' },
            { cmd: 'zoomFitWidth', label: 'По ширине', icon: 'zoomFit' }
        )},
        { cmd: 'showWordStats', label: 'Свойства', icon: 'compare', tall: true }
    )}
);

Object.assign(window.AEGIS_CMD_HANDLERS, {
    toggleRuler() {
        const hr = document.getElementById('wordHrulerRow');
        const vr = document.getElementById('aegisVertRuler');
        const hide = hr?.style.display !== 'none';
        if (hr) hr.style.display = hide ? 'none' : 'flex';
        if (vr) vr.style.display = hide ? 'none' : 'block';
    },
    toggleGrid() { window.AEGIS_RIBBON_CMD.getPaper()?.classList.toggle('show-grid'); },
    toggleOutlinePane() {
        const p = document.getElementById('docOutlinePane');
        if (p) p.style.display = p.style.display === 'none' ? 'flex' : 'none';
    },
    toggleStatusBar() {
        const s = document.getElementById('wordBottomStatusbar');
        if (s) s.style.display = s.style.display === 'none' ? 'flex' : 'none';
    },
    viewHandTool() {
        const vp = document.getElementById('docCanvasViewport');
        if (!vp) return;
        const on = vp.dataset.hand !== '1';
        vp.dataset.hand = on ? '1' : '0';
        vp.style.cursor = on ? 'grab' : '';
    },
    applyZoom(pct) {
        window.AEGIS_RIBBON_CMD.zoomLevel = Math.max(10, Math.min(500, Math.round(pct)));
        const scale = window.AEGIS_RIBBON_CMD.zoomLevel / 100;
        const paper = window.AEGIS_RIBBON_CMD.getPaper();
        const vp = document.getElementById('docCanvasViewport');
        if (paper) {
            paper.style.transform = '';
            paper.style.zoom = '';
            paper.style.setProperty('--page-zoom', String(scale));
            const availW = (vp ? vp.clientWidth : 900) - 36;
            const twoPagesW = (794 * scale) * 2 + 20;
            const canFitTwo = !paper.classList.contains('web-layout-mode') && (twoPagesW <= availW);
            paper.style.display = 'flex';
            paper.style.flexDirection = canFitTwo ? 'row' : 'column';
            paper.style.flexWrap = canFitTwo ? 'wrap' : 'nowrap';
            paper.style.justifyContent = 'center';
            paper.style.alignItems = canFitTwo ? 'flex-start' : 'center';
            paper.style.gap = '18px';
        }
        const sl = document.getElementById('wbsZoomSlider'), lb = document.getElementById('wbsZoomLabel');
        if (sl) sl.value = String(window.AEGIS_RIBBON_CMD.zoomLevel);
        if (lb) lb.textContent = window.AEGIS_RIBBON_CMD.zoomLevel + '%';
        requestAnimationFrame(() => window.syncAegisRulers?.());
    },
    zoom_50() { this.applyZoom(50); }, zoom_75() { this.applyZoom(75); }, zoom_100() { this.applyZoom(100); },
    zoom_125() { this.applyZoom(125); }, zoom_150() { this.applyZoom(150); }, zoom_200() { this.applyZoom(200); },
    zoomFitWidth() { const vp = document.getElementById('docCanvasViewport'); if (vp) this.applyZoom(((vp.clientWidth - 60) / 794) * 100); },
    zoomFitPage() { const vp = document.getElementById('docCanvasViewport'); if (vp) this.applyZoom(((vp.clientHeight - 60) / 1123) * 100); },
    toggleMultiPage() { this.applyZoom(window.AEGIS_RIBBON_CMD.zoomLevel > 75 ? 60 : 100); },

    viewPrintLayout() {
        document.getElementById('readModeNavArrows')?.remove();
        document.getElementById('docCanvasViewport')?.classList.remove('is-web-view', 'is-dark-paper');
        document.getElementById('wordRibbonShell')?.style.removeProperty('display');
        document.getElementById('docOutlinePane')?.style.setProperty('display', 'flex');
        document.getElementById('docAiPane')?.style.setProperty('display', 'flex');
        document.getElementById('wordHrulerRow')?.style.setProperty('display', 'flex');
        document.getElementById('aegisVertRuler')?.style.setProperty('display', 'block');
        const vp = document.getElementById('docCanvasViewport');
        if (vp) vp.style.overflowY = 'auto';
        const p = window.AEGIS_RIBBON_CMD.getPaper();
        if (p) {
            p.classList.remove('web-layout-mode', 'read-book-mode');
            p.querySelectorAll('.a4-page-card').forEach(pg => { pg.style.display = ''; pg.style.width = ''; pg.style.maxWidth = ''; });
        }
        this.applyZoom(100);
    },
    viewReadMode() {
        document.getElementById('docCanvasViewport')?.classList.remove('is-web-view', 'is-dark-paper');
        document.getElementById('wordRibbonShell')?.style.setProperty('display', 'none');
        document.getElementById('docOutlinePane')?.style.setProperty('display', 'none');
        document.getElementById('docAiPane')?.style.setProperty('display', 'none');
        document.getElementById('wordHrulerRow')?.style.setProperty('display', 'none');
        document.getElementById('aegisVertRuler')?.style.setProperty('display', 'none');
        const p = window.AEGIS_RIBBON_CMD.getPaper();
        const vp = document.getElementById('docCanvasViewport');
        if (!p || !vp) return;

        vp.style.overflowY = 'auto';
        p.classList.remove('web-layout-mode');
        p.classList.add('read-book-mode');

        const zoomByH = ((vp.clientHeight - 48) / 1123) * 100;
        const zoomByW = (((vp.clientWidth - 140) / 2) / 794) * 100;
        this.applyZoom(Math.min(100, Math.max(10, Math.floor(Math.min(zoomByH, zoomByW)))));

        let bookIdx = 0;
        const renderSpread = () => {
            const pages = Array.from(p.querySelectorAll('.a4-page-card'));
            const maxStart = Math.max(0, pages.length - 2);
            bookIdx = Math.max(0, Math.min(maxStart, bookIdx));
            pages.forEach((pg, i) => {
                pg.style.display = (i === bookIdx || i === bookIdx + 1) ? 'block' : 'none';
            });
            vp.scrollTop = 0;
            const pInfo = document.getElementById('wbsPageInfo');
            if (pInfo) pInfo.textContent = pages.length > 1 ? 'Экраны ' + (bookIdx + 1) + '–' + Math.min(pages.length, bookIdx + 2) + ' из ' + pages.length : 'Экран 1 из 1';
            const btnL = document.querySelector('#readModeNavArrows .left');
            const btnR = document.querySelector('#readModeNavArrows .right');
            if (btnL) btnL.style.display = bookIdx > 0 ? 'flex' : 'none';
            if (btnR) btnR.style.display = (bookIdx + 2 < pages.length) ? 'flex' : 'none';
        };

        document.getElementById('readModeNavArrows')?.remove();
        const nav = Object.assign(document.createElement('div'), { id: 'readModeNavArrows' });
        nav.innerHTML = '<button type="button" class="read-nav-arrow left" title="Предыдущая страница">‹</button><button type="button" class="read-nav-arrow right" title="Следующая страница">›</button>';
        vp.appendChild(nav);
        nav.querySelector('.left').onclick = () => { bookIdx--; renderSpread(); };
        nav.querySelector('.right').onclick = () => { bookIdx++; renderSpread(); };
        renderSpread();
    },
    viewWebLayout() {
        document.getElementById('readModeNavArrows')?.remove();
        document.getElementById('wordRibbonShell')?.style.removeProperty('display');
        document.getElementById('docOutlinePane')?.style.setProperty('display', 'flex');
        document.getElementById('docAiPane')?.style.setProperty('display', 'none');
        document.getElementById('wordHrulerRow')?.style.setProperty('display', 'flex');
        document.getElementById('aegisVertRuler')?.style.setProperty('display', 'none');
        const p = window.AEGIS_RIBBON_CMD.getPaper();
        const vp = document.getElementById('docCanvasViewport');
        if (p && vp) {
            vp.style.overflowY = 'auto';
            vp.classList.add('is-web-view');
            vp.classList.toggle('is-dark-paper', p.classList.contains('dark-paper-mode'));
            p.classList.remove('read-book-mode');
            p.classList.add('web-layout-mode');
            p.querySelectorAll('.a4-page-card').forEach(pg => { pg.style.display = ''; });
            p.style.setProperty('--page-zoom', '1');
            p.style.flexDirection = 'column';
            p.style.gap = '0';
        }
        window.syncAegisRulers?.();
    },

    viewDraftMode() { window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.a4-page-card').forEach(pg => { pg.style.boxShadow = 'none'; pg.style.border = '1px solid #2E2E38'; }); },
    scrollVertical() { const p = window.AEGIS_RIBBON_CMD.getPaper(); if (p) { p.style.flexDirection = 'column'; p.style.flexWrap = 'nowrap'; } },
    scrollHorizontal() { const p = window.AEGIS_RIBBON_CMD.getPaper(); if (p) { p.style.flexDirection = 'row'; p.style.flexWrap = 'nowrap'; } }
});
