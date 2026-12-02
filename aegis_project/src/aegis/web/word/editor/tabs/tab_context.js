// ==========================================================================
// WORD/TABS/TAB_CONTEXT.JS — КОНТЕКСТНЫЕ ВКЛАДКИ ТАБЛИЦ И ОБЪЕКТОВ
// ==========================================================================

window.AEGIS_RIBBON_SCHEMA = window.AEGIS_RIBBON_SCHEMA || {};
window.AEGIS_CMD_HANDLERS = window.AEGIS_CMD_HANDLERS || {};

window.AEGIS_RIBBON_SCHEMA.tableTools = Array.of(
    { title: 'Строки и столбцы', items: Array.of(
        { cmd: 'tblAddRowAbove', label: '+ Строка сверху', icon: 'table', tall: true },
        { cmd: 'tblAddRowBelow', label: '+ Строка снизу', icon: 'table', tall: true },
        { cmd: 'tblAddColLeft', label: '+ Столбец слева', icon: 'table', tall: true },
        { cmd: 'tblAddColRight', label: '+ Столбец справа', icon: 'table', tall: true },
        { stack: Array.of(
            { cmd: 'tblDelRow', label: 'Удалить строку', icon: 'close' },
            { cmd: 'tblDelCol', label: 'Удалить столбец', icon: 'close' },
            { cmd: 'tblDelete', label: 'Удалить таблицу', icon: 'close' }
        )}
    )},
    { title: 'Стиль и формулы', items: Array.of(
        { cmd: 'tblHeaderStyle', label: 'Шапка таблицы', icon: 'border', tall: true },
        { cmd: 'tblBordersAll', label: 'Все границы', icon: 'border', tall: true },
        { cmd: 'tblSumColumn', label: 'Сумма столбца Σ', icon: 'sigma', tall: true }
    )}
);

window.AEGIS_RIBBON_SCHEMA.objectTools = Array.of(
    { title: 'Размер и обтекание', items: Array.of(
        { cmd: 'objWidth50', label: 'Ширина 50%', icon: 'image', tall: true },
        { cmd: 'objWidth100', label: 'Ширина 100%', icon: 'image', tall: true },
        { cmd: 'objAlignCenter', label: 'По центру', icon: 'alignC', tall: true },
        { cmd: 'objBorderToggle', label: 'Рамка объекта', icon: 'border', tall: true },
        { cmd: 'objRotate90', label: 'Повернуть 90°', icon: 'rotate', tall: true },
        { cmd: 'objDelete', label: 'Удалить объект', icon: 'close', tall: true }
    )}
);

