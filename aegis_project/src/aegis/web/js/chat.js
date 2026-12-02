// ==========================================================================
// A.E.G.I.S. SYSTEM — CHAT.JS — БЛОК №1: ДРЕВО СЕССИЙ, БАЗА ЗНАНИЙ И ТОП-БАР
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
    const historyScrollZone = document.getElementById('historyScrollZone');
    const contextMenu = document.getElementById('sessionContextMenu');
    const tabs = document.querySelectorAll('.history-tab');
    const messagesStream = document.getElementById('messagesStream');

    let currentActiveTab = 'all';
    let activeSessionId = null; 
    let targetSessionId = null; 
    let isMultiSelectMode = false; 
    let selectedSessionIds = new Set(); 

    const STORAGE_KEY = 'aegis_sessions_v1';
    const GLOBAL_BASE_KEY = 'aegis_global_knowledge_v1';
    const ACTIVE_SESSION_KEY = 'aegis_active_session_id';
    const REFLECTION_FEEDBACK_KEY = 'aegis_reflection_feedback_v1';

    function saveAgentReflectionFeedback(session, agentNode, rating) {
        const parentUserNode = agentNode.parentId ? session.tree.nodes[agentNode.parentId] : null;
        let logList = [];
        try { logList = JSON.parse(localStorage.getItem(REFLECTION_FEEDBACK_KEY) || '[]'); } catch (e) {}
        logList = logList.filter(item => item.agentNodeId !== agentNode.id);

        if (rating === 'like' || rating === 'dislike') {
            logList.unshift({
                agentNodeId: agentNode.id,
                sessionId: session.id,
                sessionTitle: session.title,
                userPrompt: parentUserNode ? parentUserNode.text : '',
                agentReply: agentNode.text,
                rating: rating,
                timestamp: new Date().toISOString()
            });
        }
        try { localStorage.setItem(REFLECTION_FEEDBACK_KEY, JSON.stringify(logList)); } catch (e) {}
    }

    function saveActiveSessionState(id) {
        activeSessionId = id;
        try {
            if (id !== null && id !== undefined) {
                sessionStorage.setItem(ACTIVE_SESSION_KEY, String(id));
            } else {
                sessionStorage.removeItem(ACTIVE_SESSION_KEY);
            }
        } catch (e) {}
    }

    const defaultMockSessions = [
        { id: 1, title: 'New chat', timestamp: '10:42', dateGroup: 'Today', favorite: false, messages: [] },
        { id: 2, title: 'Работяга', timestamp: 'Вчера, 18:12', dateGroup: '7 Days', favorite: true, messages: [
            { role: 'user', text: 'Запусти тест системы безопасности' },
            { role: 'agent', text: 'Анализ завершен. Критический лог: защита метаданных в памяти устройства зафиксирована.' }
        ]},
        { id: 3, title: 'Интерактивный таймер в Discord', timestamp: '24.08.2026', dateGroup: '2026-08', favorite: false, messages: [
            { role: 'user', text: 'напиши скрипт таймера и проверь лог ошибок' },
            { role: 'agent', text: 'Вот интерактивный таймер для Discord бота. Проверьте системный лог вывода.' }
        ]}
    ];

    function generateNodeId() {
        return 'n_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
    }

    // Конвертация плоских сообщений в древовидный граф (DAG) с сохранением совместимости
    function ensureSessionTree(session) {
        if (!session.tree) {
            session.tree = { rootChildrenIds: [], activeRootIndex: 0, nodes: {} };
            let prevId = null;
            (session.messages || []).forEach(msg => {
                const nid = generateNodeId();
                session.tree.nodes[nid] = {
                    id: nid,
                    parentId: prevId,
                    role: msg.role,
                    text: msg.text,
                    childrenIds: [],
                    activeChildIndex: 0,
                    inContext: Boolean(msg.inContext),
                    inBase: Boolean(msg.inBase),
                    feedback: msg.feedback || null
                };
                if (prevId === null) {
                    session.tree.rootChildrenIds.push(nid);
                    session.tree.activeRootIndex = session.tree.rootChildrenIds.length - 1;
                } else {
                    const pNode = session.tree.nodes[prevId];
                    pNode.childrenIds.push(nid);
                    pNode.activeChildIndex = pNode.childrenIds.length - 1;
                }
                prevId = nid;
            });
        }
        return session;
    }

    // Получение текущей активной ветки от корня до последнего узла
    function getActiveBranchNodes(session) {
        ensureSessionTree(session);
        const branch = [];
        const t = session.tree;
        if (!t.rootChildrenIds || t.rootChildrenIds.length === 0) return branch;

        let currId = t.rootChildrenIds[t.activeRootIndex] || t.rootChildrenIds[0];
        let guard = 0;
        while (currId && t.nodes[currId] && guard < 1000) {
            const node = t.nodes[currId];
            branch.push(node);
            if (node.childrenIds && node.childrenIds.length > 0) {
                currId = node.childrenIds[node.activeChildIndex] || node.childrenIds[0];
            } else {
                currId = null;
            }
            guard++;
        }
        return branch;
    }

    // Синхронизация активной ветки в плоский массив messages (для совместимости с voice.html)
    function syncActiveBranchToMessages(session) {
        const branch = getActiveBranchNodes(session);
        session.messages = branch.map(n => ({
            role: n.role,
            text: n.text,
            inContext: n.inContext,
            inBase: n.inBase,
            feedback: n.feedback || null
        }));
    }

    let mockSessions = [];
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        mockSessions = saved ? JSON.parse(saved) : defaultMockSessions;
    } catch (e) {
        mockSessions = defaultMockSessions;
    }
    mockSessions.forEach(s => ensureSessionTree(s));

    function syncSessionsToStorage() {
        mockSessions.forEach(s => syncActiveBranchToMessages(s));
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(mockSessions)); } catch (e) {}
    }
    syncSessionsToStorage();

    function toggleGlobalKnowledgeBase(node, sessionTitle) {
        let baseList = [];
        try { baseList = JSON.parse(localStorage.getItem(GLOBAL_BASE_KEY) || '[]'); } catch (e) {}
        if (node.inBase) {
            if (!baseList.some(item => item.nodeId === node.id)) {
                baseList.unshift({
                    nodeId: node.id,
                    sessionTitle: sessionTitle,
                    text: node.text,
                    savedAt: new Date().toISOString()
                });
            }
        } else {
            baseList = baseList.filter(item => item.nodeId !== node.id);
        }
        try { localStorage.setItem(GLOBAL_BASE_KEY, JSON.stringify(baseList)); } catch (e) {}
    }

    let globalSearchMatches = [];
    let currentSearchMatchIndex = -1;
    let searchChatInput = null;
    let multiSelectBtn = null;
    let bulkActionPanel = null;

    function buildSystemTopBarUi() {
        const sidebar = document.querySelector('.chats-history-sidebar');
        if (!sidebar || document.getElementById('aegisTopBarZone')) return;

        const topBarZone = document.createElement('div');
        topBarZone.id = 'aegisTopBarZone';
        topBarZone.className = 'history-top-bar-container';
        topBarZone.innerHTML = `
            <div class="aegis-history-title-row">
                <span class="aegis-history-main-title">История запросов</span>
                <div class="aegis-history-action-group">
                    <button class="aegis-top-action-btn" id="aegisSearchToggle" title="Поиск по словам">🔍</button>
                    <button class="aegis-top-action-btn" id="multiSelectBtn" title="Выбрать несколько чатов">☰</button>
                </div>
            </div>
            <div class="aegis-search-expand-panel" id="aegisSearchPanel" style="display: none; position: relative;">
                <input type="text" id="searchChatInput" placeholder="Поиск по сообщениям..." autocomplete="off">
                <div id="searchNavigationZone" class="aegis-search-nav-zone" style="display: none; justify-content: space-between; align-items: center; margin-top: 6px; padding: 0 4px;">
                    <span id="searchMatchesCount" class="aegis-search-counter" style="font-size: 11px; color: #71717A;">0 / 0</span>
                    <div style="display: flex; gap: 4px;">
                        <button class="aegis-nav-arrow-btn" id="prevSearchMatch" style="background:#18181B; border:1px solid #27272A; color:#FFF; cursor:pointer; padding:2px 6px; border-radius:4px; font-size:10px;">▲</button>
                        <button class="aegis-nav-arrow-btn" id="nextSearchMatch" style="background:#18181B; border:1px solid #27272A; color:#FFF; cursor:pointer; padding:2px 6px; border-radius:4px; font-size:10px;">▼</button>
                    </div>
                </div>
                <div id="aegisSearchResultsDropdown" style="display: none; max-height: 180px; overflow-y: auto; background: #121214; border: 1px solid #27272A; border-radius: 8px; margin-top: 6px; padding: 4px; flex-direction: column; gap: 2px;"></div>
            </div>
            <div class="aegis-bulk-action-panel" id="bulkActionPanel" style="display: none; gap: 4px; margin-top: 8px;">
                <button class="aegis-bulk-btn" id="bulkSelectAllBtn" style="flex: 1 1 0; min-width: 0; height: 34px; padding: 0 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; background:#27272A; color:#FFF; display: flex; align-items: center; justify-content: center; font-size: 11px;">☑ Выбрать все</button>
                <button class="aegis-bulk-btn btn-bulk-pin" id="bulkPinBtn" style="flex: 1 1 0; min-width: 0; height: 34px; padding: 0 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: flex; align-items: center; justify-content: center; font-size: 11px;">💜 В избранное</button>
                <button class="aegis-bulk-btn btn-bulk-del" id="bulkDeleteBtn" style="flex: 0.8 1 0; min-width: 0; height: 34px; padding: 0 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: flex; align-items: center; justify-content: center; font-size: 11px;">🗑️ Удалить</button>
            </div>
        `;
        sidebar.insertBefore(topBarZone, sidebar.firstChild);

        searchChatInput = document.getElementById('searchChatInput');
        multiSelectBtn = document.getElementById('multiSelectBtn');
        bulkActionPanel = document.getElementById('bulkActionPanel');
        initTopBarEventListeners();
    }

    buildSystemTopBarUi();
