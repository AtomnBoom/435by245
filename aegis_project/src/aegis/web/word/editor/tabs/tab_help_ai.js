// ==========================================================================
// WORD/TABS/TAB_HELP_AI.JS — ВКЛАДКИ «СПРАВКА» И «ИИ-ИНСТРУМЕНТЫ»
// ==========================================================================

window.AEGIS_RIBBON_SCHEMA = window.AEGIS_RIBBON_SCHEMA || {};
window.AEGIS_CMD_HANDLERS = window.AEGIS_CMD_HANDLERS || {};

window.AEGIS_RIBBON_SCHEMA.help = Array.of(
    { title: 'Справка A.E.G.I.S.', items: Array.of(
        { cmd: 'showShortcutsHelp', label: 'Горячие клавиши', icon: 'help', tall: true },
        { cmd: 'showAboutEditor', label: 'О редакторе', icon: 'help', tall: true }
    )}
);

window.AEGIS_RIBBON_SCHEMA.aiTools = Array.of(
    { title: 'A.E.G.I.S. ИИ-Инструменты', items: Array.of(
        { cmd: 'aiRewrite', label: 'Улучшить стиль', icon: 'ai', tall: true },
        { cmd: 'aiSummarize', label: 'Краткое резюме', icon: 'ai', tall: true },
        { cmd: 'aiGenerateChapters', label: 'Разбить на главы', icon: 'ai', tall: true },
        { cmd: 'aiFixGost', label: 'Выровнять структуру', icon: 'ai', tall: true }
    )}
);

Object.assign(window.AEGIS_CMD_HANDLERS, {
    showShortcutsHelp() {
        alert('Горячие клавиши A.E.G.I.S. DOCX:\n• Ctrl+Z / Ctrl+Y — Отменить / Повторить\n• Ctrl+B / I / U — Жирный / Курсив / Подчёркнутый\n• Ctrl+F / Ctrl+H — Найти / Заменить\n• Ctrl+S — Сохранить\n• Tab — Прыжок по меткам табуляции ∟ на линейке');
    },
    showAboutEditor() {
        alert('A.E.G.I.S. Document Studio — модульный текстовый процессор со стилями, двумя линейками, табуляцией, рецензированием и ИИ-ассистентом.');
    },
    triggerAiPrompt(promptText) {
        const inp = document.getElementById('docAiInput');
        const btn = document.getElementById('docAiSendBtn');
        if (inp && btn) { inp.value = promptText; btn.click(); }
    },
    aiRewrite() { this.triggerAiPrompt('Улучши стиль выделенного или последнего абзаца'); },
    aiSummarize() { this.triggerAiPrompt('Составь краткое резюме документа'); },
    aiGenerateChapters() { this.triggerAiPrompt('Разбей документ на главы и подпункты'); },
    aiFixGost() { this.triggerAiPrompt('Проверь и выровняй структуру всего документа'); }
});
