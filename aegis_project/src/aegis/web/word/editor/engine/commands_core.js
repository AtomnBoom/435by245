// ==========================================================================
// WORD/ENGINE/COMMANDS_CORE.JS — ЯДРО КОМАНД, DOM-ВЫДЕЛЕНИЕ И ФОРМАТ ПО ОБРАЗЦУ
// ==========================================================================

window.AEGIS_CMD_HANDLERS = window.AEGIS_CMD_HANDLERS || {};

window.AEGIS_RIBBON_CMD = {
    painterBuffer: null,
    trackChangesActive: false,
    zoomLevel: 100,

    getPaper() { return document.getElementById('a4PaperSheet'); },
    getActivePage() {
        const sel = window.getSelection();
        const el = sel?.anchorNode ? (sel.anchorNode.nodeType === 3 ? sel.anchorNode.parentElement : sel.anchorNode) : null;
        return el?.closest('.a4-page-card') || this.getPaper()?.querySelector('.a4-page-card:last-child');
    },
    getActiveBlock() {
        const sel = window.getSelection();
        const page = this.getActivePage();
        if (!sel || !sel.anchorNode || !page?.contains(sel.anchorNode)) return null;
        if (sel.anchorNode.nodeType === 3 && sel.anchorNode.parentNode === page && sel.anchorNode.nodeValue.trim().length > 0) {
            const offset = sel.anchorOffset;
            const textNode = sel.anchorNode;
            const p = document.createElement('p');
            page.insertBefore(p, textNode);
            p.appendChild(textNode);
            const r = document.createRange();
            r.setStart(textNode, Math.min(offset, textNode.nodeValue.length));
            r.collapse(true);
            sel.removeAllRanges();
            sel.addRange(r);
            return p;
        }
        const el = sel.anchorNode.nodeType === 3 ? sel.anchorNode.parentElement : sel.anchorNode;
        const hit = el?.closest('p, h1, h2, h3, h4, blockquote, li, td, th, div');
        return (hit && hit !== page && page.contains(hit)) ? hit : null;
    },

    getSelectedBlocks() {
        const sel = window.getSelection();
        const paper = this.getPaper();
        if (!sel || sel.rangeCount === 0 || !paper) return [];
        const range = sel.getRangeAt(0);
        if (range.collapsed) {
            const single = this.getActiveBlock();
            return single ? [single] : [];
        }
        const selRect = range.getBoundingClientRect();
        const all = Array.from(paper.querySelectorAll('.a4-page-card p, .a4-page-card > div, .a4-page-card h1, .a4-page-card h2, .a4-page-card h3, .a4-page-card blockquote, .a4-page-card li'));
        return all.filter(b => {
            const r = b.getBoundingClientRect();
            return r.bottom >= selRect.top && r.top <= selRect.bottom;
        });
    },

    wrapSelectionWithSpan(styleObj) {
        const sel = window.getSelection();
        if (!sel || sel.rangeCount === 0) return false;
        const range = sel.getRangeAt(0);
        if (range.collapsed) return false;
        const span = document.createElement('span');
        Object.assign(span.style, styleObj);
        try {
            const frag = range.extractContents();
            span.appendChild(frag);
            range.insertNode(span);
            sel.removeAllRanges();
            const nr = document.createRange();
            nr.selectNodeContents(span);
            sel.addRange(nr);
            return true;
        } catch (e) { return false; }
    },
    insertHtmlAtCursor(html) {
        const sel = window.getSelection();
        const page = this.getActivePage();
        if (!page) return;
        if (sel && sel.rangeCount > 0 && page.contains(sel.anchorNode)) {
            const range = sel.getRangeAt(0);
            range.deleteContents();
            const tpl = document.createElement('template');
            tpl.innerHTML = html;
            const frag = tpl.content;
            const last = frag.lastChild;
            range.insertNode(frag);
            if (last) {
                range.setStartAfter(last);
                range.collapse(true);
                sel.removeAllRanges();
                sel.addRange(range);
            }
        } else {
            page.insertAdjacentHTML('beforeend', html);
        }
    },
    captureFormatPainter() {
        const sel = window.getSelection();
        const el = sel?.anchorNode ? (sel.anchorNode.nodeType === 3 ? sel.anchorNode.parentElement : sel.anchorNode) : null;
        if (!el || !this.getPaper()?.contains(el)) return;
        const cs = window.getComputedStyle(el);
        this.painterBuffer = {
            fontFamily: cs.fontFamily, fontSize: cs.fontSize, fontWeight: cs.fontWeight,
            fontStyle: cs.fontStyle, textDecoration: cs.textDecorationLine,
            color: cs.color, backgroundColor: cs.backgroundColor
        };
        document.body.style.cursor = 'crosshair';
    },
    applyFormatPainter() {
        if (!this.painterBuffer) return;
        this.wrapSelectionWithSpan(this.painterBuffer);
        this.painterBuffer = null;
        document.body.style.cursor = '';
        this.commit();
    },
    commit() {
        const ed = window.__aegisDocEditor;
        const paper = this.getPaper();
        if (ed && paper) {
            ed.getDoc().htmlBody = paper.innerHTML;
            ed.save(true, false);
        }
    },
    exec(cmd, val) {
        if (!cmd) return;
        window.__aegisDocEditor?.pushHistory?.();
        if (typeof window.AEGIS_CMD_HANDLERS[cmd] === 'function') {
            window.AEGIS_CMD_HANDLERS[cmd](val);
        } else if (window.AEGIS_PREFIX_DISPATCHER) {
            window.AEGIS_PREFIX_DISPATCHER(cmd, val);
        }
        this.commit();
    }
};
// ==========================================================================
// WORD/ENGINE/COMMANDS_CORE.JS — ПОИСК/ЗАМЕНА, ТАБУЛЯЦИЯ И СОБЫТИЯ ЛИСТА
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
    const paper = document.getElementById('a4PaperSheet');

    paper?.addEventListener('mouseup', () => {
        if (window.AEGIS_RIBBON_CMD.painterBuffer) {
            window.AEGIS_RIBBON_CMD.applyFormatPainter();
        }
    });

    paper?.addEventListener('keydown', (e) => {
        const sel = window.getSelection();
        if (e.key === 'Backspace') {
            const page = window.AEGIS_RIBBON_CMD.getActivePage();
            const prevPage = page?.previousElementSibling;
            if (sel && sel.isCollapsed && sel.rangeCount > 0 && page && prevPage?.classList.contains('a4-page-card')) {
                const isEmptyPage = page.innerText.replace(/[\u200B-\u200D\uFEFF\s]/g, '') === '' && !page.querySelector('img, table, svg, hr');
                if (isEmptyPage) {
                    const range = sel.getRangeAt(0);
                    const rBefore = document.createRange();
                    rBefore.setStart(page, 0);
                    rBefore.setEnd(range.startContainer, range.startOffset);
                    const blocksBefore = rBefore.cloneContents().querySelectorAll('p, div, h1, h2, h3, h4, li, br').length;
                    if (blocksBefore <= 1) {
                        e.preventDefault();
                        window.__aegisDocEditor?.pushHistory?.();
                        page.remove();
                        const target = prevPage.lastElementChild || prevPage;
                        const nr = document.createRange();
                        nr.selectNodeContents(target);
                        nr.collapse(false);
                        sel.removeAllRanges();
                        sel.addRange(nr);
                        window.syncAegisRulers?.();
                        window.AEGIS_RIBBON_CMD.commit();
                        return;
                    }
                }
            }
        }
        if (e.key !== 'Tab') return;
        if (!sel || sel.rangeCount === 0) return;
        const node = sel.anchorNode?.nodeType === 3 ? sel.anchorNode.parentElement : sel.anchorNode;
        if (node?.closest('table')) return;
        e.preventDefault();

        const range = sel.getRangeAt(0);
        const caretRect = range.getBoundingClientRect();
        const rulerTrack = document.querySelector('#aegisWordRuler .ruler-track');
        const trackRect = rulerTrack?.getBoundingClientRect();
        const zoom = (window.AEGIS_RIBBON_CMD?.zoomLevel || 100) / 100;
        const curX = trackRect ? ((caretRect.left - trackRect.left) / zoom) : 113;

        const allStops = (window.AEGIS_TAB_STOPS || []).slice().sort((a, b) => a.x - b.x);
        const nextIdx = allStops.findIndex(s => s.x > curX + 4);
        const targetStop = nextIdx !== -1 ? allStops[nextIdx] : null;
        const targetX = targetStop ? targetStop.x : (curX + 47.2);
        const jumpPx = Math.max(12, Math.round(targetX - curX));

        window.AEGIS_RIBBON_CMD.insertHtmlAtCursor(`<span class="aegis-tab-spacer" data-tab-idx="${nextIdx}" data-base-x="${Math.round(curX)}" contenteditable="false" style="display:inline-block;width:${jumpPx}px;">&nbsp;</span>`);
        window.AEGIS_RIBBON_CMD.commit();
    });

    paper?.addEventListener('beforeinput', (e) => {
        if (!window.AEGIS_RIBBON_CMD.trackChangesActive || e.inputType !== 'insertText' || !e.data) return;
        e.preventDefault();
        window.AEGIS_RIBBON_CMD.insertHtmlAtCursor(`<span class="aegis-tracked-ins">${e.data}</span>`);
        window.AEGIS_RIBBON_CMD.commit();
    });

    document.addEventListener('selectionchange', () => {
        const sel = window.getSelection();
        const hasSel = Boolean(sel && !sel.isCollapsed && paper?.contains(sel.anchorNode));
        window.AEGIS_RIBBON_UI?.syncLocks?.({ hasSelection: hasSel });
    });

    const findInp = document.getElementById('docFindInput');
    const replInp = document.getElementById('docReplaceInput');
    const statusEl = document.getElementById('docFindStatus');
    let matches = [], matchIdx = -1;

    const collectMatches = () => {
        matches = []; matchIdx = -1;
        const q = (findInp?.value || '').trim();
        if (!q || !paper) { if (statusEl) statusEl.textContent = ''; return; }
        const walker = document.createTreeWalker(paper, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
            let pos = 0, idx;
            const lowText = node.nodeValue.toLowerCase(), lowQ = q.toLowerCase();
            while ((idx = lowText.indexOf(lowQ, pos)) !== -1) {
                matches.push({ node, start: idx, end: idx + q.length });
                pos = idx + q.length;
            }
        }
        if (statusEl) statusEl.textContent = matches.length ? `Найдено: ${matches.length}` : 'Не найдено';
    };

    const selectMatch = (idx) => {
        if (!matches.length) return;
        matchIdx = (idx + matches.length) % matches.length;
        const m = matches.at(matchIdx);
        const r = document.createRange();
        r.setStart(m.node, m.start); r.setEnd(m.node, m.end);
        const sel = window.getSelection();
        sel.removeAllRanges(); sel.addRange(r);
        m.node.parentElement?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (statusEl) statusEl.textContent = `${matchIdx + 1} из ${matches.length}`;
    };

    findInp?.addEventListener('input', () => { collectMatches(); if (matches.length) selectMatch(0); });
    document.getElementById('docFindNextBtn')?.addEventListener('click', () => { if (!matches.length) collectMatches(); selectMatch(matchIdx + 1); });
    document.getElementById('docFindPrevBtn')?.addEventListener('click', () => { if (!matches.length) collectMatches(); selectMatch(matchIdx - 1); });

    document.getElementById('docReplaceOneBtn')?.addEventListener('click', () => {
        if (!matches.length) collectMatches();
        if (!matches.length) return;
        window.__aegisDocEditor?.pushHistory?.();
        const m = matches.at(Math.max(0, matchIdx));
        const val = replInp?.value ?? '';
        m.node.nodeValue = m.node.nodeValue.slice(0, m.start) + val + m.node.nodeValue.slice(m.end);
        window.AEGIS_RIBBON_CMD.commit();
        collectMatches();
    });

    document.getElementById('docReplaceAllBtn')?.addEventListener('click', () => {
        const q = (findInp?.value || '').trim();
        if (!q || !paper) return;
        window.__aegisDocEditor?.pushHistory?.();
        const val = replInp?.value ?? '';
        const walker = document.createTreeWalker(paper, NodeFilter.SHOW_TEXT);
        let node, count = 0;
        while ((node = walker.nextNode())) {
            if (node.nodeValue.includes(q)) {
                const parts = node.nodeValue.split(q);
                count += parts.length - 1;
                node.nodeValue = parts.join(val);
            }
        }
        window.AEGIS_RIBBON_CMD.commit();
        if (statusEl) statusEl.textContent = `Заменено: ${count}`;
    });

    document.getElementById('docFindCloseBtn')?.addEventListener('click', () => {
        document.getElementById('docFindReplaceBar').style.display = 'none';
    });
});
(function initAutoPaginationAndHdrFtr() {
    let isPaginating = false;

    const getContentBlocks = (pg) => Array.from(pg.children).filter(el =>
        !el.classList.contains('aegis-page-header-slot') &&
        !el.classList.contains('aegis-page-footer-slot') &&
        !el.classList.contains('aegis-watermark-overlay')
    );

    const runAutoPagination = () => {
        if (isPaginating) return;
        const paper = document.getElementById('a4PaperSheet');
        if (!paper || paper.classList.contains('web-layout-mode')) return;
        isPaginating = true;

        try {
            const isOverflowing = (pageEl) => {
                const blks = getContentBlocks(pageEl);
                if (!blks.length) return false;
                const pRect = pageEl.getBoundingClientRect();
                const zoom = (window.AEGIS_RIBBON_CMD?.zoomLevel || 100) / 100;
                const rawPadB = parseFloat(window.getComputedStyle(pageEl).paddingBottom) || 38;
                const padB = rawPadB * zoom;
                const limitBottom = pRect.bottom - padB + 2;
                return blks.some(el => el.getBoundingClientRect().bottom > limitBottom);
            };

            const pages = Array.from(paper.querySelectorAll('.a4-page-card'));
            for (let i = 0; i < pages.length; i++) {
                const pg = pages[i];
                let guard = 0;
                while (isOverflowing(pg) && guard++ < 1500) {
                    const blocks = getContentBlocks(pg);
                    if (blocks.length <= 1 && blocks.at(0)?.tagName !== 'TABLE') {
                        const onlyBlk = blocks.at(0);
                        if (!onlyBlk || onlyBlk.textContent.trim().length < 20) break;
                        const words = onlyBlk.innerText.split(/(\s+)/);
                        if (words.length <= 3) break;
                        const tail = document.createElement(onlyBlk.tagName.toLowerCase());
                        tail.style.cssText = onlyBlk.style.cssText;
                        const moved = [];
                        while (isOverflowing(pg) && words.length > 2) {
                            moved.unshift(words.pop());
                            onlyBlk.textContent = words.join('');
                        }
                        tail.textContent = moved.join('').trimStart();
                        let nextPg = pg.nextElementSibling;
                        if (!nextPg || !nextPg.classList.contains('a4-page-card')) {
                            nextPg = Object.assign(document.createElement('div'), { className: 'a4-page-card', contentEditable: 'true', spellcheck: true });
                            pg.after(nextPg);
                            pages.push(nextPg);
                        }
                        nextPg.prepend(tail);
                        break;
                    }
                    const lastBlk = blocks.at(-1);
                    let nextPg = pg.nextElementSibling;
                    if (!nextPg || !nextPg.classList.contains('a4-page-card')) {
                        nextPg = Object.assign(document.createElement('div'), {
                            className: 'a4-page-card',
                            contentEditable: 'true',
                            spellcheck: true
                        });
                        pg.after(nextPg);
                        pages.push(nextPg);
                    }
                    if (lastBlk.tagName === 'TABLE') {
                        const rows = Array.from(lastBlk.querySelectorAll(':scope > tbody > tr'));
                        let nextTbl = nextPg.querySelector(':scope > table.aegis-split-cont');
                        if (!nextTbl) {
                            nextTbl = lastBlk.cloneNode(false);
                            nextTbl.classList.add('aegis-split-cont');
                            const cg = lastBlk.querySelector('colgroup');
                            if (cg) nextTbl.appendChild(cg.cloneNode(true));
                            nextTbl.appendChild(document.createElement('tbody'));
                            const firstNext = getContentBlocks(nextPg).at(0);
                            if (firstNext) nextPg.insertBefore(nextTbl, firstNext);
                            else nextPg.appendChild(nextTbl);
                        }
                        if (rows.length > 1) {
                            nextTbl.querySelector('tbody').prepend(rows.at(-1));
                            continue;
                        }
                        // Если осталась 1 высокая строка — разрезаем её по вложенным блокам (включая вложенные таблицы)
                        const singleRow = rows.at(0);
                        const cells = singleRow ? Array.from(singleRow.children) : [];
                        const childSelector = ':scope > p, :scope > div, :scope > ul, :scope > ol, :scope > table';
                        const maxParas = Math.max(0, ...cells.map(td => td.querySelectorAll(childSelector).length));
                        if (maxParas > 1) {
                            const splitRow = singleRow.cloneNode(false);
                            cells.forEach(td => {
                                const newTd = td.cloneNode(false);
                                const pList = Array.from(td.querySelectorAll(childSelector));
                                if (pList.length > 1) newTd.appendChild(pList.at(-1));
                                else newTd.innerHTML = '<br>';
                                splitRow.appendChild(newTd);
                            });
                            const existingSplit = nextTbl.querySelector('tbody > tr.aegis-split-row');
                            if (existingSplit) {
                                Array.from(existingSplit.children).forEach((etd, idx) => {
                                    const movedEl = splitRow.children[idx]?.firstElementChild;
                                    if (movedEl && movedEl.tagName !== 'BR') etd.prepend(movedEl);
                                });
                            } else {
                                splitRow.classList.add('aegis-split-row');
                                nextTbl.querySelector('tbody').prepend(splitRow);
                            }
                            continue;
                        }
                        const nestedTbl = cells.map(td => td.querySelector(':scope > table')).find(Boolean);
                        if (nestedTbl) {
                            const nRows = Array.from(nestedTbl.querySelectorAll(':scope > tbody > tr'));
                            if (nRows.length > 1) {
                                let nextNested = nextTbl.querySelector('table.aegis-nested-cont');
                                if (!nextNested) {
                                    const splitRow = singleRow.cloneNode(false);
                                    cells.forEach(td => {
                                        const newTd = td.cloneNode(false);
                                        if (td.contains(nestedTbl)) {
                                            nextNested = nestedTbl.cloneNode(false);
                                            nextNested.classList.add('aegis-nested-cont');
                                            const ncg = nestedTbl.querySelector('colgroup');
                                            if (ncg) nextNested.appendChild(ncg.cloneNode(true));
                                            nextNested.appendChild(document.createElement('tbody'));
                                            newTd.appendChild(nextNested);
                                        }
                                        splitRow.appendChild(newTd);
                                    });
                                    nextTbl.querySelector('tbody').prepend(splitRow);
                                }
                                nextNested.querySelector('tbody').prepend(nRows.at(-1));
                                continue;
                            }
                        }
                        const tallestTd = cells.reduce((best, td) => (td.innerText.length > (best?.innerText.length || 0) ? td : best), null);
                        if (tallestTd && tallestTd.innerText.trim().length > 40) {
                            const words = tallestTd.innerText.split(/(\s+)/);
                            if (words.length > 4) {
                                const splitRow = singleRow.cloneNode(false);
                                const movedWords = [];
                                cells.forEach(td => {
                                    const newTd = td.cloneNode(false);
                                    newTd.innerHTML = '<p><br></p>';
                                    splitRow.appendChild(newTd);
                                });
                                const targetIdx = cells.indexOf(tallestTd);
                                while (isOverflowing(pg) && words.length > 2) {
                                    movedWords.unshift(words.pop());
                                    tallestTd.innerHTML = `<p>${words.join('')}</p>`;
                                }
                                splitRow.children[targetIdx].innerHTML = `<p>${movedWords.join('').trimStart()}</p>`;
                                nextTbl.querySelector('tbody').prepend(splitRow);
                                continue;
                            }
                        }
                        break;
                    }

                    const sel = window.getSelection();
                    const wasInside = sel && sel.anchorNode && lastBlk.contains(sel.anchorNode);
                    const firstNext = getContentBlocks(nextPg).at(0);
                    if (firstNext) nextPg.insertBefore(lastBlk, firstNext);
                    else nextPg.appendChild(lastBlk);

                    if (wasInside && sel) {
                        const nr = document.createRange();
                        nr.selectNodeContents(lastBlk);
                        nr.collapse(false);
                        sel.removeAllRanges();
                        sel.addRange(nr);
                        lastBlk.scrollIntoView({ block: 'nearest' });
                    }
                }
                // Обратное подтягивание абзацев и строк таблиц со следующей страницы
                let nextPg = pg.nextElementSibling;
                while (nextPg && nextPg.classList.contains('a4-page-card')) {
                    const nextBlocks = getContentBlocks(nextPg);
                    const firstNext = nextBlocks.at(0);
                    if (!firstNext) { nextPg.remove(); nextPg = pg.nextElementSibling; continue; }
                    if (firstNext.classList.contains('aegis-split-cont') && pg.lastElementChild?.tagName === 'TABLE') {
                        const firstRow = firstNext.querySelector('tbody > tr');
                        const prevTbody = pg.lastElementChild.querySelector('tbody');
                        if (firstRow && prevTbody) {
                            prevTbody.appendChild(firstRow);
                            if (isOverflowing(pg)) {
                                firstNext.querySelector('tbody').prepend(firstRow);
                                break;
                            }
                            if (!firstNext.querySelector('tbody > tr')) firstNext.remove();
                            if (getContentBlocks(nextPg).length === 0) { nextPg.remove(); nextPg = pg.nextElementSibling; }
                            continue;
                        }
                    }
                    pg.appendChild(firstNext);
                    if (isOverflowing(pg)) {
                        nextPg.insertBefore(firstNext, nextPg.firstChild);
                        break;
                    }
                    if (getContentBlocks(nextPg).length === 0) {
                        nextPg.remove();
                        nextPg = pg.nextElementSibling;
                    }
                }
            }
            const allPgs = Array.from(paper.querySelectorAll('.a4-page-card'));
            while (allPgs.length > 1 && getContentBlocks(allPgs.at(-1)).length === 0) {
                allPgs.pop().remove();
            }
            window.syncAegisRulers?.();

        } finally {
            isPaginating = false;
        }
    };
    window.runAegisAutoPagination = runAutoPagination;

    document.addEventListener('input', (e) => {
        const slot = e.target.closest?.('.aegis-page-header-slot, .aegis-page-footer-slot');
        if (slot) {
            const cls = slot.classList.contains('aegis-page-header-slot') ? '.aegis-page-header-slot' : '.aegis-page-footer-slot';
            document.querySelectorAll('#a4PaperSheet ' + cls).forEach(other => {
                if (other !== slot) other.innerHTML = slot.innerHTML;
            });
            return;
        }
        if (e.target.closest?.('#a4PaperSheet')) {
            requestAnimationFrame(runAutoPagination);
        }
    }, true);

    document.addEventListener('dblclick', (e) => {
        const page = e.target.closest?.('.a4-page-card');
        if (!page) return;
        const rect = page.getBoundingClientRect();
        const zoom = (window.AEGIS_RIBBON_CMD?.zoomLevel || 100) / 100;
        const padT = (parseFloat(window.getComputedStyle(page).paddingTop) || 75 * zoom);
        const padB = (parseFloat(window.getComputedStyle(page).paddingBottom) || 75 * zoom);
        const relY = e.clientY - rect.top;

        if (relY <= padT || relY >= rect.height - padB) {
            const isTop = relY <= padT;
            const cls = isTop ? 'aegis-page-header-slot' : 'aegis-page-footer-slot';
            document.querySelectorAll('#a4PaperSheet .a4-page-card').forEach(p => {
                p.classList.add('is-editing-hdrftr');
                if (!p.querySelector('.' + cls)) {
                    const slot = Object.assign(document.createElement('div'), {
                        className: cls,
                        contentEditable: 'true',
                        innerHTML: isTop ? 'Верхний колонтитул' : 'Нижний колонтитул'
                    });
                    p.appendChild(slot);
                }
            });
            const targetSlot = page.querySelector('.' + cls);
            if (targetSlot) {
                targetSlot.focus();
                const r = document.createRange();
                r.selectNodeContents(targetSlot);
                const s = window.getSelection();
                s.removeAllRanges();
                s.addRange(r);
            }
        } else if (page.classList.contains('is-editing-hdrftr')) {
            document.querySelectorAll('#a4PaperSheet .a4-page-card').forEach(p => p.classList.remove('is-editing-hdrftr'));
            window.AEGIS_RIBBON_CMD?.commit?.();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && document.querySelector('.a4-page-card.is-editing-hdrftr')) {
            document.querySelectorAll('#a4PaperSheet .a4-page-card').forEach(p => p.classList.remove('is-editing-hdrftr'));
            window.AEGIS_RIBBON_CMD?.commit?.();
        }
    });
})();
(function initEditorContextMenu() {
    document.addEventListener('contextmenu', (e) => {
        const page = e.target.closest?.('.a4-page-card');
        if (!page) return;
        e.preventDefault();
        document.getElementById('aegisEditorCtxMenu')?.remove();

        const inTable = Boolean(e.target.closest('td, th'));
        const items = [
            { label: 'Вырезать (Ctrl+X)', action: () => document.execCommand('cut') },
            { label: 'Копировать (Ctrl+C)', action: () => document.execCommand('copy') },
            { label: 'Вставить (Ctrl+V)', action: () => window.AEGIS_RIBBON_CMD.exec('pastePlain') },
            { sep: true },
            { label: 'Шрифт...', action: () => window.openWordDialog?.('dlgFont') },
            { label: 'Абзац...', action: () => window.openWordDialog?.('dlgParagraph') },
            { label: 'Создать примечание', action: () => window.AEGIS_RIBBON_CMD.exec('addComment') }
        ];
        if (inTable) {
            items.push(
                { sep: true },
                { label: 'Вставить строку ниже', action: () => window.AEGIS_RIBBON_CMD.exec('tblAddRowBelow') },
                { label: 'Вставить столбец справа', action: () => window.AEGIS_RIBBON_CMD.exec('tblAddColRight') },
                { label: 'Удалить строку', action: () => window.AEGIS_RIBBON_CMD.exec('tblDelRow') }
            );
        }

        const menu = Object.assign(document.createElement('div'), { id: 'aegisEditorCtxMenu', className: 'rb-dropdown-menu' });
        menu.style.left = Math.min(window.innerWidth - 230, e.clientX) + 'px';
        menu.style.top = Math.min(window.innerHeight - 280, e.clientY) + 'px';
        items.forEach(it => {
            if (it.sep) { menu.appendChild(Object.assign(document.createElement('div'), { className: 'rb-dropdown-sep' })); return; }
            const row = Object.assign(document.createElement('div'), { className: 'rb-dropdown-item', textContent: it.label });
            row.onclick = () => { menu.remove(); it.action(); };
            menu.appendChild(row);
        });
        document.body.appendChild(menu);
        const close = () => { menu.remove(); document.removeEventListener('mousedown', onOut); };
        const onOut = (ev) => { if (!menu.contains(ev.target)) close(); };
        setTimeout(() => document.addEventListener('mousedown', onOut), 10);
    });
})();