// ==========================================================================
// CHAT.JS — БЛОК №2: СКВОЗНОЙ ПОИСК ПО СООБЩЕНИЯМ И СПИСОК СЕССИЙ
// ==========================================================================

    function clearSearchHighlights() {
        if (messagesStream) {
            messagesStream.querySelectorAll('.message-bubble').forEach(b => b.style.boxShadow = '');
        }
    }

    function buildSnippetHtml(fullText, query) {
        const lowerText = fullText.toLowerCase();
        const idx = lowerText.indexOf(query);
        if (idx === -1) return escapeHtml(fullText.slice(0, 40));

        const start = Math.max(0, idx - 18);
        const end = Math.min(fullText.length, idx + query.length + 22);
        const prefix = start > 0 ? '...' : '';
        const suffix = end < fullText.length ? '...' : '';

        const before = escapeHtml(fullText.slice(start, idx));
        const matchWord = escapeHtml(fullText.slice(idx, idx + query.length));
        const after = escapeHtml(fullText.slice(idx + query.length, end));
        return `${prefix}${before}<span style="color: #22C55E; font-weight: 600; background: rgba(34, 197, 94, 0.15); padding: 0 2px; border-radius: 3px;">${matchWord}</span>${after}${suffix}`;
    }

    function executeMessagesDeepSearch(query) {
        globalSearchMatches = [];
        currentSearchMatchIndex = -1;
        const navZone = document.getElementById('searchNavigationZone');
        const dropdown = document.getElementById('aegisSearchResultsDropdown');

        if (!query) {
            clearSearchHighlights();
            if (navZone) navZone.style.display = 'none';
            if (dropdown) dropdown.style.display = 'none';
            renderHistoryList();
            return;
        }

        let activeSessions = mockSessions.filter(s => currentActiveTab === 'all' || s.favorite);
        activeSessions.forEach(session => {
            const branch = getActiveBranchNodes(session);
            branch.forEach((msg, msgIdx) => {
                if (msg.text.toLowerCase().includes(query)) {
                    globalSearchMatches.push({
                        sessionId: session.id,
                        sessionTitle: session.title,
                        messageIndex: msgIdx,
                        text: msg.text
                    });
                }
            });
        });

        if (globalSearchMatches.length > 0) {
            currentSearchMatchIndex = 0;
            if (navZone) navZone.style.display = 'flex';
            renderSearchDropdown(query);
            updateSearchUiCounter();
            jumpToSearchMatch(0);
        } else {
            clearSearchHighlights();
            if (navZone) navZone.style.display = 'none';
            if (dropdown) dropdown.style.display = 'none';
            renderHistoryList(query);
        }
    }

    function renderSearchDropdown(query) {
        const dropdown = document.getElementById('aegisSearchResultsDropdown');
        if (!dropdown) return;
        dropdown.innerHTML = '';
        dropdown.style.display = 'flex';

        globalSearchMatches.forEach((match, idx) => {
            const item = document.createElement('div');
            const isFocused = idx === currentSearchMatchIndex;
            item.style.cssText = `padding: 6px 8px; border-radius: 6px; cursor: pointer; background: ${isFocused ? '#27272A' : 'transparent'}; border-left: 2px solid ${isFocused ? '#22C55E' : 'transparent'}; transition: background 0.15s;`;
            item.innerHTML = `
                <div style="font-size: 10px; color: #A1A1AA; margin-bottom: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(match.sessionTitle)}</div>
                <div style="font-size: 12px; color: #E4E4E7; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${buildSnippetHtml(match.text, query)}</div>
            `;
            item.onmouseenter = () => { if (idx !== currentSearchMatchIndex) item.style.background = '#18181B'; };
            item.onmouseleave = () => { if (idx !== currentSearchMatchIndex) item.style.background = 'transparent'; };
            item.onclick = () => jumpToSearchMatch(idx);
            dropdown.appendChild(item);
        });
    }

    function updateSearchUiCounter() {
        const counter = document.getElementById('searchMatchesCount');
        if (!counter) return;
        if (globalSearchMatches.length === 0) {
            counter.textContent = '0 / 0';
        } else {
            const displayIndex = currentSearchMatchIndex >= 0 ? currentSearchMatchIndex + 1 : 0;
            counter.textContent = `${displayIndex} / ${globalSearchMatches.length}`;
        }
    }

    function jumpToSearchMatch(matchIdx) {
        const match = globalSearchMatches[matchIdx];
        if (!match) return;
        const session = mockSessions.find(s => s.id === match.sessionId);
        if (!session) return;

        currentSearchMatchIndex = matchIdx;
        saveActiveSessionState(session.id);
        const q = searchChatInput ? searchChatInput.value.toLowerCase().trim() : '';
        renderHistoryList(q);
        renderSearchDropdown(q);
        updateSearchUiCounter();
        loadActiveSessionDialog(session);

        const nodes = messagesStream.querySelectorAll('.message-node');
        if (nodes && nodes[match.messageIndex]) {
            const targetNode = nodes[match.messageIndex].querySelector('.message-bubble');
            if (targetNode) {
                clearSearchHighlights();
                targetNode.style.boxShadow = '0 0 14px rgba(34, 197, 94, 0.6), 0 0 2px #22C55E';
                nodes[match.messageIndex].scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
    }

    function renderHistoryList(searchQuery = '') {
        if (!historyScrollZone) return;
        historyScrollZone.innerHTML = '';
        
        let filtered = mockSessions.filter(s => currentActiveTab === 'all' || s.favorite);
        if (searchQuery && globalSearchMatches.length === 0) {
            filtered = filtered.filter(s => 
                s.title.toLowerCase().includes(searchQuery) || 
                getActiveBranchNodes(s).some(m => m.text.toLowerCase().includes(searchQuery))
            );
        }

        const groups = [...new Set(filtered.map(s => s.dateGroup))];
        groups.forEach(groupName => {
            const groupHeader = document.createElement('div');
            groupHeader.className = 'history-date-group-title';
            groupHeader.textContent = groupName;
            historyScrollZone.appendChild(groupHeader);
            
            filtered.filter(s => s.dateGroup === groupName).forEach(session => {
                const tile = document.createElement('div');
                tile.className = 'chat-session-tile';
                if (session.favorite) tile.classList.add('is-favorite');
                if (selectedSessionIds.has(session.id)) tile.classList.add('selected-for-bulk');
                if (session.id === activeSessionId) tile.classList.add('active');
                tile.dataset.id = session.id;
                
                tile.innerHTML = `
                    <div class="chat-session-header-row">
                        <span class="chat-session-fav-marker"></span>
                        <div class="chat-session-title-text" id="titleContainer_${session.id}">${escapeHtml(session.title)}</div>
                        <div class="chat-session-trigger-dots">...</div>
                    </div>
                    <div class="chat-session-time-subtext">${session.timestamp}</div>
                `;
                
                tile.querySelector('.chat-session-trigger-dots').addEventListener('click', (e) => {
                    e.stopPropagation();
                    if (isMultiSelectMode) return;
                    targetSessionId = session.id;
                    const rect = e.target.getBoundingClientRect();
                    showContextMenu(rect.left - 180, rect.bottom + window.scrollY, session);
                });

                tile.addEventListener('contextmenu', (e) => {
                    e.preventDefault();
                    if (isMultiSelectMode) return;
                    targetSessionId = session.id;
                    showContextMenu(e.clientX, e.clientY + window.scrollY, session);
                });

                tile.addEventListener('click', (e) => {
                    if (e.target.classList.contains('chat-session-trigger-dots') || e.target.tagName === 'INPUT') return;
                    if (isMultiSelectMode) {
                        if (selectedSessionIds.has(session.id)) selectedSessionIds.delete(session.id);
                        else selectedSessionIds.add(session.id);
                        updateBulkActionButtonsState();
                        renderHistoryList(searchQuery);
                    } else {
                        if (globalSearchMatches.length > 0 && currentSearchMatchIndex !== -1) {
                            currentSearchMatchIndex = -1;
                            clearSearchHighlights();
                            updateSearchUiCounter();
                            const q = searchChatInput ? searchChatInput.value.toLowerCase().trim() : '';
                            if (q) renderSearchDropdown(q);
                        }
                        saveActiveSessionState(session.id);
                        renderHistoryList(searchQuery);
                        loadActiveSessionDialog(session);
                    }
                });
                historyScrollZone.appendChild(tile);
            });
        });
        evaluateInputZoneVisibility();
    }
// ==========================================================================
// CHAT.JS — БЛОК №3: РЕНДЕРИНГ ДРЕВА, КНОПКИ ПОЛЬЗОВАТЕЛЯ И РАЗВИЛКИ ЧАТА
// ==========================================================================

    function getSiblingBranchMeta(session, node) {
        const t = session.tree;
        if (node.parentId === null) {
            return {
                total: t.rootChildrenIds.length,
                index: t.activeRootIndex,
                switchTo: (newIdx) => { t.activeRootIndex = newIdx; }
            };
        }
        const parent = t.nodes[node.parentId];
        if (!parent) return { total: 1, index: 0, switchTo: () => {} };
        return {
            total: parent.childrenIds.length,
            index: parent.activeChildIndex,
            switchTo: (newIdx) => { parent.activeChildIndex = newIdx; }
        };
    }

    // Создание новой развилки при редактировании сообщения пользователя
    function createBranchFromEditedUserNode(session, oldNode, newText) {
        const t = session.tree;
        const newUserNodeId = generateNodeId();
        const newAgentNodeId = generateNodeId();

        t.nodes[newUserNodeId] = {
            id: newUserNodeId,
            parentId: oldNode.parentId,
            role: 'user',
            text: newText,
            childrenIds: [newAgentNodeId],
            activeChildIndex: 0,
            inContext: oldNode.inContext,
            inBase: oldNode.inBase
        };

        t.nodes[newAgentNodeId] = {
            id: newAgentNodeId,
            parentId: newUserNodeId,
            role: 'agent',
            text: `Сформирован новый ответ по обновлённому запросу: «${newText}».`,
            childrenIds: [],
            activeChildIndex: 0,
            inContext: false,
            inBase: false
        };

        if (oldNode.parentId === null) {
            t.rootChildrenIds.push(newUserNodeId);
            t.activeRootIndex = t.rootChildrenIds.length - 1;
        } else {
            const parent = t.nodes[oldNode.parentId];
            parent.childrenIds.push(newUserNodeId);
            parent.activeChildIndex = parent.childrenIds.length - 1;
        }

        session.timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        syncSessionsToStorage();
        loadActiveSessionDialog(session);
    }

    // Перегенерация ответа агента от родительского запроса пользователя с созданием новой ветки
    function regenerateAgentNode(session, oldAgentNode) {
        const t = session.tree;
        const parentUserNode = oldAgentNode.parentId ? t.nodes[oldAgentNode.parentId] : null;
        const promptText = parentUserNode ? parentUserNode.text : 'Повторный запрос';
        const attemptNum = parentUserNode ? (parentUserNode.childrenIds.length + 1) : 2;

        const newAgentNodeId = generateNodeId();
        t.nodes[newAgentNodeId] = {
            id: newAgentNodeId,
            parentId: oldAgentNode.parentId,
            role: 'agent',
            text: `Перегенерированный ответ (вариант №${attemptNum}) на запрос: «${promptText}».`,
            childrenIds: [],
            activeChildIndex: 0,
            inContext: false,
            inBase: false,
            feedback: null
        };

        if (parentUserNode) {
            parentUserNode.childrenIds.push(newAgentNodeId);
            parentUserNode.activeChildIndex = parentUserNode.childrenIds.length - 1;
        } else {
            t.rootChildrenIds.push(newAgentNodeId);
            t.activeRootIndex = t.rootChildrenIds.length - 1;
        }

        session.timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        syncSessionsToStorage();
        loadActiveSessionDialog(session);
    }

    function openInlineMessageEditor(nodeEl, session, node) {
        const bubble = nodeEl.querySelector('.message-bubble');
        const toolbar = nodeEl.querySelector('.message-action-toolbar');
        if (!bubble) return;

        bubble.style.display = 'none';
        if (toolbar) toolbar.style.display = 'none';

        const editor = document.createElement('div');
        editor.className = 'user-edit-box';
        editor.innerHTML = `
            <textarea class="user-edit-textarea">${escapeHtml(node.text)}</textarea>
            <div class="user-edit-actions">
                <button class="user-edit-btn user-edit-cancel">Отмена</button>
                <button class="user-edit-btn user-edit-save">Отправить</button>
            </div>
        `;
        nodeEl.insertBefore(editor, bubble);

        const textarea = editor.querySelector('.user-edit-textarea');
        textarea.focus();
        textarea.setSelectionRange(textarea.value.length, textarea.value.length);

        const cancelEdit = () => {
            editor.remove();
            bubble.style.display = '';
            if (toolbar) toolbar.style.display = '';
        };

        const submitEdit = () => {
            const updated = textarea.value.trim();
            if (!updated || updated === node.text) {
                cancelEdit();
                return;
            }
            createBranchFromEditedUserNode(session, node, updated);
        };

        editor.querySelector('.user-edit-cancel').onclick = cancelEdit;
        editor.querySelector('.user-edit-save').onclick = submitEdit;
        textarea.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submitEdit(); }
            if (e.key === 'Escape') cancelEdit();
        });
    }

        // Подблок 3.1: Кнопки под сообщениями пользователя
    function buildUserToolbarHtml(session, node) {
        const branchMeta = getSiblingBranchMeta(session, node);
        const branchSwitcher = branchMeta.total > 1 ? `
            <div class="branch-switcher-box" title="Переключение веток диалога">
                <button class="branch-nav-arrow btn-branch-prev" ${branchMeta.index === 0 ? 'disabled' : ''}>&lt;</button>
                <span>${branchMeta.index + 1} / ${branchMeta.total}</span>
                <button class="branch-nav-arrow btn-branch-next" ${branchMeta.index >= branchMeta.total - 1 ? 'disabled' : ''}>&gt;</button>
            </div>
        ` : '';

        const svgCopy = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`;
        const svgEdit = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4Z"></path></svg>`;
        const svgContext = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>`;
        const svgBase = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></svg>`;

        return `
            <button class="msg-tool-btn btn-copy" title="Копировать в буфер">${svgCopy}<span>Копировать</span></button>
            <button class="msg-tool-btn btn-edit-msg" title="Редактировать и создать новую ветку">${svgEdit}<span>Редактировать</span></button>
            <button class="msg-tool-btn btn-save-context ${node.inContext ? 'is-in-context' : ''}" title="Запомнить в контексте этого чата">${svgContext}<span>В контекст</span></button>
            <button class="msg-tool-btn btn-save-base ${node.inBase ? 'is-in-base' : ''}" title="Сохранить в глобальную базу знаний для всех сессий">${svgBase}<span>В базу</span></button>
            ${branchSwitcher}
        `;
    }

        // Подблок 3.2: Все 7 кнопок под ответами агента
    function buildAgentToolbarHtml(session, node) {
        const branchMeta = getSiblingBranchMeta(session, node);
        const branchSwitcher = branchMeta.total > 1 ? `
            <div class="branch-switcher-box" title="Варианты ответа агента">
                <button class="branch-nav-arrow btn-branch-prev" ${branchMeta.index === 0 ? 'disabled' : ''}>&lt;</button>
                <span>${branchMeta.index + 1} / ${branchMeta.total}</span>
                <button class="branch-nav-arrow btn-branch-next" ${branchMeta.index >= branchMeta.total - 1 ? 'disabled' : ''}>&gt;</button>
            </div>
        ` : '';

        const svgRefresh = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"></polyline><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path></svg>`;
        const svgCopy = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`;
        const svgDownload = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>`;
        const svgContext = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>`;
        const svgBase = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></svg>`;
        const svgLike = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path></svg>`;
        const svgDislike = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17"></path></svg>`;

        return `
            <button class="msg-tool-btn btn-regen-agent" title="Перегенерировать ответ">${svgRefresh}<span>Обновить</span></button>
            <button class="msg-tool-btn btn-copy" title="Копировать текст">${svgCopy}<span>Копировать</span></button>
            <button class="msg-tool-btn btn-download" title="Скачать как TXT">${svgDownload}<span>Скачать</span></button>
            <button class="msg-tool-btn btn-save-context ${node.inContext ? 'is-in-context' : ''}" title="Закрепить план или ответ в контексте чата">${svgContext}<span>В контекст</span></button>
            <button class="msg-tool-btn btn-save-base ${node.inBase ? 'is-in-base' : ''}" title="Сохранить эталонный ответ в общую базу знаний">${svgBase}<span>В базу</span></button>
            <span class="msg-toolbar-divider"></span>
            <button class="msg-tool-btn btn-feedback-like ${node.feedback === 'like' ? 'is-liked' : ''}" title="Хороший ответ">${svgLike}</button>
            <button class="msg-tool-btn btn-feedback-dislike ${node.feedback === 'dislike' ? 'is-disliked' : ''}" title="Плохой ответ">${svgDislike}</button>
            ${branchSwitcher}
        `;
    }

        // Подблок 3.3: События кликов для панелей пользователя и агента
    function bindUserToolbarEvents(el, session, node) {
        el.querySelector('.btn-edit-msg').onclick = () => openInlineMessageEditor(el, session, node);
        el.querySelector('.btn-save-context').onclick = () => {
            node.inContext = !node.inContext;
            syncSessionsToStorage();
            loadActiveSessionDialog(session);
        };
        el.querySelector('.btn-save-base').onclick = () => {
            node.inBase = !node.inBase;
            toggleGlobalKnowledgeBase(node, session.title);
            syncSessionsToStorage();
            loadActiveSessionDialog(session);
        };
        const prevBtn = el.querySelector('.btn-branch-prev');
        const nextBtn = el.querySelector('.btn-branch-next');
        const branchMeta = getSiblingBranchMeta(session, node);
        if (prevBtn) prevBtn.onclick = () => { branchMeta.switchTo(branchMeta.index - 1); syncSessionsToStorage(); loadActiveSessionDialog(session); };
        if (nextBtn) nextBtn.onclick = () => { branchMeta.switchTo(branchMeta.index + 1); syncSessionsToStorage(); loadActiveSessionDialog(session); };
    }

    function bindAgentToolbarEvents(el, session, node) {
        el.querySelector('.btn-regen-agent').onclick = () => regenerateAgentNode(session, node);
        el.querySelector('.btn-save-context').onclick = () => {
            node.inContext = !node.inContext;
            syncSessionsToStorage();
            loadActiveSessionDialog(session);
        };
        el.querySelector('.btn-save-base').onclick = () => {
            node.inBase = !node.inBase;
            toggleGlobalKnowledgeBase(node, session.title);
            syncSessionsToStorage();
            loadActiveSessionDialog(session);
        };
        el.querySelector('.btn-feedback-like').onclick = () => {
            node.feedback = node.feedback === 'like' ? null : 'like';
            saveAgentReflectionFeedback(session, node, node.feedback);
            syncSessionsToStorage();
            loadActiveSessionDialog(session);
        };
        el.querySelector('.btn-feedback-dislike').onclick = () => {
            node.feedback = node.feedback === 'dislike' ? null : 'dislike';
            saveAgentReflectionFeedback(session, node, node.feedback);
            syncSessionsToStorage();
            loadActiveSessionDialog(session);
        };
        const prevBtn = el.querySelector('.btn-branch-prev');
        const nextBtn = el.querySelector('.btn-branch-next');
        const branchMeta = getSiblingBranchMeta(session, node);
        if (prevBtn) prevBtn.onclick = () => { branchMeta.switchTo(branchMeta.index - 1); syncSessionsToStorage(); loadActiveSessionDialog(session); };
        if (nextBtn) nextBtn.onclick = () => { branchMeta.switchTo(branchMeta.index + 1); syncSessionsToStorage(); loadActiveSessionDialog(session); };
    }

    function loadActiveSessionDialog(session) {
        if (!messagesStream) return;
        messagesStream.innerHTML = ''; 

        const branchNodes = getActiveBranchNodes(session);
        if (branchNodes.length === 0) {
            messagesStream.innerHTML = '<div class="empty-chat-stub"><p>Диалог пуст. Напишите первое сообщение...</p></div>';
            renderPromptNavigator(session, []);
            return;
        }

        let insideVoiceBlock = false;
        
        branchNodes.forEach(node => {
            if (node.role === 'system') {
                if (node.text === 'Голосовой чат начался') insideVoiceBlock = true;
                if (node.text.startsWith('Голосовой чат закончился')) insideVoiceBlock = false;

                const divider = document.createElement('div');
                divider.dataset.nodeId = node.id;
                divider.style.cssText = 'width: 100%; text-align: center; color: #71717A; font-size: 12px; margin: 18px 0; letter-spacing: 0.2px; user-select: none;';
                divider.textContent = node.text;
                messagesStream.appendChild(divider);
                return;
            }


            const el = document.createElement('div');
            const isUser = node.role === 'user';
            el.className = `message-node ${isUser ? 'user-type' : 'agent-type'}`;
            el.dataset.nodeId = node.id;
            
            const content = isUser ? escapeHtml(node.text) : formatAgentResponse(node.text);
            const bubbleStyle = (!isUser && insideVoiceBlock)
                ? 'background: transparent; border: none; padding: 4px 0; max-width: 100%; color: #F4F4F5;'
                : '';

            const toolbarHtml = isUser
                ? buildUserToolbarHtml(session, node)
                : buildAgentToolbarHtml(session, node);

            el.innerHTML = `
                <div class="message-bubble" style="${bubbleStyle}">${content}</div>
                <div class="message-action-toolbar">${toolbarHtml}</div>
            `;

            if (isUser) {
                bindUserToolbarEvents(el, session, node);
            } else {
                bindAgentToolbarEvents(el, session, node);
            }

            messagesStream.appendChild(el);
        });

        setupToolbarListeners();
        renderPromptNavigator(session, branchNodes);
        messagesStream.scrollTop = messagesStream.scrollHeight;
    }
