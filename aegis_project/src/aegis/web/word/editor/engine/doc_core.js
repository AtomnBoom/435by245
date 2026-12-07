// ==========================================================================
// WORD/ENGINE/DOC_CORE.JS — ЯДРО ДОКУМЕНТА, UNDO/REDO СТЕК, СТРУКТУРА И ЧАТ ИИ
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
    const PROJECTS_STORAGE_KEY = 'aegis_projects_v1';
    const PENDING_IMPORT_KEY = 'aegis_pending_import_file';
    const ACTIVE_DOC_KEY = 'aegis_active_doc_id';

    const titleInput = document.getElementById('docTitleInput');
    const saveStatus = document.getElementById('docSaveStatus');
    const paperSheet = document.getElementById('a4PaperSheet');
    const outlineList = document.getElementById('docOutlineList');
    const outlineTooltip = document.getElementById('outlinePreviewTooltip');
    const aiMessages = document.getElementById('docAiMessages');
    const aiInput = document.getElementById('docAiInput');
    const qaUndoBtn = document.getElementById('qaUndoBtn');
    const qaRedoBtn = document.getElementById('qaRedoBtn');

    const urlParams = new URLSearchParams(window.location.search);
    const isImportMode = urlParams.get('import') === '1';
    const isNewMode = urlParams.get('new') === '1';

    let collapsedOutlineIds = new Set();
    let outlineTooltipTimer = null;

    // Стек отмены и повтора по словам и действиям (как в Word)
    const historyState = { undo: [], redo: [], lastCommittedHtml: '', lastCaret: 0, lastAction: '', timer: null };

    function getCaretGlobalOffset(root) {
        const sel = window.getSelection();
        if (!sel || sel.rangeCount === 0 || !root?.contains(sel.anchorNode)) return 0;
        const r = sel.getRangeAt(0).cloneRange();
        r.selectNodeContents(root);
        r.setEnd(sel.anchorNode, sel.anchorOffset);
        return r.toString().length;
    }

    function restoreCaretGlobalOffset(root, targetOffset) {
        if (!root) return;
        const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        let node, passed = 0;
        while ((node = w.nextNode())) {
            const len = node.nodeValue.length;
            if (passed + len >= targetOffset) {
                const r = document.createRange();
                r.setStart(node, Math.max(0, targetOffset - passed));
                r.collapse(true);
                const sel = window.getSelection();
                sel.removeAllRanges();
                sel.addRange(r);
                return;
            }
            passed += len;
        }
    }

    let currentDoc = {
        id: 'doc_' + Date.now(),
        type: 'document',
        title: 'Новый документ',
        htmlBody: '<div class="a4-page-card" contenteditable="true" spellcheck="true"><p><br></p></div>',
        updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        versions: []
    };

    function escapeHtml(str) {
        return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function updateHistoryButtons() {
        if (qaUndoBtn) qaUndoBtn.disabled = historyState.undo.length === 0;
        if (qaRedoBtn) qaRedoBtn.disabled = historyState.redo.length === 0;
        window.AEGIS_RIBBON_UI?.syncLocks?.({
            canUndo: historyState.undo.length > 0,
            canRedo: historyState.redo.length > 0
        });
    }

    function pushUndoSnapshot(force = false) {
        if (!paperSheet) return;
        const currentHtml = paperSheet.innerHTML;
        if (!force && currentHtml === historyState.lastCommittedHtml) return;
        if (historyState.lastCommittedHtml) {
            historyState.undo.push({ html: historyState.lastCommittedHtml, caret: historyState.lastCaret });
            if (historyState.undo.length > 60) historyState.undo.shift();
            historyState.redo = [];
        }
        historyState.lastCommittedHtml = currentHtml;
        historyState.lastCaret = getCaretGlobalOffset(paperSheet);
        updateHistoryButtons();
    }

    function performUndo() {
        if (!historyState.undo.length || !paperSheet) return;
        historyState.redo.push({ html: paperSheet.innerHTML, caret: getCaretGlobalOffset(paperSheet) });
        const prev = historyState.undo.pop();
        paperSheet.innerHTML = prev.html;
        historyState.lastCommittedHtml = prev.html;
        historyState.lastCaret = prev.caret;
        currentDoc.htmlBody = prev.html;
        restoreCaretGlobalOffset(paperSheet, prev.caret);
        saveDocumentToStorage(true, true);
        updateHistoryButtons();
    }

    function performRedo() {
        if (!historyState.redo.length || !paperSheet) return;
        historyState.undo.push({ html: paperSheet.innerHTML, caret: getCaretGlobalOffset(paperSheet) });
        const next = historyState.redo.pop();
        paperSheet.innerHTML = next.html;
        historyState.lastCommittedHtml = next.html;
        historyState.lastCaret = next.caret;
        currentDoc.htmlBody = next.html;
        restoreCaretGlobalOffset(paperSheet, next.caret);
        saveDocumentToStorage(true, true);
        updateHistoryButtons();
    }

    function loadInitialDocument() {
        let allProjects = [];
        try { allProjects = JSON.parse(localStorage.getItem(PROJECTS_STORAGE_KEY) || '[]'); } catch (e) {}

        const activeId = urlParams.get('project_id') || (!isNewMode && !isImportMode ? localStorage.getItem(ACTIVE_DOC_KEY) : null);
        let isExisting = false;

        if (activeId) {
            const found = allProjects.find(p => String(p.id) === String(activeId));
            if (found) {
                currentDoc = found;
                isExisting = true;
                if (!currentDoc.htmlBody && Array.isArray(currentDoc.blocks)) {
                    currentDoc.htmlBody = currentDoc.blocks.map(b =>
                        b.type === 'heading' ? `<h2>${escapeHtml(b.text)}</h2>` : `<p>${escapeHtml(b.text || '')}</p>`
                    ).join('');
                }
            }
        }

        if (!isExisting && isImportMode) {
            try {
                const rawImport = sessionStorage.getItem(PENDING_IMPORT_KEY);
                if (rawImport) {
                    const imp = JSON.parse(rawImport);
                    sessionStorage.removeItem(PENDING_IMPORT_KEY);
                    currentDoc.title = imp.name.replace(/\.[^/.]+$/, '');
                    if (imp.htmlContent && imp.htmlContent.trim().length > 0) {
                        currentDoc.htmlBody = imp.htmlContent;
                    } else if (imp.textContent && imp.textContent.trim().length > 0) {
                        currentDoc.htmlBody = imp.textContent.split(/\r?\n/).map(l => `<p>${escapeHtml(l) || '<br>'}</p>`).join('');
                    }
                }
            } catch (e) {}
        }

        localStorage.setItem(ACTIVE_DOC_KEY, String(currentDoc.id));
        window.history.replaceState({}, document.title, `doc_editor.html?project_id=${encodeURIComponent(currentDoc.id)}`);

        if (titleInput) titleInput.value = currentDoc.title || 'Новый документ';
        document.title = `A.E.G.I.S. — ${currentDoc.title || 'Новый документ'}`;

        if (urlParams.get('fresh') === '1' || !currentDoc.versions || currentDoc.versions.length === 0) {
            currentDoc.versions = [];
            createVersionSnapshot('Начальная версия');
        }
        saveDocumentToStorage(false, true);
    }
// ==========================================================================
// WORD/ENGINE/DOC_CORE.JS — СОХРАНЕНИЕ, СТАТИСТИКА, СТРУКТУРА И ВЕРСИИ
// ==========================================================================

    function saveDocumentToStorage(showSavingState = true, skipHistory = false) {
        if (!skipHistory) {
            clearTimeout(historyState.timer);
            historyState.timer = setTimeout(() => pushUndoSnapshot(false), 450);
        }
        if (showSavingState && saveStatus) saveStatus.textContent = 'Сохранение...';
        currentDoc.updatedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        let allProjects = [];
        try { allProjects = JSON.parse(localStorage.getItem(PROJECTS_STORAGE_KEY) || '[]'); } catch (e) {}
        const idx = allProjects.findIndex(p => String(p.id) === String(currentDoc.id));
        if (idx !== -1) allProjects[idx] = currentDoc;
        else allProjects.unshift(currentDoc);

        try { localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(allProjects)); } catch (e) {}
        if (saveStatus) setTimeout(() => { saveStatus.textContent = `Сохранено в ${currentDoc.updatedAt}`; }, 200);
        updateDocumentStatistics();
        renderMultiLevelOutline();
    }

    function updateDocumentStatistics() {
        window.syncLiveWordCounter?.();
    }

    function detectHeadingLevel(el) {
        const tag = el.tagName.toUpperCase();
        let level = parseInt(tag.replace('H', ''), 10) || 1;
        const text = el.textContent.trim();
        const numMatch = text.match(/^(\d+(?:\.\d+)*)/);
        if (numMatch) {
            const dotsCount = (numMatch.at(1).match(/\./g) || []).length;
            level = Math.max(level, dotsCount + 1);
        }
        return level;
    }

    function extractSectionPreview(headingEl) {
        const lines = [];
        let next = headingEl.nextElementSibling;
        while (next && !/^H[1-6]$/.test(next.tagName)) {
            const txt = next.innerText.trim();
            if (txt) lines.push(txt);
            if (lines.join(' ').length > 220) break;
            next = next.nextElementSibling;
        }
        return lines.length > 0 ? lines.join('\n').slice(0, 240) : 'Пустой подраздел';
    }

    function renderMultiLevelOutline() {
        if (!outlineList || !paperSheet) return;
        outlineList.innerHTML = '';
        const headings = Array.from(paperSheet.querySelectorAll('h1, h2, h3, h4, h5, h6'));

        if (headings.length === 0) {
            outlineList.innerHTML = '<div style="font-size:12px; color:#52525B; padding:4px 8px;">Нет заголовков</div>';
            return;
        }

        const items = headings.map((h, idx) => {
            if (!h.dataset.secId) h.dataset.secId = 'sec_' + idx;
            return { el: h, id: h.dataset.secId, level: detectHeadingLevel(h), title: h.textContent.trim() || 'Без названия' };
        });

        let hideUntilLevel = null;
        items.forEach((item, idx) => {
            if (hideUntilLevel !== null) {
                if (item.level > hideUntilLevel) return;
                hideUntilLevel = null;
            }
            const hasChildren = items[idx + 1] && items[idx + 1].level > item.level;
            const isCollapsed = collapsedOutlineIds.has(item.id);
            if (hasChildren && isCollapsed) hideUntilLevel = item.level;

            const row = document.createElement('div');
            row.className = 'outline-tree-row';
            row.style.paddingLeft = `${6 + (item.level - 1) * 14}px`;

            const arrowSpan = document.createElement('span');
            arrowSpan.className = 'outline-toggle-arrow';
            arrowSpan.textContent = hasChildren ? (isCollapsed ? '▸' : '▾') : '•';
            if (hasChildren) {
                arrowSpan.onclick = (e) => {
                    e.stopPropagation();
                    if (collapsedOutlineIds.has(item.id)) collapsedOutlineIds.delete(item.id);
                    else collapsedOutlineIds.add(item.id);
                    renderMultiLevelOutline();
                };
            }

            const textSpan = document.createElement('span');
            textSpan.className = 'outline-row-text';
            textSpan.textContent = item.title;

            row.appendChild(arrowSpan);
            row.appendChild(textSpan);

            row.onmouseenter = () => {
                clearTimeout(outlineTooltipTimer);
                outlineTooltipTimer = setTimeout(() => {
                    if (!outlineTooltip) return;
                    const rect = row.getBoundingClientRect();
                    outlineTooltip.textContent = `${item.title}\n\n${extractSectionPreview(item.el)}`;
                    outlineTooltip.style.display = 'block';
                    outlineTooltip.style.left = `${rect.right + 10}px`;
                    outlineTooltip.style.top = `${Math.max(60, Math.min(window.innerHeight - 170, rect.top))}px`;
                }, 500);
            };
            row.onmouseleave = () => {
                clearTimeout(outlineTooltipTimer);
                if (outlineTooltip) outlineTooltip.style.display = 'none';
            };
            row.onclick = () => item.el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            outlineList.appendChild(row);
        });
    }

    function createVersionSnapshot(label) {
        if (!currentDoc.versions) currentDoc.versions = [];
        const verNum = `v1.${currentDoc.versions.length}`;
        currentDoc.versions.unshift({
            ver: verNum,
            label: label,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            htmlSnapshot: paperSheet ? paperSheet.innerHTML : currentDoc.htmlBody
        });
        if (currentDoc.versions.length > 15) currentDoc.versions.pop();
        renderVersionsList();
    }

    function renderVersionsList() {
        const list = document.getElementById('versionsList');
        const label = document.getElementById('currentVersionLabel');
        if (!list) return;
        if (label && currentDoc.versions.length > 0) label.textContent = currentDoc.versions.at(0).ver;

        list.innerHTML = '';
        currentDoc.versions.forEach(v => {
            const row = document.createElement('div');
            row.className = 'version-row';
            row.innerHTML = `
                <div>
                    <div style="color:#FFF; font-weight:600;">${v.ver} · ${v.label}</div>
                    <div style="color:#71717A; font-size:10.5px;">${v.time}</div>
                </div>
                <button class="version-restore-btn">Откатить</button>
            `;
            row.querySelector('.version-restore-btn').onclick = () => {
                pushUndoSnapshot(true);
                currentDoc.htmlBody = v.htmlSnapshot;
                paperSheet.innerHTML = currentDoc.htmlBody;
                saveDocumentToStorage(true, true);
                document.getElementById('versionsPopover').style.display = 'none';
            };
            list.appendChild(row);
        });
    }
