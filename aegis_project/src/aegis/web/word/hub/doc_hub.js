// ==========================================================================
// DOC_HUB.JS — ЛОГИКА ГАЛЕРЕИ ДОКУМЕНТОВ (СЕТКА / СПИСОК / ФИЛЬТРЫ / DROP)
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
    const PROJECTS_STORAGE_KEY = 'aegis_projects_v1';
    const PENDING_IMPORT_KEY = 'aegis_pending_import_file';

    const container = document.getElementById('hubItemsContainer');
    const searchInput = document.getElementById('hubSearchInput');
    const createNewBtn = document.getElementById('hubCreateNewBtn');
    const importBtn = document.getElementById('hubImportBtn');
    const hiddenFileInput = document.getElementById('hubHiddenFileInput');
    const dragOverlay = document.getElementById('hubDragOverlay');

    let activeFilter = 'all';
    let activeView = 'grid';
    let sortNewestFirst = true;

    function getDocs() {
        try {
            const all = JSON.parse(localStorage.getItem(PROJECTS_STORAGE_KEY) || '[]');
            return all.filter(p => p.type === 'document');
        } catch (e) { return []; }
    }

    function saveAllProjects(updatedDocs) {
        const all = JSON.parse(localStorage.getItem(PROJECTS_STORAGE_KEY) || '[]');
        const others = all.filter(p => p.type !== 'document');
        try {
            localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify([...updatedDocs, ...others]));
        } catch (e) {
            localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(updatedDocs.slice(0, 1)));
        }
    }

    function importFileToEditor(file) {
        if (!file || !file.name) return;
        let nativeDiskPath = null;
        try {
            if (window.electronAPI?.getPathForFile) nativeDiskPath = window.electronAPI.getPathForFile(file);
            else if (file.path) nativeDiskPath = file.path;
        } catch (e) {}

        const finish = (htmlStr, textStr) => {
            const cleanTitle = file.name.replace(/\.[^/.]+$/, '');
            const bodyHtml = (htmlStr && htmlStr.trim())
                ? htmlStr
                : (textStr && textStr.trim()
                    ? textStr.split(/\r?\n/).map(l => `<p>${escapeHtml(l) || '<br>'}</p>`).join('')
                    : '<p><br></p>');
            const newId = 'doc_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
            const newDoc = {
                id: newId,
                type: 'document',
                title: cleanTitle,
                htmlBody: bodyHtml,
                updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                versions: []
            };
            const existing = getDocs().filter(d => d.title !== cleanTitle);
            existing.unshift(newDoc);
            saveAllProjects(existing);
            localStorage.setItem('aegis_active_doc_id', newId);
            window.location.href = `../editor/doc_editor.html?project_id=${encodeURIComponent(newId)}&fresh=1`;
        };

        const ext = file.name.includes('.') ? file.name.split('.').pop().toLowerCase() : '';
        if (ext === 'docx' && window.mammoth) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                window.mammoth.convertToHtml({ arrayBuffer: ev.target.result })
                    .then(res => finish(res.value, ''))
                    .catch(() => finish('', ''));
            };
            reader.onerror = () => finish('', '');
            reader.readAsArrayBuffer(file);
        } else if (['txt', 'md', 'json'].includes(ext)) {
            const reader = new FileReader();
            reader.onload = () => finish('', typeof reader.result === 'string' ? reader.result : '');
            reader.onerror = () => finish('', '');
            reader.readAsText(file, 'UTF-8');
        } else {
            finish('', '');
        }
    }

    function renderHub() {
        if (!container) return;
        container.className = `hub-items-container view-${activeView}`;
        container.innerHTML = '';

        let docs = getDocs();
        const query = searchInput ? searchInput.value.toLowerCase().trim() : '';

        if (activeFilter === 'favorite') docs = docs.filter(d => d.favorite);
        if (activeFilter === 'recent') docs = docs.slice(0, 6);
        if (query) docs = docs.filter(d => (d.title || '').toLowerCase().includes(query));
        if (!sortNewestFirst) docs = [...docs].reverse();

        if (docs.length === 0) {
            container.innerHTML = `<div style="grid-column: 1/-1; text-align:center; padding: 60px 20px; color:#71717A;">Документов не найдено. Нажмите «+ Создать новый» или перетащите файл сюда.</div>`;
            return;
        }

        docs.forEach((doc, index) => {
            if (!doc.id) {
                doc.id = 'doc_' + Date.now() + '_' + index;
                saveAllProjects(docs);
            }

            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = doc.htmlBody || '';
            const firstHeading = tempDiv.querySelector('h1, h2, h3')?.textContent?.trim()
                || (doc.blocks || []).find(b => b.type === 'heading')?.text
                || doc.title;
            const firstPara = tempDiv.innerText.trim()
                || (doc.blocks || []).find(b => b.type === 'paragraph')?.text
                || 'Пустой документ';

            const card = document.createElement('div');
            card.className = 'hub-doc-card';
            card.innerHTML = `
                <div class="hub-card-preview">
                    <button class="hub-fav-star ${doc.favorite ? 'is-fav' : ''}" title="В избранное">${doc.favorite ? '★' : '☆'}</button>
                    <div class="mini-a4-sheet">
                        <div class="mini-a4-heading">${escapeHtml(firstHeading)}</div>
                        <div class="mini-a4-text">${escapeHtml(firstPara)}</div>
                    </div>
                </div>
                <div class="hub-card-footer">
                    <div class="hub-card-title">${escapeHtml(doc.title || 'Без названия')}</div>
                    <div class="hub-card-meta-row">
                        <span>DOCX · Изменён: ${doc.updatedAt || 'Сегодня'}</span>
                        <button class="hub-del-btn" title="Удалить документ">Удалить</button>
                    </div>
                </div>
            `;

            card.querySelector('.hub-fav-star').onclick = (e) => {
                e.stopPropagation();
                const allDocs = getDocs();
                const target = allDocs.find(item => String(item.id) === String(doc.id));
                if (target) { target.favorite = !target.favorite; saveAllProjects(allDocs); renderHub(); }
            };

            card.querySelector('.hub-del-btn').onclick = (e) => {
                e.stopPropagation();
                const updated = getDocs().filter(item => String(item.id) !== String(doc.id));
                saveAllProjects(updated);
                renderHub();
            };

            card.onclick = () => {
                localStorage.setItem('aegis_active_doc_id', String(doc.id));
                window.location.href = `../editor/doc_editor.html?project_id=${encodeURIComponent(doc.id)}`;
            };

            container.appendChild(card);
        });
    }

    function escapeHtml(str) {
        return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    document.querySelectorAll('.hub-filter-tab').forEach(tab => {
        tab.onclick = () => {
            document.querySelectorAll('.hub-filter-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            activeFilter = tab.dataset.filter;
            renderHub();
        };
    });

    document.querySelectorAll('.hub-view-btn').forEach(btn => {
        btn.onclick = () => {
            document.querySelectorAll('.hub-view-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeView = btn.dataset.view;
            renderHub();
        };
    });

    document.getElementById('hubSortBtn').onclick = () => { sortNewestFirst = !sortNewestFirst; renderHub(); };
    if (searchInput) searchInput.oninput = renderHub;
    if (createNewBtn) createNewBtn.onclick = () => { window.location.href = '../editor/doc_editor.html?new=1&type=document'; };
    if (importBtn && hiddenFileInput) {
        importBtn.onclick = () => hiddenFileInput.click();
        hiddenFileInput.onchange = (e) => {
            const f = e.target.files?.item(0);
            if (f) importFileToEditor(f);
        };
    }

    let dragDepth = 0;
    window.addEventListener('dragenter', (e) => { e.preventDefault(); dragDepth++; if (dragOverlay) dragOverlay.style.display = 'flex'; });
    window.addEventListener('dragleave', (e) => { e.preventDefault(); dragDepth--; if (dragDepth <= 0 && dragOverlay) { dragDepth = 0; dragOverlay.style.display = 'none'; } });
    window.addEventListener('dragover', (e) => e.preventDefault());
    window.addEventListener('drop', (e) => {
        e.preventDefault();
        dragDepth = 0;
        if (dragOverlay) dragOverlay.style.display = 'none';
        const f = e.dataTransfer?.files?.item(0);
        if (f) importFileToEditor(f);
    });

    renderHub();
});