// ==========================================================================
// CHAT.JS — БЛОК №4: НАВИГАТОР DEEPSEEK ПО ЗАПРОСАМ И КОНТЕКСТНОЕ МЕНЮ
// ==========================================================================

    let navScrollObserver = null;
    let navTooltipTimer = null;

    function buildNavigatorEntries(session, branchNodes) {
        const entries = [];
        branchNodes.forEach((node, idx) => {
            if (node.role === 'user') {
                const branchMeta = getSiblingBranchMeta(session, node);
                entries.push({
                    id: node.id,
                    label: node.text,
                    fullPreview: node.text,
                    branchMeta: branchMeta,
                    isVoiceCall: false
                });
            } else if (node.role === 'system' && node.text === 'Голосовой чат начался') {
                let durationLabel = '';
                const dialogLines = [];
                for (let j = idx + 1; j < branchNodes.length; j++) {
                    const nextNode = branchNodes[j];
                    if (nextNode.role === 'system' && nextNode.text.startsWith('Голосовой чат закончился')) {
                        const match = nextNode.text.match(/\(([^)]+)\)/);
                        if (match) durationLabel = ` (${match})`;
                        break;
                    }
                    if (nextNode.role === 'user' || nextNode.role === 'agent') {
                        const who = nextNode.role === 'user' ? 'Вы' : 'A.E.G.I.S.';
                        dialogLines.push(`${who}: ${nextNode.text}`);
                    }
                }
                const shortTitle = `Голосовой чат${durationLabel}`;
                const previewBody = dialogLines.length > 0
                    ? `${shortTitle}\n\n${dialogLines.slice(0, 4).join('\n')}`
                    : `${shortTitle}\nДиалог без текстовых реплик`;

                entries.push({
                    id: node.id,
                    label: shortTitle,
                    fullPreview: previewBody,
                    branchMeta: { total: 1, index: 0 },
                    isVoiceCall: true
                });
            }
        });
        return entries;
    }

    function renderPromptNavigator(session, branchNodes) {
        let navHost = document.getElementById('aegisPromptNavigator');
        let tooltip = document.getElementById('aegisNavPreviewTooltip');

        if (!tooltip) {
            tooltip = document.createElement('div');
            tooltip.id = 'aegisNavPreviewTooltip';
            tooltip.className = 'aegis-nav-preview-tooltip';
            document.body.appendChild(tooltip);
        }

        const hideTooltip = () => {
            clearTimeout(navTooltipTimer);
            tooltip.style.display = 'none';
        };

        const navEntries = session ? buildNavigatorEntries(session, branchNodes) : [];
        if (navEntries.length === 0) {
            if (navHost) navHost.remove();
            hideTooltip();
            return;
        }

        if (!navHost) {
            navHost = document.createElement('div');
            navHost.id = 'aegisPromptNavigator';
            navHost.className = 'aegis-prompt-navigator';
            document.body.appendChild(navHost);
        }

        navHost.innerHTML = `
            <div class="aegis-nav-ticks-rail" id="aegisNavTicksRail"></div>
            <div class="aegis-nav-drawer" id="aegisNavDrawer"></div>
        `;

        const rail = document.getElementById('aegisNavTicksRail');
        const drawer = document.getElementById('aegisNavDrawer');

        navEntries.forEach((entry, idx) => {
            const isLast = idx === navEntries.length - 1;

            const tick = document.createElement('div');
            tick.className = `aegis-nav-tick ${isLast ? 'active' : ''}`;
            tick.dataset.targetId = entry.id;
            rail.appendChild(tick);

            const item = document.createElement('div');
            item.className = `aegis-nav-item ${isLast ? 'active' : ''}`;
            item.dataset.targetId = entry.id;

            const badgeHtml = entry.branchMeta.total > 1
                ? `<span class="aegis-nav-branch-badge">${entry.branchMeta.index + 1}/${entry.branchMeta.total}</span>`
                : '';

            const voiceIconHtml = entry.isVoiceCall
                ? `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0; color:#818CF8;"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>`
                : '';

            item.innerHTML = `
                <div class="aegis-nav-item-left">
                    ${badgeHtml}
                    ${voiceIconHtml}
                    <span class="aegis-nav-item-text">${escapeHtml(entry.label)}</span>
                </div>
                <span class="aegis-nav-item-dash"></span>
            `;


            // Появление подсказки строго через 0.5 секунды удержания курсора
            item.onmouseenter = () => {
                clearTimeout(navTooltipTimer);
                navTooltipTimer = setTimeout(() => {
                    const rect = drawer.getBoundingClientRect();
                    const itemRect = item.getBoundingClientRect();
                    tooltip.textContent = entry.fullPreview;
                    tooltip.style.display = 'block';
                    tooltip.style.right = `${window.innerWidth - rect.left + 8}px`;
                    tooltip.style.top = `${Math.max(14, Math.min(window.innerHeight - 165, itemRect.top - 6))}px`;
                }, 500);
            };

            item.onmouseleave = hideTooltip;

            item.onclick = () => {
                hideTooltip();
                const targetDom = messagesStream.querySelector(`[data-node-id="${entry.id}"]`);
                if (targetDom) {
                    targetDom.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    setActiveNavigatorTick(entry.id);
                }
            };

            drawer.appendChild(item);
        });

        navHost.onmouseleave = hideTooltip;

        if (navScrollObserver) navScrollObserver.disconnect();
        navScrollObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const nid = entry.target.dataset.nodeId;
                    if (nid) setActiveNavigatorTick(nid);
                }
            });
        }, { root: messagesStream, threshold: 0.45 });

        navEntries.forEach(entry => {
            const domEl = messagesStream.querySelector(`[data-node-id="${entry.id}"]`);
            if (domEl) navScrollObserver.observe(domEl);
        });
    }

    function setActiveNavigatorTick(nodeId) {
        document.querySelectorAll('.aegis-nav-tick').forEach(t => t.classList.toggle('active', t.dataset.targetId === nodeId));
        document.querySelectorAll('.aegis-nav-item').forEach(i => i.classList.toggle('active', i.dataset.targetId === nodeId));
    }

    function showContextMenu(x, y, session) {
        if (!contextMenu) return;
        contextMenu.style.left = `${x}px`;
        contextMenu.style.top = `${y}px`;
        contextMenu.style.display = 'flex';
        contextMenu.innerHTML = ''; 

        const favoriteText = session.favorite ? 'Из избранного' : 'В избранное';
        const favoriteSvg = session.favorite 
            ? `<svg viewBox="0 0 24 24" width="16" height="16" fill="#A855F7" stroke="#A855F7" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`
            : `<svg viewBox="0 0 24 24" width="16" height="16" stroke="#E4E4E7" stroke-width="2" fill="none"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`;

        contextMenu.innerHTML = `
            <button class="context-item" id="ctxRename">
                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4Z"></path></svg>
                <span>Переименовать</span>
            </button>
            <button class="context-item" id="ctxToggleFavorite">
                ${favoriteSvg}
                <span style="color: #FFFFFF;">${favoriteText}</span>
            </button>
            <button class="context-item item-danger" id="ctxDelete">
                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                <span>Удалить чат</span>
            </button>
        `;
        bindContextMenuActions();
    }

    function bindContextMenuActions() {
        const toggleFav = document.getElementById('ctxToggleFavorite');
        const renameBtn = document.getElementById('ctxRename');
        const deleteBtn = document.getElementById('ctxDelete');

        if (toggleFav) {
            toggleFav.onclick = (e) => {
                e.stopPropagation();
                const session = mockSessions.find(s => s.id === targetSessionId);
                if (session) { session.favorite = !session.favorite; syncSessionsToStorage(); renderHistoryList(); }
                contextMenu.style.display = 'none';
            };
        }
        if (renameBtn) {
            renameBtn.onclick = (e) => {
                e.stopPropagation();
                contextMenu.style.display = 'none';
                if (targetSessionId) startInlineRename(targetSessionId);
            };
        }
        if (deleteBtn) {
            deleteBtn.onclick = (e) => {
                e.stopPropagation();
                mockSessions = mockSessions.filter(s => s.id !== targetSessionId);
                syncSessionsToStorage();
                if (activeSessionId === targetSessionId) {
                    saveActiveSessionState(null);
                    if (messagesStream) messagesStream.innerHTML = '<div class="empty-chat-stub"><p>Начните чат или выберите сессию из истории слева</p></div>';
                    renderPromptNavigator(null, []);
                }
                renderHistoryList();
                contextMenu.style.display = 'none';
            };
        }
    }

    function startInlineRename(sessionId) {
        const session = mockSessions.find(s => s.id === sessionId);
        const container = document.getElementById(`titleContainer_${sessionId}`);
        if (!session || !container) return;

        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'chat-session-rename-input';
        input.value = session.title;
        input.addEventListener('click', (e) => e.stopPropagation());

        let isCommitted = false;
        function commitRename() {
            if (isCommitted) return;
            isCommitted = true;
            const val = input.value.trim();
            if (val.length > 0) { session.title = val; syncSessionsToStorage(); }
            renderHistoryList();
        }
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') { e.preventDefault(); commitRename(); }
            if (e.key === 'Escape') { isCommitted = true; renderHistoryList(); }
        });
        input.addEventListener('blur', commitRename);
        container.innerHTML = ''; 
        container.appendChild(input);
        setTimeout(() => { input.focus(); input.select(); }, 10);
    }
