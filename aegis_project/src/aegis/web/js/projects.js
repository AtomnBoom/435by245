// ==========================================================================
// A.E.G.I.S. SYSTEM — PROJECTS.JS: СЕТКА, МОДАЛКА ИМПОРТА И DRAG & DROP
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
    const cardsGrid = document.getElementById('projectsCardsGrid');
    const modal = document.getElementById('projectStartModal');
    const closeModalBtn = document.getElementById('closeProjectModalBtn');
    const modalDropZone = document.getElementById('modalDropZone');
    const modalImportBtn = document.getElementById('modalImportTriggerBtn');
    const modalImportLabel = document.getElementById('modalImportLabel');
    const modalFileInput = document.getElementById('modalHiddenFileInput');
    const modalCreateNewBtn = document.getElementById('modalCreateNewBtn');
    const globalDragOverlay = document.getElementById('globalDragOverlay');

    const PROJECTS_STORAGE_KEY = 'aegis_projects_v1';
    const PENDING_IMPORT_KEY = 'aegis_pending_import_file';

    const PROJECT_TEMPLATES = [
        {
            id: 'document',
            badge: 'DOCX',
            importLabel: 'Импорт DOCX',
            acceptExt: '.docx,.doc,.pdf,.txt,.md',
            title: 'Создать документ',
            description: 'Пишите тексты, отчёты по ГОСТу с нуля или улучшайте существующие файлы',
            hubPage: 'word/hub/doc_hub.html',
            editorPage: 'word/editor/doc_editor.html',
            accentColor: '#3B82F6',
            glowColor: 'rgba(59, 130, 246, 0.18)',
            gradStart: '#60A5FA',
            gradEnd: '#2563EB',
            foldColor: '#93C5FD'
        },
        {
            id: 'presentation',
            badge: 'PPTX',
            importLabel: 'Импорт PPTX',
            acceptExt: '.pptx,.ppt,.pdf',
            title: 'Создать презентацию',
            description: 'От вас только тема и тезисы — структура и слайды будут готовы через пару минут',
            hubPage: 'pptx_hub.html',
            editorPage: 'pptx_editor.html',
            accentColor: '#F97316',
            glowColor: 'rgba(249, 115, 22, 0.18)',
            gradStart: '#FB923C',
            gradEnd: '#EA580C',
            foldColor: '#FDBA74'
        },
        {
            id: 'spreadsheet',
            badge: 'XLSX',
            importLabel: 'Импорт XLSX',
            acceptExt: '.xlsx,.xls,.csv',
            title: 'Создать таблицу',
            description: 'Умные сметы, финансовые расчёты, аналитика и автоматические формулы',
            hubPage: 'xlsx_hub.html',
            editorPage: 'xlsx_editor.html',
            accentColor: '#22C55E',
            glowColor: 'rgba(34, 197, 94, 0.18)',
            gradStart: '#4ADE80',
            gradEnd: '#16A34A',
            foldColor: '#86EFAC'
        }
    ];

    let activeModalTemplate = null;

    function getSavedProjectsByType(typeId) {
        try {
            const all = JSON.parse(localStorage.getItem(PROJECTS_STORAGE_KEY) || '[]');
            return all.filter(p => p.type === typeId);
        } catch (e) { return []; }
    }

    function detectTemplateByFileName(fileName) {
        const ext = fileName.includes('.') ? fileName.split('.').pop().toLowerCase() : '';
        if (['pptx', 'ppt'].includes(ext)) return PROJECT_TEMPLATES[1];
        if (['xlsx', 'xls', 'csv'].includes(ext)) return PROJECT_TEMPLATES[2];
        return PROJECT_TEMPLATES[0];
    }

    // Сохранение импортированного файла и переход в редактор для анализа агентом
    function handleImportedFileAndOpenEditor(file, forcedTemplate = null) {
        if (!file || !file.name) return;
        const tpl = forcedTemplate || detectTemplateByFileName(file.name);
        let nativeDiskPath = null;
        try {
            if (window.electronAPI?.getPathForFile) nativeDiskPath = window.electronAPI.getPathForFile(file);
            else if (file.path) nativeDiskPath = file.path;
        } catch (e) {}

        const finishAndRedirect = (htmlStr, textStr) => {
            const importPayload = {
                name: file.name,
                size: file.size,
                type: tpl.id,
                nativeDiskPath: nativeDiskPath,
                htmlContent: htmlStr || '',
                textContent: textStr || '',
                importedAt: Date.now()
            };
            try {
                sessionStorage.setItem(PENDING_IMPORT_KEY, JSON.stringify(importPayload));
            } catch (e) {
                importPayload.htmlContent = '';
                importPayload.textContent = '';
                try { sessionStorage.setItem(PENDING_IMPORT_KEY, JSON.stringify(importPayload)); } catch (err) {}
            }
            window.location.href = `${tpl.editorPage}?import=1&type=${encodeURIComponent(tpl.id)}`;
        };

        const ext = file.name.includes('.') ? file.name.split('.').pop().toLowerCase() : '';
        if (ext === 'docx' && window.mammoth) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                window.mammoth.convertToHtml({ arrayBuffer: ev.target.result })
                    .then(res => finishAndRedirect(res.value, ''))
                    .catch(() => finishAndRedirect('', ''));
            };
            reader.onerror = () => finishAndRedirect('', '');
            reader.readAsArrayBuffer(file);
        } else if (['txt', 'md', 'csv', 'json'].includes(ext)) {
            const reader = new FileReader();
            reader.onload = () => finishAndRedirect('', typeof reader.result === 'string' ? reader.result : '');
            reader.onerror = () => finishAndRedirect('', '');
            reader.readAsText(file, 'UTF-8');
        } else {
            finishAndRedirect('', '');
        }
    }

    function openStartModal(tpl) {
        activeModalTemplate = tpl;
        if (!modal) return;
        if (modalImportLabel) modalImportLabel.textContent = tpl.importLabel;
        if (modalFileInput) modalFileInput.accept = tpl.acceptExt;
        modal.style.display = 'flex';
    }

    function closeStartModal() {
        if (modal) modal.style.display = 'none';
        activeModalTemplate = null;
    }

    if (closeModalBtn) closeModalBtn.onclick = closeStartModal;
    if (modal) {
        modal.onclick = (e) => { if (e.target === modal) closeStartModal(); };
    }

    if (modalImportBtn && modalFileInput) {
        modalImportBtn.onclick = () => modalFileInput.click();
        modalFileInput.onchange = (e) => {
            const pickedFile = e.target.files && e.target.files.item(0);
            if (pickedFile) {
                handleImportedFileAndOpenEditor(pickedFile, activeModalTemplate);
            }
            modalFileInput.value = '';
        };
    }

    if (modalCreateNewBtn) {
        modalCreateNewBtn.onclick = () => {
            if (!activeModalTemplate) return;
            window.location.href = `${activeModalTemplate.editorPage}?new=1&type=${encodeURIComponent(activeModalTemplate.id)}`;
        };
    }

    if (modalDropZone) {
        modalDropZone.addEventListener('dragover', (e) => { e.preventDefault(); modalDropZone.classList.add('drag-active'); });
        modalDropZone.addEventListener('dragleave', () => modalDropZone.classList.remove('drag-active'));
        modalDropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            e.stopPropagation();
            modalDropZone.classList.remove('drag-active');
            const droppedFile = e.dataTransfer?.files?.item(0);
            if (droppedFile) {
                handleImportedFileAndOpenEditor(droppedFile, activeModalTemplate);
            }
        });
    }

    // Глобальный Drag & Drop по всей странице Проектов
    let dragDepth = 0;
    window.addEventListener('dragenter', (e) => {
        e.preventDefault();
        dragDepth++;
        if (globalDragOverlay && (!modal || modal.style.display === 'none')) {
            globalDragOverlay.style.display = 'flex';
        }
    });
    window.addEventListener('dragleave', (e) => {
        e.preventDefault();
        dragDepth--;
        if (dragDepth <= 0 && globalDragOverlay) {
            dragDepth = 0;
            globalDragOverlay.style.display = 'none';
        }
    });
    window.addEventListener('dragover', (e) => e.preventDefault());
    window.addEventListener('drop', (e) => {
        e.preventDefault();
        dragDepth = 0;
        if (globalDragOverlay) globalDragOverlay.style.display = 'none';
        const droppedFile = e.dataTransfer?.files?.item(0);
        if (droppedFile) {
            handleImportedFileAndOpenEditor(droppedFile);
        }
    });

    function buildFoldedSheetSvg(tpl) {
        const gradId = `sheetGrad_${tpl.id}`;
        return `
            <div class="project-sheet-graphic">
                <svg class="sheet-base-svg" viewBox="0 0 104 122" fill="none" xmlns="http://w3.org">
                    <defs>
                        <linearGradient id="${gradId}" x1="12" y1="8" x2="92" y2="116" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stop-color="${tpl.gradStart}"/>
                            <stop offset="100%" stop-color="${tpl.gradEnd}"/>
                        </linearGradient>
                    </defs>
                    <path d="M16 4H70L98 32V106C98 112.627 92.6274 118 86 118H16C9.37258 118 4 112.627 4 106V16C4 9.37258 9.37258 4 16 4Z" fill="url(#${gradId})"/>
                    <path d="M70 4V22C70 27.5228 74.4772 32 80 32H98L70 4Z" fill="${tpl.foldColor}" fill-opacity="0.85"/>
                </svg>
                <div class="project-sheet-plus-circle">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                </div>
            </div>
        `;
    }

    function renderProjectCards() {
        if (!cardsGrid) return;
        cardsGrid.innerHTML = '';

        PROJECT_TEMPLATES.forEach(tpl => {
            const existingItems = getSavedProjectsByType(tpl.id);
            const card = document.createElement('div');
            card.className = 'project-type-card';
            card.style.setProperty('--card-accent', tpl.accentColor);
            card.style.setProperty('--card-glow', tpl.glowColor);

            const countPill = existingItems.length > 0
                ? `<span class="project-card-badge" style="left:14px; right:auto; color:#FFFFFF; border-color:${tpl.accentColor};">${existingItems.length} шт.</span>`
                : '';

            card.innerHTML = `
                ${countPill}
                <span class="project-card-badge">${tpl.badge}</span>
                <div class="project-card-artwork">${buildFoldedSheetSvg(tpl)}</div>
                <h3 class="project-card-title">${tpl.title}</h3>
                <p class="project-card-desc">${tpl.description}</p>
            `;

            card.onclick = () => {
        // Если проекты этого вида уже есть — открываем галерею в стиле Gamma.app
        // Если проектов ещё нет — открываем модалку выбора (Импорт / Создать новый)
        if (existingItems.length > 0) {
            window.location.href = tpl.hubPage;
        } else {
            openStartModal(tpl);
        }};
        cardsGrid.appendChild(card);
        });
    }
    renderProjectCards();
});