// ==========================================================================
// WORD/ENGINE/DOC_CORE.JS — ИМПОРТ ФАЙЛОВ, ИИ-МОСТ И ДЕТЕКТОР КОНТЕКСТА
// ==========================================================================

    const CODE_LANG_MAP = {
        py: 'Python', js: 'JavaScript', ts: 'TypeScript', cpp: 'C++', c: 'C',
        cs: 'C#', java: 'Java', sql: 'SQL', lua: 'Lua', html: 'HTML',
        css: 'CSS', json: 'JSON', sh: 'Shell/Bash', rs: 'Rust', go: 'Go'
    };

    function insertCodeAsListingTable(fileName, codeText) {
        pushUndoSnapshot(true);
        const ext = fileName.includes('.') ? fileName.split('.').pop().toLowerCase() : '';
        const langName = CODE_LANG_MAP[ext] || ext.toUpperCase() || 'Code';
        const linesCount = codeText.split(/\r?\n/).length;
        const targetPg = paperSheet.querySelector('.a4-page-card:last-child') || paperSheet;

        const listingHtml = `
            <table class="aegis-code-listing-table" data-code-file="${escapeHtml(fileName)}">
                <thead><tr><th>Листинг — ${escapeHtml(fileName)} [${langName} · ${linesCount} строк]</th></tr></thead>
                <tbody><tr><td>${escapeHtml(codeText)}</td></tr></tbody>
            </table><p><br></p>`;
        targetPg.insertAdjacentHTML('beforeend', listingHtml);
        currentDoc.htmlBody = paperSheet.innerHTML;
        saveDocumentToStorage(true, true);
        appendAiBubble(`Файл «${fileName}» (${langName}) вложен в виде листинг-таблицы.`, 'agent');
    }

    function handleSmartFileMerge(file) {
        if (!file || !file.name) return;
        const ext = file.name.includes('.') ? file.name.split('.').pop().toLowerCase() : '';
        createVersionSnapshot(`Импорт: ${file.name}`);
        pushUndoSnapshot(true);

        if (CODE_LANG_MAP[ext]) {
            const reader = new FileReader();
            reader.onload = () => insertCodeAsListingTable(file.name, String(reader.result || ''));
            reader.readAsText(file, 'UTF-8');
            return;
        }
        const targetPg = paperSheet.querySelector('.a4-page-card:last-child') || paperSheet;
        if (ext === 'docx' && window.mammoth) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                window.mammoth.convertToHtml({ arrayBuffer: ev.target.result }).then(res => {
                    targetPg.insertAdjacentHTML('beforeend', `<hr><p><b>Вложение из ${escapeHtml(file.name)}:</b></p>` + res.value);
                    currentDoc.htmlBody = paperSheet.innerHTML;
                    saveDocumentToStorage(true, true);
                    appendAiBubble(`Содержимое «${file.name}» добавлено в документ.`, 'agent');
                });
            };
            reader.readAsArrayBuffer(file);
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            const paragraphs = String(reader.result || '').split(/\r?\n/).map(l => `<p>${escapeHtml(l) || '<br>'}</p>`).join('');
            targetPg.insertAdjacentHTML('beforeend', `<hr><p><b>Вложение из ${escapeHtml(file.name)}:</b></p>` + paragraphs);
            currentDoc.htmlBody = paperSheet.innerHTML;
            saveDocumentToStorage(true, true);
            appendAiBubble(`Текст из «${file.name}» добавлен в документ.`, 'agent');
        };
        reader.readAsText(file, 'UTF-8');
    }

    function appendAiBubble(text, role) {
        if (!aiMessages) return;
        const d = document.createElement('div');
        d.className = `doc-ai-msg ${role}`;
        d.textContent = text;
        aiMessages.appendChild(d);
        aiMessages.scrollTop = aiMessages.scrollHeight;
    }

    let aiAttachedFiles = [];
    const aiPaneEl = document.getElementById('docAiPane');
    const aiPreviewsEl = document.getElementById('docAiFilePreviews');
    const aiFileInp = document.getElementById('docAiFileInput');

    function openAiAttachmentPreview(f) {
        const backdrop = document.getElementById('wordDialogBackdrop');
        if (!backdrop) return;
        const isImg = ['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(f.ext);
        backdrop.style.display = 'flex';
        backdrop.innerHTML = isImg
            ? `<div style="position:relative;max-width:85vw;max-height:85vh;"><img src="${f.content}" style="max-width:85vw;max-height:85vh;border-radius:12px;box-shadow:0 20px 60px rgba(0,0,0,0.9);"><button id="closePrevModal" style="position:absolute;top:10px;right:10px;width:30px;height:30px;border-radius:50%;background:#18181C;border:1px solid #3F3F46;color:#FFF;cursor:pointer;">✕</button></div>`
            : `<div class="word-dialog-window" style="width:560px;max-height:80vh;"><div style="display:flex;justify-content:space-between;align-items:center;"><b>${escapeHtml(f.name)}</b><button class="rb-btn" id="closePrevModal">✕</button></div><pre style="max-height:60vh;overflow:auto;background:#111114;padding:12px;border-radius:8px;font-size:12px;white-space:pre-wrap;">${escapeHtml(String(f.content || '').slice(0, 8000))}</pre></div>`;
        backdrop.querySelector('#closePrevModal').onclick = () => { backdrop.style.display = 'none'; backdrop.innerHTML = ''; };
        backdrop.onclick = (e) => { if (e.target === backdrop) { backdrop.style.display = 'none'; backdrop.innerHTML = ''; } };
    }

    function renderAiAttachmentTiles() {
        if (!aiPreviewsEl) return;
        aiPreviewsEl.innerHTML = '';
        aiAttachedFiles.forEach((f, idx) => {
            const isImg = ['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(f.ext);
            const extLabel = isImg ? 'IMG' : (f.ext.toUpperCase() || 'FILE');
            const tile = document.createElement('div');
            tile.className = 'doc-ai-file-tile' + (isImg ? ' has-img' : '');
            if (isImg && f.content) tile.style.backgroundImage = `url('${f.content}')`;
            tile.title = `${f.name} — нажмите для просмотра`;
            tile.innerHTML = `<span class="doc-ai-file-badge">${escapeHtml(extLabel)}</span><span class="doc-ai-file-del">&times;</span><span class="doc-ai-file-name">${escapeHtml(f.name)}</span>`;
            tile.onclick = () => openAiAttachmentPreview(f);
            tile.querySelector('.doc-ai-file-del').onclick = (e) => {
                e.stopPropagation();
                aiAttachedFiles.splice(idx, 1);
                renderAiAttachmentTiles();
            };
            aiPreviewsEl.appendChild(tile);
        });
    }

    function processAiFiles(fileList) {
        Array.from(fileList || []).forEach(file => {
            if (aiAttachedFiles.some(x => x.name === file.name)) return;
            const ext = file.name.includes('.') ? file.name.split('.').pop().toLowerCase() : '';
            const reader = new FileReader();
            reader.onload = (ev) => {
                aiAttachedFiles.push({ name: file.name, ext, size: file.size, content: ev.target.result, rawFile: file });
                renderAiAttachmentTiles();
            };
            if (file.type.startsWith('image/')) reader.readAsDataURL(file);
            else if (ext === 'docx' && window.mammoth) {
                reader.onload = (ev) => {
                    window.mammoth.extractRawText({ arrayBuffer: ev.target.result }).then(r => {
                        aiAttachedFiles.push({ name: file.name, ext, size: file.size, content: r.value, rawFile: file });
                        renderAiAttachmentTiles();
                    });
                };
                reader.readAsArrayBuffer(file);
            } else reader.readAsText(file, 'UTF-8');
        });
    }

    document.getElementById('docAiAttachBtn')?.addEventListener('click', () => aiFileInp?.click());
    aiFileInp?.addEventListener('change', (e) => { processAiFiles(e.target.files); e.target.value = ''; });

    aiInput?.addEventListener('paste', (e) => {
        const items = e.clipboardData?.items;
        if (!items) return;
        const files = [];
        for (let i = 0; i < items.length; i++) {
            const f = items[i].getAsFile();
            if (f) files.push(f.name === 'image.png' ? new File([f], `Скриншот_${Date.now()}.png`, { type: f.type }) : f);
        }
        if (files.length) { e.preventDefault(); processAiFiles(files); }
    });

    if (aiPaneEl) {
        aiPaneEl.addEventListener('dragover', (e) => { e.preventDefault(); aiPaneEl.classList.add('is-dragover'); });
        aiPaneEl.addEventListener('dragleave', () => aiPaneEl.classList.remove('is-dragover'));
        aiPaneEl.addEventListener('drop', (e) => {
            e.preventDefault(); aiPaneEl.classList.remove('is-dragover');
            if (e.dataTransfer?.files?.length) processAiFiles(e.dataTransfer.files);
        });
    }

    function handleAiCommand(promptText) {
        const filesSnapshot = [...aiAttachedFiles];
        if (!promptText && filesSnapshot.length === 0) return;

        const userLabel = filesSnapshot.length > 0
            ? `${promptText || 'Обработай прикреплённые файлы'}\n📎 Файлы: ${filesSnapshot.map(f => f.name).join(', ')}`
            : promptText;
        appendAiBubble(userLabel, 'user');
        aiAttachedFiles = [];
        renderAiAttachmentTiles();

        setTimeout(() => {
            createVersionSnapshot('Правка ассистента');
            pushUndoSnapshot(true);
            const targetPg = paperSheet.querySelector('.a4-page-card:last-child') || paperSheet;
            const low = (promptText || '').toLowerCase();

            if (filesSnapshot.length > 0) {
                filesSnapshot.forEach(f => {
                    if (CODE_LANG_MAP[f.ext]) insertCodeAsListingTable(f.name, String(f.content || ''));
                    else if (f.ext === 'png' || f.ext === 'jpg' || f.ext === 'jpeg' || f.ext === 'webp') {
                        targetPg.insertAdjacentHTML('beforeend', `<div class="aegis-shape-box" contenteditable="false" style="margin:10px 0;text-align:center;"><img src="${f.content}" style="max-width:100%;border-radius:4px;"></div><p><br></p>`);
                    } else {
                        const paras = String(f.content || '').split(/\r?\n/).filter(Boolean).map(l => `<p>${escapeHtml(l)}</p>`).join('');
                        targetPg.insertAdjacentHTML('beforeend', `<p><b>Из файла ${escapeHtml(f.name)}:</b></p>${paras}`);
                    }
                });
            } else if (low.includes('глав') || low.includes('структур')) {
                targetPg.insertAdjacentHTML('beforeend', '<h1>1 ВВЕДЕНИЕ</h1><p>Актуальность и цели документа.</p><h2>1.1 Постановка задачи</h2><p>Описание основных требований.</p><h1>2 ЗАКЛЮЧЕНИЕ</h1><p>Итоговые выводы.</p>');
            } else {
                targetPg.insertAdjacentHTML('beforeend', `<p>Дополнение A.E.G.I.S. по запросу «${escapeHtml(promptText)}»: текст сформирован с учётом контекста документа.</p>`);
            }
            currentDoc.htmlBody = paperSheet.innerHTML;
            saveDocumentToStorage(true, true);
            appendAiBubble(filesSnapshot.length ? `Обработано файлов: ${filesSnapshot.length}. Содержимое интегрировано в документ.` : 'Изменения внесены на лист.', 'agent');
        }, 250);
    }

    document.addEventListener('selectionchange', () => {
        const sel = window.getSelection();
        if (!sel || !sel.anchorNode || !paperSheet?.contains(sel.anchorNode)) return;
        const el = sel.anchorNode.nodeType === 3 ? sel.anchorNode.parentElement : sel.anchorNode;
        window.AEGIS_RIBBON_UI?.updateContextTabs?.({
            inTable: Boolean(el?.closest('table')),
            inObject: Boolean(el?.closest('img, .word-smartart-box, .word-chart-container, .aegis-shape-box'))
        });
    });
    loadInitialDocument();

    if (paperSheet) {
        paperSheet.contentEditable = 'false';
        const rawHtml = currentDoc.htmlBody || '<p><br></p>';
        paperSheet.innerHTML = rawHtml.includes('class="a4-page-card"')
            ? rawHtml
            : `<div class="a4-page-card" contenteditable="true" spellcheck="true">${rawHtml}</div>`;
        historyState.lastCommittedHtml = paperSheet.innerHTML;
        window.syncLiveWordCounter?.();
        setTimeout(() => window.runAegisAutoPagination?.(), 60);
        setTimeout(() => window.runAegisAutoPagination?.(), 260);
        paperSheet.addEventListener('input', () => {
            const sel = window.getSelection();
            if (sel && sel.anchorNode && sel.anchorNode.nodeType === 3 && sel.anchorNode.parentElement?.classList.contains('a4-page-card')) {
                const tn = sel.anchorNode, off = sel.anchorOffset, pg = tn.parentElement;
                const p = document.createElement('p');
                pg.insertBefore(p, tn);
                p.appendChild(tn);
                const r = document.createRange();
                r.setStart(tn, Math.min(off, tn.nodeValue.length));
                r.collapse(true);
                sel.removeAllRanges();
                sel.addRange(r);
            }
            currentDoc.htmlBody = paperSheet.innerHTML;
            saveDocumentToStorage(true, false);
        });

                paperSheet.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey || e.altKey) return;
            const isDel = e.key === 'Backspace' || e.key === 'Delete';
            const act = isDel ? 'del' : 'type';
            if ((historyState.lastAction && historyState.lastAction !== act) || e.key === ' ' || e.key === 'Enter') {
                pushUndoSnapshot(false);
            }
            historyState.lastAction = act;
        });

    }

    window.__aegisDocEditor = {
        getPaper: () => paperSheet,
        getDoc: () => currentDoc,
        save: saveDocumentToStorage,
        snapshot: createVersionSnapshot,
        undo: performUndo,
        redo: performRedo,
        pushHistory: () => pushUndoSnapshot(true),
        insertCodeTable: insertCodeAsListingTable,
        mergeFile: handleSmartFileMerge
    };

    if (qaUndoBtn) qaUndoBtn.onclick = performUndo;
    if (qaRedoBtn) qaRedoBtn.onclick = performRedo;

    document.addEventListener('keydown', (e) => {
        if (!(e.ctrlKey || e.metaKey)) return;
        const inPaper = Boolean(document.activeElement?.closest?.('#a4PaperSheet'));
        if (!e.shiftKey && e.code === 'KeyZ') { e.preventDefault(); performUndo(); }
        else if (e.code === 'KeyY' || (e.shiftKey && e.code === 'KeyZ')) { e.preventDefault(); performRedo(); }
        else if (e.code === 'KeyS') { e.preventDefault(); saveDocumentToStorage(true, true); }
        else if (e.code === 'KeyF') { e.preventDefault(); window.AEGIS_RIBBON_CMD?.exec?.('openFind'); }
        else if (e.code === 'KeyH') { e.preventDefault(); window.AEGIS_RIBBON_CMD?.exec?.('openReplace'); }
        else if (inPaper && e.code === 'KeyA') {
            e.preventDefault();
            const r = document.createRange();
            r.selectNodeContents(paperSheet);
            const s = window.getSelection();
            s.removeAllRanges();
            s.addRange(r);
        }
        else if (inPaper && e.code === 'KeyB') { e.preventDefault(); window.AEGIS_RIBBON_CMD?.exec?.('bold'); }
        else if (inPaper && e.code === 'KeyI') { e.preventDefault(); window.AEGIS_RIBBON_CMD?.exec?.('italic'); }
        else if (inPaper && e.code === 'KeyU') { e.preventDefault(); window.AEGIS_RIBBON_CMD?.exec?.('underline'); }
        else if (inPaper && e.code === 'Enter') { e.preventDefault(); window.AEGIS_RIBBON_CMD?.exec?.('insertPageBreak'); }
    });

    if (titleInput) {
        const commitTitle = () => {
            currentDoc.title = titleInput.value.trim() || 'Новый документ';
            document.title = `A.E.G.I.S. — ${currentDoc.title}`;
            saveDocumentToStorage(true, true);
        };
        titleInput.addEventListener('input', commitTitle);
        titleInput.addEventListener('blur', () => { if (!titleInput.value.trim()) titleInput.value = 'Новый документ'; commitTitle(); });
    }

    document.getElementById('importDocxBtn')?.addEventListener('click', () => document.getElementById('hiddenDocImportInput')?.click());
    document.getElementById('hiddenDocImportInput')?.addEventListener('change', (e) => {
        Array.from(e.target.files || []).forEach(f => handleSmartFileMerge(f));
        e.target.value = '';
    });
    document.getElementById('hiddenImageInsertInput')?.addEventListener('change', (e) => {
        const file = e.target.files?.item(0);
        if (!file) return;
        const r = new FileReader();
        r.onload = () => {
            pushUndoSnapshot(true);
            const pg = paperSheet.querySelector('.a4-page-card:last-child') || paperSheet;
            pg.insertAdjacentHTML('beforeend', `<div class="aegis-shape-box" contenteditable="false" style="margin:10px 0; text-align:center;"><img src="${r.result}" style="max-width:100%; border-radius:4px;"></div><p><br></p>`);
            currentDoc.htmlBody = paperSheet.innerHTML;
            saveDocumentToStorage(true, true);
        };
        r.readAsDataURL(file);
        e.target.value = '';
    });

    document.getElementById('exportDocxBtn')?.addEventListener('click', async () => {
        if (!paperSheet || !window.mammoth?.exportToDocx) return;
        const btn = document.getElementById('exportDocxBtn');
        const oldText = btn?.textContent;
        if (btn) btn.textContent = 'Сборка .docx...';
        try {
            const blob = await window.mammoth.exportToDocx(paperSheet);
            const a = Object.assign(document.createElement('a'), {
                href: URL.createObjectURL(blob),
                download: (currentDoc.title || 'Документ').replace(/[\\/:*?"<>|]/g, '_') + '.docx'
            });
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 5000);
        } finally {
            if (btn && oldText) btn.textContent = oldText;
        }
    });

    document.getElementById('versionsBtn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        const p = document.getElementById('versionsPopover');
        p.style.display = p.style.display === 'none' ? 'flex' : 'none';
    });
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.popover-anchor')) document.getElementById('versionsPopover').style.display = 'none';
    });
    document.getElementById('createSnapshotBtn')?.addEventListener('click', () => createVersionSnapshot('Ручной снапшот'));
    document.querySelectorAll('.ai-chip-btn').forEach(c => { c.onclick = () => handleAiCommand(c.dataset.prompt); });
    const aiInputBoxEl = document.querySelector('.doc-ai-input-box');
    const aiExpandBtn = document.getElementById('docAiExpandBtn');
    if (aiExpandBtn && aiInputBoxEl) {
        aiExpandBtn.onclick = () => {
            const expanded = aiInputBoxEl.classList.toggle('is-expanded');
            aiExpandBtn.textContent = expanded ? '⤡' : '⤢';
            aiInput?.focus();
        };
    }

    document.getElementById('docAiSendBtn')?.addEventListener('click', () => {
        const v = aiInput.value.trim();
        if (!v && aiAttachedFiles.length === 0) return;
        aiInput.value = '';
        if (aiInputBoxEl?.classList.contains('is-expanded')) {
            aiInputBoxEl.classList.remove('is-expanded');
            if (aiExpandBtn) aiExpandBtn.textContent = '⤢';
        }
        handleAiCommand(v);
    });
    const syncAiTextareaHeight = () => {
        if (!aiInput || aiInputBoxEl?.classList.contains('is-expanded')) return;
        aiInput.style.height = 'auto';
        const nextH = Math.min(84, aiInput.scrollHeight);
        aiInput.style.height = `${nextH}px`;
        aiInput.classList.toggle('has-scroll', aiInput.scrollHeight > 84);
    };
    aiInput?.addEventListener('input', syncAiTextareaHeight);
    aiInput?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            document.getElementById('docAiSendBtn').click();
            setTimeout(syncAiTextareaHeight, 0);
        }
    });

    renderVersionsList();
    updateDocumentStatistics();
    renderMultiLevelOutline();
    appendAiBubble(`Документ «${currentDoc.title}» готов.`, 'agent');
});
document.addEventListener('click', (e) => {
    const aiPane = document.getElementById('docAiPane');
    const toggleBtn = document.getElementById('toggleAiPaneBtn');
    if (!aiPane || !toggleBtn) return;

    if (e.target.closest('#toggleAiPaneBtn')) {
        e.stopPropagation();
        const min = aiPane.classList.toggle('is-minimized');
        toggleBtn.textContent = min ? '‹' : '›';
        setTimeout(() => window.syncAegisRulers?.(), 240);
        return;
    }
    if (aiPane.classList.contains('is-minimized') && e.target.closest('#docAiPane')) {
        aiPane.classList.remove('is-minimized');
        toggleBtn.textContent = '›';
        setTimeout(() => window.syncAegisRulers?.(), 240);
    }
});
(function initLiveWordStatsAndSpellLang() {
    let lastWordLabel = '';
    const syncWordCount = () => {
        const wEl = document.getElementById('wbsWordInfo');
        const root = document.getElementById('a4PaperSheet');
        if (!wEl || !root) return;
        const clean = (root.innerText || root.textContent || '').replace(/[\u200B-\u200D\uFEFF]/g, ' ').trim();
        const words = clean
            ? clean.split(/\s+/).filter(tok => /[a-zA-Zа-яА-ЯёЁ0-9]/.test(tok)).length
            : 0;
        const nextLabel = 'Слов: ' + words;
        if (nextLabel !== lastWordLabel) {
            lastWordLabel = nextLabel;
            wEl.textContent = nextLabel;
        }
    };
    window.syncLiveWordCounter = syncWordCount;

    const applyLayoutBadge = (isRu) => {
        const badge = document.getElementById('wbsSpellBadge');
        const nextText = isRu ? 'Русский' : 'English (США)';
        if (badge && badge.textContent !== nextText) badge.textContent = nextText;
        const blk = window.AEGIS_RIBBON_CMD?.getActiveBlock?.();
        if (blk) blk.setAttribute('lang', isRu ? 'ru' : 'en');
    };

    const detectSystemLayout = async () => {
        try {
            if (window.AegisDesktop?.getKeyboardLayout) {
                const iso = await window.AegisDesktop.getKeyboardLayout();
                if (iso === 'ru') { applyLayoutBadge(true); return; }
                if (iso === 'en') { applyLayoutBadge(false); return; }
            }
            if (navigator.keyboard?.getLayoutMap) {
                const map = await navigator.keyboard.getLayoutMap();
                const qKey = (map.get('KeyQ') || '').toLowerCase();
                if (qKey === 'й') { applyLayoutBadge(true); return; }
                if (qKey === 'q') { applyLayoutBadge(false); return; }
            }
        } catch (err) {}
    };

    navigator.keyboard?.addEventListener?.('layoutchange', detectSystemLayout);
    document.addEventListener('input', (e) => { if (e.target.closest?.('#a4PaperSheet')) syncWordCount(); }, true);
    document.addEventListener('keydown', (e) => {
        if (!e.target.closest?.('#a4PaperSheet')) return;
        if (e.key && e.key.length === 1) {
            if (/[а-яёА-ЯЁ]/.test(e.key)) applyLayoutBadge(true);
            else if (/[a-zA-Z]/.test(e.key)) applyLayoutBadge(false);
        }
    }, true);
    document.addEventListener('keyup', (e) => {
        if (e.key === 'Shift' || e.key === 'Alt' || e.key === 'Control' || e.key === 'Meta' || e.code === 'Space') {
            setTimeout(detectSystemLayout, 60);
            setTimeout(detectSystemLayout, 260);
        }
    }, true);

    window.addEventListener('focus', detectSystemLayout);

    detectSystemLayout();
    setTimeout(syncWordCount, 50);
    setTimeout(syncWordCount, 300);
})();
