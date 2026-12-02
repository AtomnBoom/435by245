// ==========================================================================
// VOICE_ENGINE.JS — БЛОК №1: ИНИЦИАЛИЗАЦИЯ, ШАР АГЕНТА И 5 РАДИОВОЛН МИКРОФОНА
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
    const STORAGE_KEY = 'aegis_sessions_v1';
    const urlParams = new URLSearchParams(window.location.search);
    const existingChatId = urlParams.get('chat_id');

    function loadExistingChatContext(chatId) {
        if (!chatId) return null;
        try {
            const list = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
            return list.find(s => String(s.id) === String(chatId)) || null;
        } catch (e) { return null; }
    }

    const parentChatSession = loadExistingChatContext(existingChatId);

    // Сборка сцены: 5 радиоволн пользователя вокруг непрерывного шара агента
    function ensureModernVoiceLayout() {
        const screen = document.querySelector('.voice-screen-container');
        if (!screen) return;
        screen.id = 'voiceScreen';

        const oldStage = document.getElementById('aegisOrbStage');
        if (oldStage) oldStage.remove();

        const stage = document.createElement('div');
        stage.className = 'aegis-orb-stage';
        stage.id = 'aegisOrbStage';
        stage.innerHTML = `
            <div class="user-voice-wave" data-wave="0"></div>
            <div class="user-voice-wave" data-wave="1"></div>
            <div class="user-voice-wave" data-wave="2"></div>
            <div class="user-voice-wave" data-wave="3"></div>
            <div class="user-voice-wave" data-wave="4"></div>
            <div class="aegis-orb-core" id="aegisOrbCore">
                <div class="aegis-orb-bars" id="aegisOrbBars">
                    <span></span><span></span><span></span><span></span><span></span>
                </div>
            </div>
        `;
        const stream = document.getElementById('dialogStream');
        if (stream) screen.insertBefore(stage, stream);

        const wrapper = document.getElementById('interfaceWrapper');
        if (wrapper && !document.getElementById('voiceManualPanel')) {
            const oldPanel = wrapper.querySelector('.voice-manual-input-panel');
            if (oldPanel) oldPanel.remove();

            const panel = document.createElement('div');
            panel.className = 'voice-manual-input-panel';
            panel.id = 'voiceManualPanel';
            panel.innerHTML = `
                <div class="voice-file-previews" id="voiceFilePreviews"></div>
                <div class="voice-input-main-row">
                    <button class="voice-attach-btn" id="voiceAttachBtn" title="Прикрепить файлы или архив">📎</button>
                    <input type="file" id="voiceHiddenFileInput" multiple style="display: none;">
                    <textarea id="voicePromptInput" rows="1" placeholder="Напишите сообщение или прикрепите файл..."></textarea>
                    <button class="voice-send-btn" id="voiceSendTextBtn" title="Отправить (Enter)">➔</button>
                </div>
                <div class="voice-modes-row">
                    <button class="voice-mode-pill active" data-mode="aegis"><span class="mode-dot"></span>A.E.G.I.S.</button>
                    <button class="voice-mode-pill" data-mode="research">Исследование</button>
                    <button class="voice-mode-pill" data-mode="reasoning">Рассуждение</button>
                </div>
            `;
            wrapper.appendChild(panel);
        }
    }

    ensureModernVoiceLayout();

    const toggleMicBtn = document.getElementById('toggleMicBtn');
    const hangUpBtn = document.getElementById('hangUpBtn');
    const switchToManualBtn = document.getElementById('switchToManualBtn');
    const dialogStream = document.getElementById('dialogStream');
    const voiceStatus = document.getElementById('voiceStatus');
    const voiceLiveDot = document.getElementById('voiceLiveDot');
    const voiceCallTimer = document.getElementById('voiceCallTimer');

    const voiceScreen = document.getElementById('voiceScreen');
    const orbStage = document.getElementById('aegisOrbStage');
    const userWaveRings = document.querySelectorAll('.user-voice-wave');

    const interfaceWrapper = document.getElementById('interfaceWrapper');
    const voicePromptInput = document.getElementById('voicePromptInput');
    const voiceSendTextBtn = document.getElementById('voiceSendTextBtn');
    const voiceAttachBtn = document.getElementById('voiceAttachBtn');
    const voiceHiddenFileInput = document.getElementById('voiceHiddenFileInput');
    const voiceFilePreviews = document.getElementById('voiceFilePreviews');
    const modePills = document.querySelectorAll('.voice-mode-pill');

    if (dialogStream) dialogStream.innerHTML = '';

    let isRecording = false;
    let recognitionInstance = null;
    let activeAudioStream = null;
    let audioContext = null;
    let analyserNode = null;
    let visualizerFrameId = null;

    let conversationHistory = [];
    let attachedFiles = [];
    let callSeconds = 0;

    function formatDuration(sec) {
        const m = String(Math.floor(sec / 60)).padStart(2, '0');
        const s = String(sec % 60).padStart(2, '0');
        return `${m}:${s}`;
    }

    const callTimerInterval = setInterval(() => {
        callSeconds++;
        if (voiceCallTimer) voiceCallTimer.textContent = formatDuration(callSeconds);
    }, 1000);

    // Управление состоянием шара агента (не трогает радиоволны микрофона)
    function setAgentState(state, statusText) {
        if (voiceStatus && statusText) voiceStatus.textContent = statusText;
        if (orbStage) {
            orbStage.classList.remove('state-listening', 'state-speaking', 'state-thinking');
            orbStage.classList.add(`state-${state}`);
        }
        if (voiceLiveDot) {
            voiceLiveDot.classList.remove('is-muted', 'is-thinking');
            if (!isRecording) voiceLiveDot.classList.add('is-muted');
            if (state === 'thinking') voiceLiveDot.classList.add('is-thinking');
        }
    }

    function resetUserVoiceWaves() {
        userWaveRings.forEach((ring, idx) => {
            const baseScale = 1.06 + idx * 0.05;
            ring.style.transform = `scale(${baseScale.toFixed(2)})`;
            ring.style.opacity = isRecording ? '0.26' : '0.14';
        });
    }

    // Визуализация голоса пользователя на 5 внешних радиоволнах
    function startUserVoiceWaves(stream) {
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            audioContext = new AudioCtx();
            const source = audioContext.createMediaStreamSource(stream);
            analyserNode = audioContext.createAnalyser();
            analyserNode.fftSize = 128;
            analyserNode.smoothingTimeConstant = 0.72;
            source.connect(analyserNode);

            const dataArray = new Uint8Array(analyserNode.frequencyBinCount);
            const bandIndices = new Array(2, 4, 7, 11, 16);

            function renderWaveFrame() {
                if (!isRecording || !analyserNode) return;
                analyserNode.getByteFrequencyData(dataArray);

                let totalEnergy = 0;
                for (let i = 1; i < 24; i++) totalEnergy += dataArray[i];
                const voiceLevel = Math.min(1, (totalEnergy / 23) / 140);

                userWaveRings.forEach((ring, idx) => {
                    const bandVal = (dataArray[bandIndices[idx]] || 0) / 255;
                    const energy = Math.max(voiceLevel * 0.85, bandVal);
                    const baseScale = 1.08 + idx * 0.14;
                    const dynamicScale = baseScale + energy * (0.22 + idx * 0.11);
                    const opacity = Math.min(0.85, 0.18 + energy * (0.68 - idx * 0.08));

                    ring.style.transform = `scale(${dynamicScale.toFixed(3)})`;
                    ring.style.opacity = opacity.toFixed(2);
                });

                visualizerFrameId = requestAnimationFrame(renderWaveFrame);
            }
            renderWaveFrame();
        } catch (e) {}
    }

    function stopUserVoiceWaves() {
        if (visualizerFrameId) cancelAnimationFrame(visualizerFrameId);
        visualizerFrameId = null;
        if (audioContext) {
            try { audioContext.close(); } catch (e) {}
            audioContext = null;
        }
        analyserNode = null;
        resetUserVoiceWaves();
    }

    resetUserVoiceWaves();

