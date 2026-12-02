// ==========================================================================
// A.E.G.I.S. SYSTEM — INPUT_ENGINE.JS — БЛОК №1: РЕЖИМЫ, КЭШ И ГИБРИДНЫЕ ПУТИ
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
    // Защита от повторной инициализации скрипта и дублирования слушателей
    if (window.__aegisInputEngineInitialized) return;
    window.__aegisInputEngineInitialized = true;

    const promptInput = document.getElementById('promptInput');
    const mutationBtn = document.getElementById('mutationBtn');
    const voiceCallBtn = document.getElementById('voiceCallBtn');
    const modePills = document.querySelectorAll('.mode-pill');
    
    const attachBtn = document.getElementById('attachBtn');
    const hiddenFileInput = document.getElementById('hiddenFileInput');
    const filePreviews = document.getElementById('filePreviews');
    const attachTooltip = document.getElementById('attachTooltip');

    if (!promptInput) return; 

    let uploadedFiles = [];
    let isRecordingText = false;
    let isAutoFilling = false; 
    let recognitionInstance = null;
    let activeAudioStream = null;
    let tooltipTimeout = null; 

    const pageKey = window.location.pathname.split('/').pop() || 'index.html';
    const isElectronEnv = Boolean(window.electronAPI || (navigator.userAgent && navigator.userAgent.includes('Electron')));

    // Извлечение нативного пути на диске для Electron (поддержка webUtils и file.path)
    function resolveNativeDiskPath(file) {
        if (!file) return null;
        try {
            if (window.electronAPI && typeof window.electronAPI.getPathForFile === 'function') {
                return window.electronAPI.getPathForFile(file) || null;
            }
            if (typeof file.path === 'string' && file.path.length > 0) {
                return file.path;
            }
        } catch (e) {}
        return null;
    }

    function adjustInputHeight() {
        promptInput.style.height = 'auto';
        promptInput.style.height = promptInput.scrollHeight + 'px';
    }

    modePills.forEach(pill => {
        pill.addEventListener('click', () => {
            modePills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            
            document.querySelectorAll('.mode-indicator').forEach(i => i.remove());
            const indicator = document.createElement('span');
            indicator.className = 'mode-indicator';
            pill.insertBefore(indicator, pill.firstChild);
            
            saveInputStateToCache(); 
        });
    });

    promptInput.addEventListener('input', () => {
        adjustInputHeight();
        evaluateInputMutation();
    });

    function saveInputStateToCache() {
        try {
            sessionStorage.setItem(`aegis_text_${pageKey}`, promptInput.value);
            const activeMode = document.querySelector('.mode-pill.active')?.dataset.mode || 'aegis';
            sessionStorage.setItem(`aegis_mode_${pageKey}`, activeMode);

            // Кэшируем превью только если вес содержимого укладывается в безопасный лимит sessionStorage (< 3.5 МБ)
            const filesCacheData = uploadedFiles.map(f => {
                const canCacheBase64 = f.cachedContent && f.cachedContent.length < 3500000;
                return {
                    name: f.name,
                    type: f.type,
                    size: f.size,
                    nativeDiskPath: f.nativeDiskPath || null,
                    base64: canCacheBase64 ? f.cachedContent : null
                };
            });
            sessionStorage.setItem(`aegis_files_${pageKey}`, JSON.stringify(filesCacheData));
        } catch (e) {
            // Игнорируем переполнение квоты браузера при работе с крупными файлами
        }
    }

    function restoreInputState() {
        const navEntries = performance.getEntriesByType('navigation');
        const isReload = navEntries.length > 0 && navEntries[0].type === 'reload';

        if (!isReload) {
            sessionStorage.removeItem(`aegis_text_${pageKey}`);
            sessionStorage.removeItem(`aegis_files_${pageKey}`);
            evaluateInputMutation();
            return;
        }

        const cachedText = sessionStorage.getItem(`aegis_text_${pageKey}`);
        if (cachedText) {
            promptInput.value = cachedText;
            adjustInputHeight();
        }
        
        const cachedMode = sessionStorage.getItem(`aegis_mode_${pageKey}`);
        if (cachedMode) {
            modePills.forEach(p => {
                if (p.dataset.mode === cachedMode) {
                    p.classList.add('active');
                    document.querySelectorAll('.mode-indicator').forEach(i => i.remove());
                    const ind = document.createElement('span');
                    ind.className = 'mode-indicator';
                    p.insertBefore(ind, p.firstChild);
                }
            });
        }

        try {
            const cachedFiles = JSON.parse(sessionStorage.getItem(`aegis_files_${pageKey}`) || '[]');
            uploadedFiles = []; 
            if (filePreviews) filePreviews.innerHTML = ''; 
            
            cachedFiles.forEach(fileMeta => { 
                const rawData = fileMeta.base64 || "";
                const blob = new Blob([rawData], { type: fileMeta.type });
                const recoveredFile = new File([blob], fileMeta.name, { type: fileMeta.type });
                
                recoveredFile.cachedContent = fileMeta.base64 || null;
                recoveredFile.nativeDiskPath = fileMeta.nativeDiskPath || null;
                if (fileMeta.size) Object.defineProperty(recoveredFile, 'size', { value: fileMeta.size });
                
                uploadedFiles.push(recoveredFile); 
                renderFileCard(recoveredFile, fileMeta.type.startsWith('image/') && Boolean(fileMeta.base64), fileMeta.base64); 
            });
        } catch (e) {}

        evaluateInputMutation();
    }

    if (voiceCallBtn) {
        voiceCallBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const urlParams = new URLSearchParams(window.location.search);
            const currentChatId = urlParams.get('chat_id') || urlParams.get('id') || document.querySelector('.chat-session-tile.active')?.dataset.id;
            localStorage.removeItem(`aegis_text_${pageKey}`);
            if (currentChatId) {
                window.location.href = `voice.html?chat_id=${encodeURIComponent(currentChatId)}`;
            } else {
                window.location.href = `voice.html`;
            }
        });
    }
