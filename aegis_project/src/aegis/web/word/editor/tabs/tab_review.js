// ==========================================================================
// WORD/TABS/TAB_REVIEW.JS — ВКЛАДКА «РЕЦЕНЗИРОВАНИЕ»: ПРАВКИ, ПРИМЕЧАНИЯ, ЗАЩИТА
// ==========================================================================

window.AEGIS_RIBBON_SCHEMA = window.AEGIS_RIBBON_SCHEMA || {};
window.AEGIS_RIBBON_MENUS = window.AEGIS_RIBBON_MENUS || {};
window.AEGIS_CMD_HANDLERS = window.AEGIS_CMD_HANDLERS || {};

window.AEGIS_RIBBON_MENUS.protectMenu = Array.of(
    { label: 'Только чтение (заблокировать ввод)', cmd: 'protectReadOnly' },
    { label: 'Только рецензирование (запись правок)', cmd: 'protectTrackOnly' },
    { label: 'Снять защиту документа', cmd: 'protectOff' }
);

window.AEGIS_RIBBON_SCHEMA.review = Array.of(
    { title: 'Правописание и речь', items: Array.of(
        { cmd: 'checkSpelling', label: 'Правописание', icon: 'find', tall: true },
        { stack: Array.of(
            { cmd: 'openThesaurus', label: 'Тезаурус', icon: 'toc' },
            { cmd: 'showWordStats', label: 'Статистика', icon: 'chart' }
        )},
        { cmd: 'readAloud', label: 'Прочитать вслух', icon: 'speaker', tall: true }
    )},
    { title: 'Язык', items: Array.of(
        { cmd: 'translateSelection', label: 'Перевод', icon: 'globe', tall: true },
        { cmd: 'setDocLang', label: 'Язык', icon: 'globe', tall: true }
    )},
    { title: 'Примечания', items: Array.of(
        { cmd: 'addComment', label: 'Создать', icon: 'comment', tall: true },
        { stack: Array.of(
            { cmd: 'prevComment', label: 'Предыдущее', icon: 'outdent' },
            { cmd: 'nextComment', label: 'Следующее', icon: 'indent' },
            { cmd: 'deleteAllComments', label: 'Удалить все', icon: 'close' }
        )}
    )},
    { title: 'Запись исправлений и сравнение', items: Array.of(
        { cmd: 'toggleTrackChanges', label: 'Запись испр.', icon: 'track', tall: true },
        { stack: Array.of(
            { cmd: 'acceptAllChanges', label: 'Принять все', icon: 'check' },
            { cmd: 'rejectAllChanges', label: 'Отклонить все', icon: 'close' }
        )},
        { cmd: 'showWordStats', label: 'Сравнить', icon: 'compare', tall: true }
    )},
    { title: 'Защита', items: Array.of(
        { cmd: 'protectReadOnly', label: 'Защитить', icon: 'lock', tall: true, menu: 'protectMenu' }
    )}
);

Object.assign(window.AEGIS_CMD_HANDLERS, {
    checkSpelling() {
        const paper = window.AEGIS_RIBBON_CMD.getPaper();
        if (!paper) return;
        const next = paper.dataset.spell !== 'off';
        paper.dataset.spell = next ? 'off' : 'on';
        paper.querySelectorAll('.a4-page-card').forEach(pg => pg.setAttribute('spellcheck', String(!next)));
        alert(next ? 'Проверка орфографии отключена.' : 'Проверка орфографии включена.');
    },
    openThesaurus() {
        const word = (window.getSelection()?.toString() || '').trim();
        const dict = { 'важный': 'значимый, существенный, ключевой', 'хороший': 'качественный, эффективный, удачный', 'сделать': 'выполнить, реализовать, создать', 'быстрый': 'оперативный, стремительный, скорый' };
        alert(word ? 'Синонимы для «' + word + '»:\n' + (dict[word.toLowerCase()] || 'Выделите другое слово или попросите ИИ-ассистента справа.') : 'Выделите слово в тексте перед нажатием «Тезаурус».');
    },
    showWordStats() {
        const txt = (window.AEGIS_RIBBON_CMD.getPaper()?.innerText || '').trim();
        const words = txt ? txt.split(/\s+/).length : 0;
        const noSpaces = txt.replace(/\s+/g, '').length;
        const pages = window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.a4-page-card').length || 1;
        alert('Статистика документа:\n• Страниц: ' + pages + '\n• Слов: ' + words + '\n• Знаков (с пробелами): ' + txt.length + '\n• Знаков (без пробелов): ' + noSpaces);
    },
    readAloud() {
        if (!('speechSynthesis' in window)) return;
        window.speechSynthesis.cancel();
        const txt = (window.getSelection()?.toString() || window.AEGIS_RIBBON_CMD.getPaper()?.innerText || '').trim().slice(0, 1500);
        if (txt) window.speechSynthesis.speak(new SpeechSynthesisUtterance(txt));
    },
    translateSelection() {
        const txt = (window.getSelection()?.toString() || '').trim();
        this.triggerAiPrompt?.(txt ? 'Переведи этот фрагмент на английский: "' + txt + '"' : 'Переведи последний абзац документа на английский');
    },
    setDocLang() { alert('Язык проверки правописания: Русский (Россия) / English (US).'); },
    addComment() {
        const note = prompt('Текст примечания рецензента:');
        if (!note) return;
        if (!window.AEGIS_RIBBON_CMD.wrapSelectionWithSpan({ backgroundColor: 'rgba(250,204,21,0.35)', borderBottom: '2px solid #EAB308' })) {
            window.AEGIS_RIBBON_CMD.insertHtmlAtCursor('<span class="aegis-inline-comment" title="Примечание: ' + note + '">[💬 ' + note + ']</span>');
        } else {
            const el = window.getSelection()?.anchorNode?.parentElement;
            if (el) { el.classList.add('aegis-inline-comment'); el.title = 'Примечание: ' + note; }
        }
    },
    prevComment() { document.querySelector('.aegis-inline-comment')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); },
    nextComment() { Array.from(document.querySelectorAll('.aegis-inline-comment')).at(-1)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); },
    deleteAllComments() { window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.aegis-inline-comment').forEach(c => c.replaceWith(document.createTextNode(c.textContent))); },
    toggleTrackChanges() {
        window.AEGIS_RIBBON_CMD.trackChangesActive = !window.AEGIS_RIBBON_CMD.trackChangesActive;
        document.querySelector('[data-tip="toggleTrackChanges"]')?.classList.toggle('is-toggled', window.AEGIS_RIBBON_CMD.trackChangesActive);
    },
    acceptAllChanges() { window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.aegis-tracked-ins').forEach(sp => sp.replaceWith(document.createTextNode(sp.textContent))); },
    rejectAllChanges() { window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.aegis-tracked-ins').forEach(sp => sp.remove()); },
    protectReadOnly() { window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.a4-page-card').forEach(pg => pg.contentEditable = 'false'); window.AEGIS_RIBBON_UI?.syncLocks?.({ readOnly: true }); },
    protectTrackOnly() { this.protectOff(); window.AEGIS_RIBBON_CMD.trackChangesActive = true; },
    protectOff() { window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.a4-page-card').forEach(pg => pg.contentEditable = 'true'); window.AEGIS_RIBBON_UI?.syncLocks?.({ readOnly: false }); }
});