// ==========================================================================
// VOICE_ENGINE.JS — БЛОК №2: РАСПОЗНАВАНИЕ РЕЧИ, ДИАЛОГ И ОТВЕТЫ МОДЕЛИ
// ==========================================================================

    function appendVoiceBubble(text, role, filesList = []) {
        if (!dialogStream) return;
        const bubble = document.createElement('div');
        bubble.className = `voice-bubble ${role}-speech`;

        const textDiv = document.createElement('div');
        textDiv.textContent = text;
        bubble.appendChild(textDiv);

        if (filesList.length > 0) {
            const filesWrap = document.createElement('div');
            filesWrap.className = 'voice-bubble-files';
            filesList.forEach(f => {
                const tag = document.createElement('span');
                tag.className = 'voice-bubble-file-tag';
                tag.textContent = `📎 ${f.name}`;
                filesWrap.appendChild(tag);
            });
            bubble.appendChild(filesWrap);
        }

        dialogStream.appendChild(bubble);
        dialogStream.scrollTo({ top: dialogStream.scrollHeight, behavior: 'smooth' });

        conversationHistory.push({
            role: role,
            text: text,
            files: filesList.map(f => ({ name: f.name, size: f.size, diskPath: f.nativeDiskPath || null }))
        });
    }

    async function requestAgentVoiceReply(userText, filesPayload = [], priorContext = []) {
        const activeMode = document.querySelector('.voice-mode-pill.active')?.dataset.mode || 'aegis';
        setAgentState('thinking', 'A.E.G.I.S. формирует ответ...');

        try {
            if (window.electronAPI && typeof window.electronAPI.sendAction === 'function') {
                const res = await window.electronAPI.sendAction('to-core-voice', {
                    chatId: existingChatId,
                    text: userText,
                    mode: activeMode,
                    attachments: filesPayload,
                    priorMessages: priorContext
                });
                if (res && res.reply) {
                    setAgentState('speaking', 'A.E.G.I.S. отвечает...');
                    appendVoiceBubble(res.reply, 'agent');
                    setTimeout(() => {
                        setAgentState('listening', isRecording ? 'Агент вас слушает, говорите...' : 'Микрофон отключен');
                    }, 1800);
                    return;
                }
            }
        } catch (e) {}

        setTimeout(() => {
            const filesNote = filesPayload.length > 0 ? ` (получено файлов: ${filesPayload.length})` : '';
            const contextNote = priorContext.length > 0 ? ' С учётом истории чата.' : '';
            const replyText = `Принято${filesNote}.${contextNote} Запрос «${userText || 'Анализ вложений'}» зафиксирован в режиме ${activeMode.toUpperCase()}.`;
            setAgentState('speaking', 'A.E.G.I.S. отвечает...');
            appendVoiceBubble(replyText, 'agent');

            setTimeout(() => {
                setAgentState('listening', isRecording ? 'Агент вас слушает, говорите...' : 'Микрофон отключен');
            }, 1800);
        }, 550);
    }

    function initVoiceSpeechRecognition() {
        const SpeechClass = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechClass) return null;

        const recognition = new SpeechClass();
        recognition.continuous = true;
        recognition.interimResults = false;
        recognition.lang = 'ru-RU';

        recognition.onresult = (event) => {
            if (!isRecording) return;
            let spokenText = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                const resItem = event.results[i];
                if (resItem && resItem.isFinal && resItem && resItem.transcript) {
                    spokenText += resItem.transcript;
                }
            }
            const clean = spokenText.trim();
            if (clean.length > 0) {
                appendVoiceBubble(clean, 'user');
                const priorContext = parentChatSession ? parentChatSession.messages : [];
                requestAgentVoiceReply(clean, [], priorContext);
            }
        };

        recognition.onerror = (e) => {
            if (e.error === 'no-speech' || e.error === 'aborted') return;
        };

        recognition.onend = () => {
            if (isRecording && recognitionInstance === recognition) {
                try { recognition.start(); } catch (e) {}
            }
        };

        return recognition;
    }

    function stopAudioHardware() {
        isRecording = false;
        stopUserVoiceWaves();

        if (orbStage) orbStage.classList.add('mic-off');
        if (recognitionInstance) {
            const temp = recognitionInstance;
            recognitionInstance = null;
            try { temp.abort(); temp.stop(); } catch (e) {}
        }
        if (activeAudioStream) {
            activeAudioStream.getTracks().forEach(track => { track.stop(); track.enabled = false; });
            activeAudioStream = null;
        }
        if (toggleMicBtn) {
            toggleMicBtn.classList.remove('mic-active');
            toggleMicBtn.classList.add('mic-muted');
        }
        // Шар агента продолжает жить и пульсировать, меняется только статус микрофона
        setAgentState('listening', 'Микрофон отключен');
    }

    async function startAudioHardware(isInitialStart = false) {
        setAgentState('thinking', 'Подключение аудиоканала...');
        try {
            activeAudioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
            isRecording = true;

            if (orbStage) orbStage.classList.remove('mic-off');
            if (toggleMicBtn) {
                toggleMicBtn.classList.remove('mic-muted');
                toggleMicBtn.classList.add('mic-active');
            }

            startUserVoiceWaves(activeAudioStream);
            recognitionInstance = initVoiceSpeechRecognition();
            if (recognitionInstance) {
                try { recognitionInstance.start(); } catch (e) {}
            }

            if (isInitialStart) {
                const greeting = existingChatId
                    ? 'Привет! Я подняла контекст нашего чата. Готова продолжить голосом или текстом.'
                    : 'Привет! Я на связи и готова к работе. О чём поговорим сегодня?';
                setAgentState('speaking', 'A.E.G.I.S. на связи');
                appendVoiceBubble(greeting, 'agent');
                setTimeout(() => {
                    setAgentState('listening', isRecording ? 'Агент вас слушает, говорите...' : 'Микрофон отключен');
                }, 1800);
            } else {
                setAgentState('listening', 'Агент вас слушает, говорите...');
            }
        } catch (err) {
            isRecording = false;
            if (orbStage) orbStage.classList.add('mic-off');
            if (toggleMicBtn) {
                toggleMicBtn.classList.remove('mic-active');
                toggleMicBtn.classList.add('mic-muted');
            }
            setAgentState('listening', 'Микрофон заблокирован — доступен текстовый ввод');
        }
    }