// ==========================================================================
// A.E.G.I.S. SYSTEM — INPUT_ENGINE.JS — БЛОК №2: НАДЕЖНЫЙ ДВИЖОК МИКРОФОНА
// ==========================================================================

    function evaluateInputMutation() {
        if (isAutoFilling) return; 

        // Кнопка всегда остается микрофоном для доступа к диктовке поверх текста
        mutationBtn.classList.remove('text-state');
        mutationBtn.classList.add('audio-state');

        if (isRecordingText) {
            mutationBtn.classList.add('recording-active');
            mutationBtn.setAttribute('title', 'Остановить голосовой ввод');
            promptInput.placeholder = "Я вас слушаю, говорите...";
        } else {
            mutationBtn.classList.remove('recording-active');
            mutationBtn.setAttribute('title', 'Голосовой ввод текста');
            promptInput.placeholder = "Спросите A.E.G.I.S.";
        }

        saveInputStateToCache();
    }

    promptInput.addEventListener('keydown', (e) => {
        if (isRecordingText) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                stopVoiceRecognition(true);
                executeFormSubmission();
            } else if (e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
                // Если пользователь начал печатать руками — мягко останавливаем микрофон
                stopVoiceRecognition(true); 
            }
        } else if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            executeFormSubmission();
        }
    });

    function initSpeechRecognition() {
        const SpeechClass = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechClass) return null;
        
        const recognition = new SpeechClass();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'ru-RU';

        recognition.onresult = (event) => {
            if (!isRecordingText) return;
            let finalChunk = '';

            for (let i = event.resultIndex; i < event.results.length; ++i) {
                const transcript = event.results[i]?.[0]?.transcript;
                if (transcript && event.results[i].isFinal) {
                    finalChunk += transcript;
                }
            }
            
            const cleanText = finalChunk.trim();
            if (cleanText.length > 0 && cleanText !== 'undefined') {
                isAutoFilling = true;
                const needsSpace = promptInput.value.length > 0 && !promptInput.value.endsWith(' ') && !promptInput.value.endsWith('\n');
                promptInput.value += (needsSpace ? ' ' : '') + cleanText;
                
                adjustInputHeight();
                // Оставляем кнопку микрофона в активном режиме записи, чтобы можно было продолжать диктовку
                mutationBtn.classList.remove('text-state');
                mutationBtn.classList.add('audio-state', 'recording-active');
                saveInputStateToCache();
                isAutoFilling = false;
            }
        };
        
        recognition.onerror = (event) => {
            if (event.error === 'no-speech' || event.error === 'aborted') return;
            stopVoiceRecognition(true);
        };

        recognition.onend = () => {
            if (isRecordingText && recognitionInstance === recognition) {
                try {
                    recognition.start();
                } catch (e) {
                    stopVoiceRecognition(true);
                }
            }
        };

        return recognition;
    }

    async function startVoiceRecognition() {
        const SpeechClass = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechClass) {
            showFileErrorToast("Голосовой ввод недоступен", "Web Speech API не поддерживается в текущем окне.");
            return;
        }

        if (!activeAudioStream) {
            try { 
                activeAudioStream = await navigator.mediaDevices.getUserMedia({ audio: true }); 
            } catch (err) { 
                showFileErrorToast("Нет доступа к микрофону", "Разрешите использование микрофона в настройках системы."); 
                return; 
            }
        }

        if (recognitionInstance) {
            try { recognitionInstance.abort(); } catch (e) {}
            recognitionInstance = null;
        }

        recognitionInstance = initSpeechRecognition();
        isRecordingText = true;
        
        evaluateInputMutation();
        
        try {
            if (recognitionInstance) recognitionInstance.start();
        } catch (e) {
            stopVoiceRecognition(true);
        }
    }

    function stopVoiceRecognition(keepText = true) {
        isRecordingText = false;
        
        if (recognitionInstance) {
            const tempInstance = recognitionInstance;
            recognitionInstance = null;
            try { 
                tempInstance.abort(); 
                tempInstance.stop(); 
            } catch (e) {}
        }

        if (activeAudioStream) {
            activeAudioStream.getTracks().forEach(track => {
                track.stop();
                track.enabled = false;
            });
            activeAudioStream = null;
        }

        if (!keepText) promptInput.value = "";
        evaluateInputMutation();
        adjustInputHeight();
    }

    // Клик по кнопке всегда переключает микрофон (стрелка полностью убрана)
    mutationBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (!isRecordingText) {
            startVoiceRecognition(); 
        } else {
            stopVoiceRecognition(true);
        }
    });