// ==========================================================================
// CHAT.JS — БЛОК №5.1: ДОБАВЛЕНИЕ УЗЛОВ В ДРЕВО И СЛУШАТЕЛИ ТОП-БАРА
// ==========================================================================

    function appendPairToActiveBranch(session, userText, agentText) {
        const branch = getActiveBranchNodes(session);
        const lastNode = branch.length > 0 ? branch[branch.length - 1] : null;
        const parentId = lastNode ? lastNode.id : null;

        const uId = generateNodeId();
        const aId = generateNodeId();
        const t = session.tree;

        t.nodes[uId] = {
            id: uId, parentId: parentId, role: 'user', text: userText,
            childrenIds: [aId], activeChildIndex: 0, inContext: false, inBase: false
        };
        t.nodes[aId] = {
            id: aId, parentId: uId, role: 'agent', text: agentText,
            childrenIds: [], activeChildIndex: 0, inContext: false, inBase: false
        };

        if (parentId === null) {
            t.rootChildrenIds.push(uId);
            t.activeRootIndex = t.rootChildrenIds.length - 1;
        } else {
            const pNode = t.nodes[parentId];
            pNode.childrenIds.push(uId);
            pNode.activeChildIndex = pNode.childrenIds.length - 1;
        }
    }

    function updateBulkActionButtonsState() {
        const selectAllBtn = document.getElementById('bulkSelectAllBtn');
        const pinBtn = document.getElementById('bulkPinBtn');
        let currentTabSessions = mockSessions.filter(s => currentActiveTab === 'all' || s.favorite);
        
        if (selectAllBtn) {
            selectAllBtn.textContent = (selectedSessionIds.size === currentTabSessions.length && currentTabSessions.length > 0) ? '✕ Отменить' : '☑ Выбрать все';
        }
        if (pinBtn) {
            const selectedSessions = mockSessions.filter(s => selectedSessionIds.has(s.id));
            const allAreFavorites = selectedSessions.length > 0 && selectedSessions.every(s => s.favorite);
            pinBtn.textContent = allAreFavorites ? '💔 Убрать' : '💜 В избранное';
        }
    }

    function initTopBarEventListeners() {
        const searchToggle = document.getElementById('aegisSearchToggle');
        const searchPanel = document.getElementById('aegisSearchPanel');

        if (searchToggle && searchPanel) {
            searchToggle.onclick = () => {
                searchPanel.style.display = searchPanel.style.display === 'none' ? 'block' : 'none';
                if (searchPanel.style.display === 'none') {
                    if (searchChatInput) searchChatInput.value = '';
                    executeMessagesDeepSearch('');
                } else if (searchChatInput) {
                    searchChatInput.focus();
                }
            };
        }

        if (searchChatInput) {
            searchChatInput.addEventListener('input', (e) => executeMessagesDeepSearch(e.target.value.toLowerCase().trim()));
        }

        document.getElementById('nextSearchMatch').onclick = () => {
            if (globalSearchMatches.length === 0) return;
            jumpToSearchMatch(currentSearchMatchIndex === -1 ? 0 : (currentSearchMatchIndex + 1) % globalSearchMatches.length);
        };

        document.getElementById('prevSearchMatch').onclick = () => {
            if (globalSearchMatches.length === 0) return;
            jumpToSearchMatch(currentSearchMatchIndex <= 0 ? globalSearchMatches.length - 1 : currentSearchMatchIndex - 1);
        };

        if (multiSelectBtn) {
            multiSelectBtn.onclick = () => {
                isMultiSelectMode = !isMultiSelectMode;
                multiSelectBtn.classList.toggle('active', isMultiSelectMode);
                if (bulkActionPanel) bulkActionPanel.style.display = isMultiSelectMode ? 'flex' : 'none';
                if (!isMultiSelectMode) selectedSessionIds.clear();
                updateBulkActionButtonsState();
                renderHistoryList();
            };
        }

        document.getElementById('bulkSelectAllBtn').onclick = () => {
            let currentTabSessions = mockSessions.filter(s => currentActiveTab === 'all' || s.favorite);
            if (selectedSessionIds.size === currentTabSessions.length) selectedSessionIds.clear();
            else currentTabSessions.forEach(s => selectedSessionIds.add(s.id));
            updateBulkActionButtonsState();
            renderHistoryList();
        };

        document.getElementById('bulkPinBtn').onclick = () => {
            if (selectedSessionIds.size === 0) return;
            const selectedSessions = mockSessions.filter(s => selectedSessionIds.has(s.id));
            const allAreFavorites = selectedSessions.every(s => s.favorite);
            selectedSessions.forEach(s => { s.favorite = !allAreFavorites; });
            if (currentActiveTab === 'favorite') {
                selectedSessionIds.forEach(id => {
                    const s = mockSessions.find(item => item.id === id);
                    if (!s || !s.favorite) selectedSessionIds.delete(id);
                });
            }
            syncSessionsToStorage();
            updateBulkActionButtonsState();
            renderHistoryList();
        };

        document.getElementById('bulkDeleteBtn').onclick = () => {
            if (selectedSessionIds.size === 0) return;
            if (selectedSessionIds.has(activeSessionId)) {
                saveActiveSessionState(null);
                if (messagesStream) messagesStream.innerHTML = '<div class="empty-chat-stub"><p>Начните чат или выберите сессию из истории слева</p></div>';
                renderPromptNavigator(null, []);
            }
            mockSessions = mockSessions.filter(s => !selectedSessionIds.has(s.id));
            syncSessionsToStorage();
            selectedSessionIds.clear(); 
            isMultiSelectMode = false;
            if (bulkActionPanel) bulkActionPanel.style.display = 'none';
            if (multiSelectBtn) multiSelectBtn.classList.remove('active');
            renderHistoryList();
        };
    }