// ==========================================================================
// VOICE_ENGINE.JS — БЛОК №3: ИНПУТ, ФАЙЛЫ И СОХРАНЕНИЕ ГОЛОСОВОЙ СЕССИИ
// ==========================================================================

    modePills.forEach(pill => {
        pill.addEventListener('click', () => {
            modePills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
        });
    });

    if (switchToManualBtn && interfaceWrapper) {
        switchToManualBtn.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            const isActive = interfaceWrapper.classList.toggle('manual-input-active');
            switchToManualBtn.classList.toggle('active-toggle', isActive);
            if (voiceScreen) voiceScreen.classList.toggle('input-expanded', isActive);

            if (isActive && voicePromptInput) {
                setTimeout(() => { voicePromptInput.focus(); }, 60);
            }
        };
    }

    if (voicePromptInput) {
        voicePromptInput.addEventListener('input', () => {
            voicePromptInput.style.height = 'auto';
            voicePromptInput.style.height = voicePromptInput.scrollHeight + 'px';
        });

        voicePromptInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendManualVoiceMessage();
            }
        });
    }

    if (voiceSendTextBtn) {
        voiceSendTextBtn.onclick = (e) => {
            e.preventDefault();
            sendManualVoiceMessage();
        };
    }

    function sendManualVoiceMessage() {
        if (!voicePromptInput) return;
        const text = voicePromptInput.value.trim();
        if (text.length === 0 && attachedFiles.length === 0) return;

        const currentFiles = [...attachedFiles];
        appendVoiceBubble(text || 'Прикрепленные файлы', 'user', currentFiles);

        voicePromptInput.value = '';
        voicePromptInput.style.height = 'auto';
        attachedFiles = [];
        if (voiceFilePreviews) voiceFilePreviews.innerHTML = '';

        // Передаем в запрос историю текущего чата + текущую голосовую беседу
        const priorContext = parentChatSession ? parentChatSession.messages : [];
        requestAgentVoiceReply(text, currentFiles, priorContext);
    }

    if (voiceAttachBtn && voiceHiddenFileInput) {
        voiceAttachBtn.onclick = (e) => {
            e.preventDefault();
            voiceHiddenFileInput.click();
        };
        voiceHiddenFileInput.onchange = (e) => {
            handleVoiceFiles(Array.from(e.target.files));
            voiceHiddenFileInput.value = '';
        };
    }

    function handleVoiceFiles(files) {
        const ALLOWED = ['docx','xlsx','pptx','pdf','txt','json','sql','lua','py','c','cpp','png','jpg','jpeg','webp','gif','zip','rar','7z'];
        files.forEach(file => {
            const ext = file.name.includes('.') ? file.name.split('.').pop().toLowerCase() : 'png';
            if (!ALLOWED.includes(ext)) return;
            if (attachedFiles.some(f => f.name === file.name)) return;

            try {
                if (window.electronAPI?.getPathForFile) file.nativeDiskPath = window.electronAPI.getPathForFile(file);
                else if (file.path) file.nativeDiskPath = file.path;
            } catch (err) {}

            attachedFiles.push(file);
            if (voiceFilePreviews) {
                const chip = document.createElement('div');
                chip.className = 'voice-bubble-file-tag';
                chip.style.cssText = 'display:inline-flex; align-items:center; gap:6px; cursor:default;';
                chip.innerHTML = `<span>📄 ${file.name}</span><span style="cursor:pointer; font-weight:bold; color:#FCA5A5;">&times;</span>`;
                chip.querySelector('span:last-child').onclick = () => {
                    attachedFiles = attachedFiles.filter(f => f.name !== file.name);
                    chip.remove();
                };
                voiceFilePreviews.appendChild(chip);
            }
        });
    }

    if (toggleMicBtn) {
        toggleMicBtn.onclick = (e) => {
            e.preventDefault();
            if (!isRecording) startAudioHardware(false);
            else stopAudioHardware();
        };
    }

    // Генерация названия чата по контексту общения, если звонок начат с главной страницы
    function generateSmartChatTitle(history) {
        const userMessages = history.filter(m => m.role === 'user');
        if (userMessages.length === 0) return 'Голосовой диалог A.E.G.I.S.';
        const firstPhrase = userMessages[0].text.trim();
        return firstPhrase.length > 36 ? firstPhrase.slice(0, 36) + '...' : firstPhrase;
    }


    // Завершение звонка: сохраняем диалог в существующий или новый чат с маркерами начала/конца
    if (hangUpBtn) {
        hangUpBtn.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            clearInterval(callTimerInterval);
            stopAudioHardware();

            const durationStr = formatDuration(callSeconds);
            const hasUserActivity = conversationHistory.some(m => m.role === 'user');

            // Если звонок с главной и пользователь не сказал ни слова — не плодим пустой чат
            if (!existingChatId && !hasUserActivity) {
                window.location.href = 'index.html';
                return;
            }

            // Формируем блок сообщений с системными разделителями как в референсе
            const voiceBlockMessages = [
                { role: 'system', text: 'Голосовой чат начался' },
                ...conversationHistory.map(m => ({
                    role: m.role,
                    text: m.text,
                    files: m.files || []
                })),
                { role: 'system', text: `Голосовой чат закончился (${durationStr})` }
            ];

            let targetChatId = existingChatId;
            try {
                const sessions = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
                const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                if (existingChatId) {
                    // Дописываем в конец существующего чата
                    const idx = sessions.findIndex(s => String(s.id) === String(existingChatId));
                    if (idx !== -1) {
                        sessions[idx].messages = [...(sessions[idx].messages || []), ...voiceBlockMessages];
                        sessions[idx].timestamp = nowTime;
                    }
                } else {
                    // Создаем новую сессию (звонок был начат с index.html)
                    targetChatId = Date.now();
                    sessions.unshift({
                        id: targetChatId,
                        title: generateSmartChatTitle(conversationHistory),
                        timestamp: nowTime,
                        dateGroup: 'Today',
                        favorite: false,
                        messages: voiceBlockMessages
                    });
                }
                localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
            } catch (err) {}

            window.location.href = `chat.html?chat_id=${encodeURIComponent(targetChatId)}&voice_sync=true`;
        };
    }

    startAudioHardware(true);
});