Object.assign(window.AEGIS_CMD_HANDLERS, {
    getCtxTable() {
        const el = window.getSelection()?.anchorNode;
        const node = el?.nodeType === 3 ? el.parentElement : el;
        return { table: node?.closest('table'), row: node?.closest('tr'), cell: node?.closest('td, th') };
    },
    tblAddRowAbove() {
        const { table, row } = this.getCtxTable();
        if (!table || !row) return;
        const tr = table.insertRow(row.rowIndex);
        for (let i = 0; i < row.cells.length; i++) tr.insertCell().innerHTML = '<br>';
    },
    tblAddRowBelow() {
        const { table, row } = this.getCtxTable();
        if (!table || !row) return;
        const tr = table.insertRow(row.rowIndex + 1);
        for (let i = 0; i < row.cells.length; i++) tr.insertCell().innerHTML = '<br>';
    },
    tblAddColLeft() {
        const { table, cell } = this.getCtxTable();
        if (!table || !cell) return;
        const idx = cell.cellIndex;
        Array.from(table.rows).forEach(r => { r.insertCell(idx).innerHTML = '<br>'; });
    },
    tblAddColRight() {
        const { table, cell } = this.getCtxTable();
        if (!table || !cell) return;
        const idx = cell.cellIndex + 1;
        Array.from(table.rows).forEach((r, rIdx) => {
            const c = rIdx === 0 && r.parentElement.tagName === 'THEAD' ? document.createElement('th') : r.insertCell(idx);
            c.innerHTML = '<br>';
            if (c.tagName === 'TH') r.insertBefore(c, r.cells.item(idx) || null);
        });
    },
    tblDelRow() { const { table, row } = this.getCtxTable(); if (table && row && table.rows.length > 1) row.remove(); },
    tblDelCol() {
        const { table, cell } = this.getCtxTable();
        if (!table || !cell) return;
        const idx = cell.cellIndex;
        Array.from(table.rows).forEach(r => { if (r.cells.length > 1 && r.cells.item(idx)) r.deleteCell(idx); });
    },
    tblHeaderStyle() {
        const firstRow = this.getCtxTable().table?.rows.item(0);
        if (firstRow) Array.from(firstRow.cells).forEach(c => { c.style.background = '#E2E8F0'; c.style.fontWeight = '700'; });
    },
    tblBordersAll() { this.getCtxTable().table?.querySelectorAll('td, th').forEach(c => c.style.border = '1px solid #111111'); },
    tblSumColumn() {
        const { table, cell } = this.getCtxTable();
        if (!table || !cell) return;
        const colIdx = cell.cellIndex;
        let sum = 0;
        Array.from(table.rows).forEach(r => {
            const v = parseFloat((r.cells.item(colIdx)?.textContent || '').replace(',', '.'));
            if (!isNaN(v)) sum += v;
        });
        const tr = table.insertRow(-1);
        for (let i = 0; i < table.rows.item(0).cells.length; i++) {
            const td = tr.insertCell();
            td.innerHTML = i === colIdx ? '<b>Итого: ' + sum + '</b>' : '';
        }
    },
    tblDelete() { this.getCtxTable().table?.remove(); },

    getCtxObject() {
        const el = window.getSelection()?.anchorNode;
        const node = el?.nodeType === 3 ? el.parentElement : el;
        return node?.closest('.aegis-shape-box, .word-smartart-box, .word-chart-container') || node?.querySelector('img');
    },
    wrapInline() { const o = this.getCtxObject(); if (o) { o.style.float = 'none'; o.style.display = 'inline-block'; } },
    wrapCenter() { this.objAlignCenter(); },
    wrapLeft() { const o = this.getCtxObject(); if (o) { o.style.float = 'left'; o.style.margin = '4px 14px 8px 0'; } },
    wrapRight() { const o = this.getCtxObject(); if (o) { o.style.float = 'right'; o.style.margin = '4px 0 8px 14px'; } },
    objBringFront() { const o = this.getCtxObject(); if (o) { o.style.position = 'relative'; o.style.zIndex = '10'; } },
    objSendBack() { const o = this.getCtxObject(); if (o) { o.style.position = 'relative'; o.style.zIndex = '1'; } },
    objAlignLeft() { const o = this.getCtxObject(); if (o) { o.style.marginLeft = '0'; o.style.marginRight = 'auto'; } },
    objAlignCenter() { const o = this.getCtxObject(); if (o) { o.style.marginLeft = 'auto'; o.style.marginRight = 'auto'; o.style.textAlign = 'center'; } },
    objAlignRight() { const o = this.getCtxObject(); if (o) { o.style.marginLeft = 'auto'; o.style.marginRight = '0'; } },
    objWidth50() { const o = this.getCtxObject(); if (o) o.style.width = '50%'; },
    objWidth100() { const o = this.getCtxObject(); if (o) o.style.width = '100%'; },
    objBorderToggle() { const o = this.getCtxObject(); if (o) o.style.outline = o.style.outline ? '' : '2px solid #8B5CF6'; },
    objRotate90() { const o = this.getCtxObject(); if (!o) return; const cur = (Number(o.dataset.rot || 0) + 90) % 360; o.dataset.rot = String(cur); o.style.transform = 'rotate(' + cur + 'deg)'; },
    objDelete() { this.getCtxObject()?.remove(); }
});