// ==========================================================================
// A.E.G.I.S. SYSTEM — INPUT_ENGINE.JS — БЛОК №3: СКРЕПКА, ВАЛИДАЦИЯ И БУФЕР
// ==========================================================================

    const ALLOWED_EXTENSIONS = [
        'docx','xlsx','pptx','pdf','txt','json','sql','lua','py','c','cpp',
        'png','jpg','jpeg','webp','gif','zip','rar','7z'
    ];
    const ARCHIVE_EXTENSIONS = ['zip', 'rar', '7z'];
    const MAX_REGULAR_SIZE_MB = 100;
    const MAX_ARCHIVE_SIZE_GB = 10;
    const MAX_ARCHIVE_SIZE_MB = MAX_ARCHIVE_SIZE_GB * 1024;
    const pendingFileNames = new Set();

    function hideAttachTooltipImmediately() {
        clearTimeout(tooltipTimeout);
        if (attachTooltip) {
            attachTooltip.classList.remove('active');
        }
    }

    function showFileErrorToast(title, subtitle) {
        let toast = document.getElementById('aegisFileToast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'aegisFileToast';
            toast.style.cssText = `
                position: fixed; bottom: 110px; left: 50%; transform: translateX(-50%) translateY(15px);
                background: #18181B; border: 1px solid #EF4444; border-radius: 12px;
                padding: 12px 18px; color: #F4F4F5; z-index: 999999;
                box-shadow: 0 12px 32px rgba(0,0,0,0.75); display: flex; align-items: center; gap: 12px;
                opacity: 0; pointer-events: none; transition: all 0.25s ease; max-width: 480px;
            `;
            document.body.appendChild(toast);
        }

        toast.innerHTML = `
            <div style="width: 28px; height: 28px; border-radius: 8px; background: rgba(239, 68, 68, 0.15); color: #EF4444; display: flex; align-items: center; justify-content: center; font-weight: bold; flex-shrink: 0;">!</div>
            <div style="display: flex; flex-direction: column; gap: 2px;">
                <div style="font-size: 13px; font-weight: 600; color: #FCA5A5;">${escapeHtmlSafe(title)}</div>
                <div style="font-size: 11px; color: #A1A1AA; line-height: 1.4;">${escapeHtmlSafe(subtitle)}</div>
            </div>
        `;

        requestAnimationFrame(() => {
            toast.style.opacity = '1';
            toast.style.transform = 'translateX(-50%) translateY(0)';
        });

        clearTimeout(window.__aegisToastTimer);
        window.__aegisToastTimer = setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(-50%) translateY(15px)';
        }, 4500);
    }

    function escapeHtmlSafe(str) {
        return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    if (attachBtn) {
        attachBtn.addEventListener('mouseenter', () => {
            clearTimeout(tooltipTimeout);
            if (attachTooltip) { 
                tooltipTimeout = setTimeout(() => { attachTooltip.classList.add('active'); }, 900); 
            }
        });
        attachBtn.addEventListener('mouseleave', hideAttachTooltipImmediately);
        
        attachBtn.onclick = (e) => {
            e.preventDefault();
            hideAttachTooltipImmediately();
            if (hiddenFileInput) hiddenFileInput.click(); 
        };
    }

    window.addEventListener('blur', hideAttachTooltipImmediately);

    if (hiddenFileInput) {
        hiddenFileInput.onchange = (e) => { 
            hideAttachTooltipImmediately();
            processSelectedFiles(Array.from(e.target.files)); 
        };
    }

    function processSelectedFiles(files) {
        files.forEach(file => {
            let ext = file.name.includes('.') ? file.name.split('.').pop().toLowerCase() : 'png';
            const sizeMB = file.size / (1024 * 1024);
            const isArchive = ARCHIVE_EXTENSIONS.includes(ext);

            if (!ALLOWED_EXTENSIONS.includes(ext)) {
                showFileErrorToast(
                    `Формат .${ext.toUpperCase()} не поддерживается`,
                    `Файл «${file.name}» отклонен. Доступны: документы, код, PDF, изображения и ZIP-архивы.`
                );
                return;
            }

            if (isArchive && sizeMB > MAX_ARCHIVE_SIZE_MB) {
                showFileErrorToast(
                    `Архив слишком большой (${(sizeMB / 1024).toFixed(2)} ГБ)`,
                    `Максимальный размер ZIP-архива — ${MAX_ARCHIVE_SIZE_GB} ГБ.`
                );
                return;
            }
            if (!isArchive && sizeMB > MAX_REGULAR_SIZE_MB) {
                showFileErrorToast(
                    `Превышен размер файла (${sizeMB.toFixed(1)} МБ)`,
                    `Файл «${file.name}» превышает лимит. Максимальный размер 1 файла — ${MAX_REGULAR_SIZE_MB} МБ.`
                );
                return;
            }
            
            if (uploadedFiles.some(f => f.name === file.name) || pendingFileNames.has(file.name)) {
                return;
            }

            // Привязываем нативный путь на диске (для Electron-приложения)
            file.nativeDiskPath = resolveNativeDiskPath(file);

            // Тяжелые архивы (до 10 ГБ) не грузим в RAM браузера — держим только нативный указатель File и путь
            if (isArchive) {
                file.cachedContent = null;
                uploadedFiles.push(file);
                renderFileCard(file, false, null);
                evaluateInputMutation();
                return;
            }

            pendingFileNames.add(file.name);
            const reader = new FileReader();
            const isRawText = ['txt', 'json', 'sql', 'lua', 'py', 'c', 'cpp'].includes(ext);
            
            reader.onload = (e) => {
                pendingFileNames.delete(file.name);
                if (uploadedFiles.some(f => f.name === file.name)) return;

                file.cachedContent = e.target.result; 
                uploadedFiles.push(file);
                renderFileCard(file, file.type.startsWith('image/'), e.target.result);
                evaluateInputMutation();
            };

            reader.onerror = () => {
                pendingFileNames.delete(file.name);
            };

            if (isRawText) reader.readAsText(file); else reader.readAsDataURL(file);
        });
        if (hiddenFileInput) hiddenFileInput.value = '';
    }

    // Вставка скриншотов и файлов из буфера обмена (Ctrl + V) с жесткой защитой от дублирования
    let lastPasteTimestamp = 0;
    document.addEventListener('paste', (e) => {
        const now = Date.now();
        if (now - lastPasteTimestamp < 350) return;

        const clipboard = e.clipboardData || window.clipboardData;
        if (!clipboard) return;

        // 1. Если в буфере скопированы реальные файлы из проводника
        if (clipboard.files && clipboard.files.length > 0) {
            lastPasteTimestamp = now;
            processSelectedFiles(Array.from(clipboard.files));
            e.preventDefault();
            return;
        }

        // 2. Если в буфере растровый скриншот экрана
        const items = clipboard.items;
        if (!items) return;
        for (let i = 0; i < items.length; i++) {
            if (items[i].type.indexOf('image') !== -1) {
                const fileBlob = items[i].getAsFile();
                if (!fileBlob) continue;

                lastPasteTimestamp = now;
                const generatedName = `Скриншот_${now}.png`;
                const imageFile = new File([fileBlob], generatedName, { type: 'image/png' });
                processSelectedFiles([imageFile]); 
                e.preventDefault();
                break;
            }
        }
    });
// ==========================================================================
// A.E.G.I.S. SYSTEM — INPUT_ENGINE.JS — БЛОК №4: КАРТОЧКИ, ПРЕВЬЮ И ЛАЙТБОКС
// ==========================================================================

    function renderFileCard(file, isImage, rawData = null) {
        if (!filePreviews) return;
        const tile = document.createElement('div');
        tile.className = 'file-tile';
        tile.dataset.name = file.name;

        const sizeMB = file.size / (1024 * 1024);
        const sizeLabel = sizeMB >= 1024 ? `${(sizeMB / 1024).toFixed(2)} ГБ` : `${sizeMB.toFixed(2)} МБ`;
        const pathBadge = file.nativeDiskPath ? ' · Локальный диск' : '';
        tile.setAttribute('title', `${file.name} (${sizeLabel}${pathBadge})`);
        
        const fileExt = file.name.split('.').pop().toLowerCase();
        const displayExt = isImage ? 'IMG' : fileExt.toUpperCase();

        if (isImage && (rawData || file.cachedContent)) {
            tile.classList.add('tile-has-image');
            tile.style.backgroundImage = `url('${rawData || file.cachedContent}')`;
        }

        tile.innerHTML = `
            <div class="file-tile-format-badge">${displayExt}</div>
            <span class="file-tile-remove">&times;</span>
            <div class="file-tile-text-info">${escapeHtmlSafe(file.name)}</div>
        `;

        tile.addEventListener('click', (e) => {
            if (!e.target.classList.contains('file-tile-remove')) executeSmartPreview(file, isImage);
        });

        tile.querySelector('.file-tile-remove').addEventListener('click', (e) => {
            e.stopPropagation();
            uploadedFiles = uploadedFiles.filter(f => f.name !== file.name);
            pendingFileNames.delete(file.name);
            tile.remove();
            evaluateInputMutation();
        });
        filePreviews.appendChild(tile);
    }

    function executeSmartPreview(file, isImage) {
        const ext = file.name.split('.').pop().toLowerCase();
        if (ARCHIVE_EXTENSIONS.includes(ext)) {
            const sizeMB = file.size / (1024 * 1024);
            const sizeText = sizeMB >= 1024 ? `${(sizeMB / 1024).toFixed(2)} ГБ` : `${sizeMB.toFixed(1)} МБ`;
            const diskInfo = file.nativeDiskPath 
                ? `Путь на диске: ${file.nativeDiskPath}\nРежим: Прямое потоковое чтение ядром A.E.G.I.S. (без загрузки в RAM).`
                : 'Режим: Веб-предпросмотр (в десктопном приложении Electron архив будет прочитан напрямую с диска).';
            openLightbox(`[A.E.G.I.S. Архивный модуль]\n\nФайл: ${file.name}\nРазмер: ${sizeText}\n${diskInfo}`, 'text');
            return;
        }

        const content = file.cachedContent;
        if (!content) return;

        if (isImage) { openLightbox(content, 'image'); return; }
        if (['txt', 'json', 'sql', 'lua', 'py', 'c', 'cpp'].includes(ext)) { openLightbox(content, 'text'); return; }
        if (ext === 'pdf') { openLightbox(content, 'pdf'); return; }

        if (['docx', 'xlsx', 'pptx'].includes(ext)) {
            const base64Data = content.includes(',') ? content.split(',')[1] : content;
            const rawBinaryString = atob(base64Data);
            const filterRegex = /[\u0400-\u04FFA-Za-z0-9\s.,;:!?()""'\-\+=]{6,120}/g;
            const matches = rawBinaryString.match(filterRegex);
            let finalText = "Текст документа пуст.";
            if (matches) {
                let lines = matches.map(l => l.trim()).filter(l => l.length > 5 && !['xml','schemas','props'].some(k => l.toLowerCase().includes(k)));
                lines = [...new Set(lines)];
                if (lines.length > 0) finalText = lines.join('\n\n');
            }
            openLightbox(`[A.E.G.I.S. Читатель Офиса]\n\nФайл: ${file.name}\n\n${finalText}`, 'text');
        }
    }

    const lightbox = document.getElementById('aegisLightbox');
    const lightboxImg = document.getElementById('lightboxImg');

    function openLightbox(source, type) {
        if (!lightbox) return;
        const oldText = document.getElementById('aegisLightboxTextZone');
        const oldPdf = document.getElementById('aegisLightboxPdfZone');
        if (oldText) oldText.remove();
        if (oldPdf) oldPdf.remove();

        if (type === 'image' && lightboxImg) {
            lightboxImg.src = source;
            lightboxImg.style.display = 'block';
        } else if (type === 'text') {
            if (lightboxImg) lightboxImg.style.display = 'none';
            const textZone = document.createElement('pre');
            textZone.id = 'aegisLightboxTextZone';
            textZone.style.cssText = 'max-width:80%; max-height:80%; overflow-y:auto; background:#121214; color:#F4F4F5; padding:24px; border-radius:12px; border:1px solid #27272A; font-family:monospace; font-size:14px; line-height:1.6; white-space:pre-wrap; word-break:break-all;';
            textZone.textContent = source;
            lightbox.appendChild(textZone);
        } else if (type === 'pdf') {
            if (lightboxImg) lightboxImg.style.display = 'none';
            const iframe = document.createElement('iframe');
            iframe.id = 'aegisLightboxPdfZone';
            iframe.src = source;
            iframe.style.cssText = 'width:80%; height:85%; border:1px solid #27272A; border-radius:12px; background:#FFF;';
            lightbox.appendChild(iframe);
        }
        lightbox.classList.add('active');
    }

    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox || e.target === lightboxImg) {
                lightbox.classList.remove('active');
                setTimeout(() => { 
                    if (lightboxImg) lightboxImg.src = ''; 
                    const txt = document.getElementById('aegisLightboxTextZone');
                    if (txt) txt.remove();
                    const pdf = document.getElementById('aegisLightboxPdfZone');
                    if (pdf) pdf.remove();
                }, 200);
            }
        });
    }
