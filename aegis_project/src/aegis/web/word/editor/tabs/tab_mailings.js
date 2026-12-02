// ==========================================================================
// WORD/TABS/TAB_MAILINGS.JS — ВКЛАДКА «РАССЫЛКИ»: СЛИЯНИЕ, ПОЛЯ И КОНВЕРТЫ
// ==========================================================================

window.AEGIS_RIBBON_SCHEMA = window.AEGIS_RIBBON_SCHEMA || {};
window.AEGIS_RIBBON_MENUS = window.AEGIS_RIBBON_MENUS || {};
window.AEGIS_CMD_HANDLERS = window.AEGIS_CMD_HANDLERS || {};

window.AEGIS_RIBBON_MENUS.mailFieldsMenu = Array.of(
    { label: '«Имя»', cmd: 'mailField_FirstName' },
    { label: '«Фамилия»', cmd: 'mailField_LastName' },
    { label: '«Компания»', cmd: 'mailField_Company' },
    { label: '«Должность»', cmd: 'mailField_Title' },
    { label: '«Email»', cmd: 'mailField_Email' }
);

window.AEGIS_RIBBON_SCHEMA.mailings = Array.of(
    { title: 'Создать', items: Array.of(
        { cmd: 'mailCreateEnvelope', label: 'Конверты', icon: 'mail', tall: true },
        { cmd: 'mailCreateLabel', label: 'Наклейки', icon: 'textBox', tall: true }
    )},
    { title: 'Начало слияния', items: Array.of(
        { cmd: 'mailStartMerge', label: 'Начать слияние', icon: 'mail', tall: true },
        { cmd: 'mailSelectRecipients', label: 'Выбрать получателей', icon: 'toc', tall: true },
        { cmd: 'mailSelectRecipients', label: 'Список получателей', icon: 'track', tall: true }
    )},
    { title: 'Составление документа и вставка полей', items: Array.of(
        { cmd: 'mailAddressBlock', label: 'Блок адреса', icon: 'textBox', tall: true },
        { cmd: 'mailGreetingLine', label: 'Приветствие', icon: 'comment', tall: true },
        { cmd: 'mailField_FirstName', label: 'Поле слияния', icon: 'link', tall: true, menu: 'mailFieldsMenu' },
        { stack: Array.of(
            { cmd: 'mailHighlightFields', label: 'Выделить поля', icon: 'star' },
            { cmd: 'mailInsertRule', label: 'Правила слияния', icon: 'sigma' },
            { cmd: 'mailPreviewToggle', label: 'Обновить наклейки', icon: 'rotate' }
        )}
    )},
    { title: 'Просмотр результатов', items: Array.of(
        { cmd: 'mailPreviewToggle', label: 'Просмотр рез.', icon: 'find', tall: true },
        { stack: Array.of(
            { cmd: 'openFind', label: 'Найти получателя', icon: 'find' },
            { cmd: 'checkSpelling', label: 'Поиск ошибок', icon: 'check' }
        )}
    )},
    { title: 'Завершение', items: Array.of(
        { cmd: 'mailFinishMerge', label: 'Найти и объединить', icon: 'page', tall: true }
    )}
);

Object.assign(window.AEGIS_CMD_HANDLERS, {
    mailCreateEnvelope() {
        window.AEGIS_RIBBON_CMD.insertHtmlAtCursor('<div class="aegis-shape-box" contenteditable="true" style="border:1.5px solid #52525B;padding:18px;margin:12px auto;max-width:520px;background:#FAFAFA;"><div style="font-size:10pt;color:#52525B;">От кого: A.E.G.I.S. Workspace</div><div style="margin-top:32px;margin-left:160px;font-size:11pt;"><b>Кому:</b> «Имя» «Фамилия»<br>«Компания»</div></div><p><br></p>');
    },
    mailCreateLabel() { this.mailCreateEnvelope(); },
    mailStartMerge() { alert('Режим слияния писем активирован. Вставляйте поля слияния («Имя», «Компания») в документ.'); },
    mailSelectRecipients() {
        const list = prompt('Получатели через точку с запятой (Имя Фамилия, Компания):', 'Алексей Смирнов, ТехноЛаб; Мария Волкова, Вектор');
        if (list) localStorage.setItem('aegis_mail_recipients', list);
    },
    mailAddressBlock() { window.AEGIS_RIBBON_CMD.insertHtmlAtCursor('<p>«Имя» «Фамилия»<br>«Должность», «Компания»</p>'); },
    mailGreetingLine() { window.AEGIS_RIBBON_CMD.insertHtmlAtCursor('<p>Уважаемый(ая) «Имя» «Фамилия»!</p>'); },
    mailHighlightFields() { window.AEGIS_RIBBON_CMD.getPaper()?.classList.toggle('highlight-merge-fields'); },
    mailInsertRule() { window.AEGIS_RIBBON_CMD.insertHtmlAtCursor('<span style="background:rgba(139,92,246,0.18);padding:0 4px;border-radius:3px;">{IF «Компания» != "" "Представитель «Компания»" "Частное лицо"}</span>&nbsp;'); },
    mailPreviewToggle() {
        const raw = localStorage.getItem('aegis_mail_recipients') || 'Иван Петров, A.E.G.I.S. Corp';
        const first = raw.split(';').at(0).split(',');
        const paper = window.AEGIS_RIBBON_CMD.getPaper();
        if (paper) paper.innerHTML = paper.innerHTML.replace(/«Имя»/g, (first.at(0) || 'Иван').trim()).replace(/«Компания»/g, (first.at(1) || 'Компания').trim());
    },
    mailFinishMerge() { this.mailPreviewToggle(); alert('Слияние выполнено для выбранного получателя.'); }
});