// ==========================================================================
// CHAT.JS — БЛОК №5.2: УТИЛИТЫ, ПРИЁМ СООБЩЕНИЙ И ИНИЦИАЛИЗАЦИЯ СЕССИИ
// ==========================================================================

    document.addEventListener('click', (e) => { 
        if (contextMenu && !e.target.closest('.session-context-menu') && !e.target.classList.contains('chat-session-trigger-dots')) {
            contextMenu.style.display = 'none'; 
        }
    });
    
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active')); 
            tab.classList.add('active');
            currentActiveTab = tab.dataset.tab; 
            selectedSessionIds.clear(); 
            updateBulkActionButtonsState();
            renderHistoryList();
        });
    });

    function setupToolbarListeners() {
        document.querySelectorAll('.btn-copy').forEach(btn => {
            btn.onclick = () => {
                navigator.clipboard.writeText(btn.closest('.message-node').querySelector('.message-bubble').textContent);
                btn.style.color = '#22C55E'; 
                setTimeout(() => { btn.style.color = ''; }, 800);
            };
        });
        document.querySelectorAll('.btn-download').forEach(btn => {
            btn.onclick = () => {
                const text = btn.closest('.message-node').querySelector('.message-bubble').textContent;
                const link = document.createElement('a');
                link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
                link.download = `Aegis_${Date.now()}.txt`; 
                link.click();
            };
        });
    }

    function evaluateInputZoneVisibility() {
        const inputZone = document.querySelector('.chat-input-sticky-footer') || document.querySelector('.input-zone-container');
        if (inputZone) inputZone.style.setProperty('display', activeSessionId !== null ? 'block' : 'none', 'important');
    }

    function escapeHtml(str) { return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
    
    function formatAgentResponse(rawText) {
        const thoughtRegex = /<thought>([\s\S]*?)<\/thought>/g;
        return rawText.replace(thoughtRegex, (match, content) => {
            return `<div class="aegis-thought-container"><div class="aegis-thought-header" onclick="this.parentElement.classList.toggle('active')"><span class="aegis-thought-icon">🧠</span><span class="aegis-thought-title">Thought (Рассуждение агента)</span><span class="aegis-thought-arrow">❯</span></div><div class="aegis-thought-body">${content.trim()}</div></div>`;
        });
    }

    const incomingParams = new URLSearchParams(window.location.search);
    const incomingChatId = incomingParams.get('chat_id');
    const incomingPrompt = incomingParams.get('prompt');
    
    const navEntries = performance.getEntriesByType('navigation');
    const isPageReload = navEntries.length > 0 && navEntries[0].type === 'reload';
    const savedActiveId = sessionStorage.getItem(ACTIVE_SESSION_KEY);

    if (!isPageReload && incomingChatId) {
        // Возврат из голосового звонка в конкретный чат
        const found = mockSessions.find(s => String(s.id) === String(incomingChatId));
        if (found) {
            saveActiveSessionState(found.id);
            window.history.replaceState({}, document.title, 'chat.html');
            renderHistoryList();
            loadActiveSessionDialog(found);
        }
    } else if (!isPageReload && incomingPrompt) {
        // Создание нового чата при отправке запроса с главной страницы
        const newId = Date.now();
        const newSession = ensureSessionTree({
            id: newId,
            title: incomingPrompt.length > 34 ? incomingPrompt.slice(0, 34) + '...' : incomingPrompt,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            dateGroup: 'Today',
            favorite: false,
            messages: []
        });
        appendPairToActiveBranch(newSession, incomingPrompt, `Принято: «${incomingPrompt}». Готов продолжить.`);
        mockSessions.unshift(newSession);
        syncSessionsToStorage();
        saveActiveSessionState(newId);
        window.history.replaceState({}, document.title, 'chat.html');
        renderHistoryList();
        loadActiveSessionDialog(newSession);
    } else if (isPageReload && savedActiveId) {
        // Если нажали F5 внутри чата — сохраняем текущую позицию
        const restored = mockSessions.find(s => String(s.id) === String(savedActiveId));
        if (restored) {
            saveActiveSessionState(restored.id);
            renderHistoryList();
            loadActiveSessionDialog(restored);
        } else {
            saveActiveSessionState(null);
            if (historyScrollZone) renderHistoryList();
        }
    } else {
        // При первом открытии, перезапуске приложения или переходе по левому меню — всегда чистый экран
        saveActiveSessionState(null);
        if (messagesStream) {
            messagesStream.innerHTML = '<div class="empty-chat-stub"><p>Начните чат или выберите сессию из истории слева</p></div>';
        }
        renderPromptNavigator(null, []);
        if (historyScrollZone) renderHistoryList();
    }

    window.addEventListener('aegis:send-message', (e) => {
        const { text } = e.detail || {};
        if (!text && (!e.detail?.attachments || e.detail.attachments.length === 0)) return;

        let session = mockSessions.find(s => s.id === activeSessionId);
        if (!session) {
            const newId = Date.now();
            session = ensureSessionTree({
                id: newId,
                title: text.length > 34 ? text.slice(0, 34) + '...' : (text || 'Новый чат'),
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                dateGroup: 'Today',
                favorite: false,
                messages: []
            });
            mockSessions.unshift(session);
            saveActiveSessionState(newId);
        }

        const displayMsg = text || `Прикреплено файлов: ${e.detail.attachments.length}`;
        appendPairToActiveBranch(session, displayMsg, `Принято: «${displayMsg}». Готов продолжить.`);
        session.timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        syncSessionsToStorage();
        renderHistoryList();
        loadActiveSessionDialog(session);
    });

    document.addEventListener('click', (e) => {
        const voiceBtn = e.target.closest('#voiceCallBtn, .btn-voice-chat, [data-action="voice"]');
        if (voiceBtn) {
            e.preventDefault();
            e.stopImmediatePropagation();
            window.location.href = activeSessionId !== null
                ? `voice.html?chat_id=${encodeURIComponent(activeSessionId)}`
                : 'voice.html';
        }
    }, true);
});