// ==========================================================================
// A.E.G.I.S. SYSTEM — INPUT_ENGINE.JS — БЛОК №5: ОВЕРЛЕЙ DRAG-AND-DROP И ОТПРАВКА
// ==========================================================================

    function initAegisDragDropOverlay() {
        let dragOverlay = document.getElementById('aegisDragOverlay');
        if (!dragOverlay) {
            dragOverlay = document.createElement('div');
            dragOverlay.id = 'aegisDragOverlay';
            dragOverlay.style.cssText = `
                position: fixed; inset: 0; background: rgba(9, 9, 11, 0.86);
                backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
                z-index: 999990; display: none; flex-direction: column;
                align-items: center; justify-content: center; pointer-events: none;
                border: 2px dashed rgba(168, 85, 247, 0.55); margin: 12px; border-radius: 20px;
                transition: opacity 0.18s ease;
            `;
            dragOverlay.innerHTML = `
                <div style="display: flex; align-items: center; justify-content: center; position: relative; width: 96px; height: 76px; margin-bottom: 18px;">
                    <div style="position: absolute; left: 8px; top: 4px; width: 34px; height: 42px; background: #2DD4BF; border-radius: 8px; transform: rotate(-14deg); display: flex; align-items: center; justify-content: center; color: #09090B; font-weight: 800; font-size: 13px; box-shadow: 0 6px 16px rgba(0,0,0,0.4);">X</div>
                    <div style="position: absolute; right: 8px; top: 4px; width: 34px; height: 42px; background: #60A5FA; border-radius: 8px; transform: rotate(14deg); display: flex; flex-direction: column; gap: 4px; align-items: center; justify-content: center; box-shadow: 0 6px 16px rgba(0,0,0,0.4);">
                        <span style="width: 16px; height: 2px; background: #EFF6FF; border-radius: 2px;"></span>
                        <span style="width: 16px; height: 2px; background: #EFF6FF; border-radius: 2px;"></span>
                        <span style="width: 12px; height: 2px; background: #EFF6FF; border-radius: 2px;"></span>
                    </div>
                    <div style="position: relative; z-index: 2; width: 38px; height: 44px; background: #7C3AED; border-radius: 9px; margin-top: 16px; display: flex; align-items: center; justify-content: center; box-shadow: 0 8px 20px rgba(124, 58, 237, 0.5);">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="3"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
                    </div>
                </div>
                <div style="font-size: 18px; font-weight: 600; color: #F4F4F5; margin-bottom: 6px;">Перетащите файлы или изображения сюда</div>
                <div style="font-size: 12px; color: #A1A1AA;">Без ограничений по количеству · До ${MAX_REGULAR_SIZE_MB} МБ на файл · ZIP-архивы до ${MAX_ARCHIVE_SIZE_GB} ГБ</div>
            `;
            document.body.appendChild(dragOverlay);
        }

        let dragDepth = 0;
        let lastDropTimestamp = 0;

        window.addEventListener('dragenter', (e) => {
            e.preventDefault();
            if (e.dataTransfer && Array.from(e.dataTransfer.types).includes('Files')) {
                dragDepth++;
                dragOverlay.style.display = 'flex';
            }
        }, false);

        window.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.stopPropagation();
        }, false);

        window.addEventListener('dragleave', (e) => {
            e.preventDefault();
            dragDepth = Math.max(0, dragDepth - 1);
            if (dragDepth === 0) {
                dragOverlay.style.display = 'none';
            }
        }, false);

        window.addEventListener('drop', (e) => {
            e.preventDefault();
            e.stopPropagation();
            dragDepth = 0;
            dragOverlay.style.display = 'none';

            const now = Date.now();
            if (now - lastDropTimestamp < 350) return;
            if (e.dataTransfer && e.dataTransfer.files.length > 0) {
                lastDropTimestamp = now;
                processSelectedFiles(Array.from(e.dataTransfer.files));
            }
        }, false);
    }

    initAegisDragDropOverlay();

    function buildModelAttachmentPayload() {
        return uploadedFiles.map(file => {
            const ext = file.name.includes('.') ? file.name.split('.').pop().toLowerCase() : 'png';
            const isArchive = ARCHIVE_EXTENSIONS.includes(ext);
            return {
                name: file.name,
                ext: ext,
                size: file.size,
                isArchive: isArchive,
                diskPath: file.nativeDiskPath || null,
                inlineContent: (!isArchive && file.cachedContent) ? file.cachedContent : null
            };
        });
    }

    function executeFormSubmission() {
        const text = promptInput.value.trim();
        const mode = document.querySelector('.mode-pill.active')?.dataset.mode || 'aegis';
        if (text.length === 0 && uploadedFiles.length === 0) return;

        const attachmentsPayload = buildModelAttachmentPayload();
        window.__aegisPendingPayload = { text, mode, attachments: attachmentsPayload, isElectron: isElectronEnv };

        try {
            sessionStorage.setItem('aegis_outgoing_attachments', JSON.stringify(attachmentsPayload));
        } catch (e) {}

        sessionStorage.removeItem(`aegis_text_${pageKey}`);
        sessionStorage.removeItem(`aegis_files_${pageKey}`);

        // Если мы уже на странице чатов — не перезагружаем страницу, а отдаём сообщение в chat.js
        if (pageKey === 'chat.html') {
            window.dispatchEvent(new CustomEvent('aegis:send-message', {
                detail: { text, mode, attachments: attachmentsPayload }
            }));
            promptInput.value = '';
            uploadedFiles = [];
            if (filePreviews) filePreviews.innerHTML = '';
            adjustInputHeight();
            evaluateInputMutation();
            return;
        }

        // Если мы на главной (index.html) — переходим в chat.html и создаём новый чат
        window.location.href = `chat.html?prompt=${encodeURIComponent(text)}&mode=${mode}`;
    }

    restoreInputState();
});
