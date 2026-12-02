// ==========================================================================
// WORD/TABS/TAB_DESIGN.JS — ВКЛАДКА «КОНСТРУКТОР»: ТЕМЫ, ПОДЛОЖКИ И ФОН
// ==========================================================================

window.AEGIS_RIBBON_SCHEMA = window.AEGIS_RIBBON_SCHEMA || {};
window.AEGIS_RIBBON_MENUS = window.AEGIS_RIBBON_MENUS || {};
window.AEGIS_CMD_HANDLERS = window.AEGIS_CMD_HANDLERS || {};

window.AEGIS_RIBBON_MENUS.watermark = Array.of(
    { label: 'Подложка: ЧЕРНОВИК', cmd: 'wmDraft' },
    { label: 'Подложка: КОНФИДЕНЦИАЛЬНО', cmd: 'wmSecret' },
    { label: 'Настроить подложку...', cmd: 'dlgWatermark' },
    { label: 'Удалить подложку', cmd: 'wmRemove' }
);

window.AEGIS_RIBBON_SCHEMA.design = Array.of(
    { title: 'Форматирование документа', items: Array.of(
        { cmd: 'applyClassicTheme', label: 'Темы', icon: 'layers', tall: true },
        { themeGallery: true },
        { stack: Array.of(
            { colorBtn: 'fore', label: 'Цвета', barColor: '#2F5496' },
            { cmd: 'applyModernStyle', label: 'Шрифты', icon: 'textBox' },
            { cmd: 'resetSpacing', label: 'Интервал абзацев', icon: 'spacing' }
        )},
        { stack: Array.of(
            { cmd: 'applyAcademicTheme', label: 'Эффекты', icon: 'star' },
            { cmd: 'applyClassicTheme', label: 'По умолчанию', icon: 'check' }
        )}
    )},
    { title: 'Фон страницы', items: Array.of(
        { cmd: 'dlgWatermark', label: 'Подложка', icon: 'page', tall: true, menu: 'watermark' },
        { colorBtn: 'pageBg', label: 'Цвет стр.', barColor: '#FFFFFF' },
        { cmd: 'togglePageBorder', label: 'Границы страниц', icon: 'border', tall: true }
    )}
);

Object.assign(window.AEGIS_CMD_HANDLERS, {
    applyClassicTheme() {
        window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.a4-page-card').forEach(pg => {
            pg.style.fontFamily = '"Times New Roman", serif'; pg.style.fontSize = '12pt'; pg.style.lineHeight = '1.15';
        });
    },
    applyModernStyle() {
        window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.a4-page-card').forEach(pg => {
            pg.style.fontFamily = '"Calibri", "Segoe UI", sans-serif'; pg.style.fontSize = '11pt'; pg.style.lineHeight = '1.15';
        });
    },
    applyAcademicTheme() {
        window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.a4-page-card').forEach(pg => {
            pg.style.fontFamily = '"Georgia", serif'; pg.style.fontSize = '12pt'; pg.style.lineHeight = '1.4';
        });
    },
    applyMinimalTheme() {
        window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.a4-page-card').forEach(pg => {
            pg.style.fontFamily = '"Segoe UI", sans-serif'; pg.style.fontSize = '11pt'; pg.style.lineHeight = '1.3'; pg.style.backgroundColor = '#F8FAFC';
        });
    },
    pageBgColor(hex) { window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.a4-page-card').forEach(pg => pg.style.backgroundColor = hex); },
    wmDraft() {
        this.wmRemove();
        window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.a4-page-card').forEach(pg => pg.insertAdjacentHTML('afterbegin', '<div class="aegis-watermark-overlay" contenteditable="false">ЧЕРНОВИК</div>'));
    },
    wmSecret() {
        this.wmRemove();
        window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.a4-page-card').forEach(pg => pg.insertAdjacentHTML('afterbegin', '<div class="aegis-watermark-overlay" contenteditable="false">КОНФИДЕНЦИАЛЬНО</div>'));
    },
    applyCustomWatermark({ text, angle, color, opacity }) {
        this.wmRemove();
        window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.a4-page-card').forEach(pg => pg.insertAdjacentHTML('afterbegin', '<div class="aegis-watermark-overlay" contenteditable="false" style="transform:translate(-50%,-50%) rotate(' + angle + 'deg);color:' + color + ';opacity:' + opacity + ';">' + (text || 'ОБРАЗЕЦ') + '</div>'));
    },
    wmRemove() { window.AEGIS_RIBBON_CMD.getPaper()?.querySelectorAll('.aegis-watermark-overlay').forEach(el => el.remove()); },
    togglePageBorder() { window.AEGIS_RIBBON_CMD.getPaper()?.classList.toggle('has-page-border'); },
    toggleDarkPaper() { window.AEGIS_RIBBON_CMD.getPaper()?.classList.toggle('dark-paper-mode'); }
});