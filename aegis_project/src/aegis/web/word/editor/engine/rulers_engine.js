// ==========================================================================
// WORD/ENGINE/RULERS_ENGINE.JS — ДВИЖОК ЛИНЕЕК ПО АРХИТЕКТУРЕ ONLYOFFICE RULERS.JS
// ==========================================================================

window.AEGIS_TAB_STOPS = Array.of();
window.AEGIS_ACTIVE_TAB_TYPE = 'left';

window.getActiveLineTabStops = function() {
    const blk = window.AEGIS_RIBBON_CMD?.getActiveBlock?.();
    if (!blk) return Array.of();
    try { return JSON.parse(blk.dataset.tabStops || '[]'); } catch (e) { return Array.of(); }
};

window.saveActiveLineTabStops = function(stops) {
    const blocks = window.AEGIS_RIBBON_CMD?.getSelectedBlocks?.() || Array.of();
    const single = window.AEGIS_RIBBON_CMD?.getActiveBlock?.();
    const targets = blocks.length ? blocks : (single ? Array.of(single) : Array.of());
    const json = JSON.stringify(stops);
    targets.forEach(b => {
        if (stops.length) b.dataset.tabStops = json;
        else delete b.dataset.tabStops;
    });
    window.AEGIS_TAB_STOPS = stops;
};

window.getActiveAegisPage = function() {
    const paper = document.getElementById('a4PaperSheet');
    if (!paper) return null;
    const pages = Array.from(paper.querySelectorAll('.a4-page-card'));
    if (!pages.length) return null;
    const sel = window.getSelection();
    if (sel && sel.anchorNode && paper.contains(sel.anchorNode)) {
        const el = sel.anchorNode.nodeType === 3 ? sel.anchorNode.parentElement : sel.anchorNode;
        const p = el?.closest('.a4-page-card');
        if (p) {
            const r = p.getBoundingClientRect();
            if (r.bottom > 60 && r.top < window.innerHeight - 28) return p;
        }
    }
    const vp = document.getElementById('docCanvasViewport');
    const vpRect = vp ? vp.getBoundingClientRect() : { top: 140, height: window.innerHeight };
    const midY = vpRect.top + Math.min(260, vpRect.height * 0.35);
    let best = pages.at(0), bestDist = Infinity;
    pages.forEach(pg => {
        const r = pg.getBoundingClientRect();
        const dist = (midY >= r.top && midY <= r.bottom) ? 0 : Math.min(Math.abs(r.top - midY), Math.abs(r.bottom - midY));
        if (dist < bestDist) { bestDist = dist; best = pg; }
    });
    return best;
};
window.initInteractiveWordRuler = function() {
    const ruler = document.getElementById('aegisWordRuler');
    if (!ruler) return;
    const tabTypes = Array.of(
        { id: 'left', glyph: '∟', title: 'Табуляция по левому краю' },
        { id: 'center', glyph: '⊥', title: 'Табуляция по центру' },
        { id: 'right', glyph: '⅃', title: 'Табуляция по правому краю' }
    );
    let tabIdx = 0;
    const cmToPx = 37.795;
    let padL = 113, padR = 56, padT = 75, padB = 75;
    let isDraggingRuler = false;

    const simpleClick = { x: -1, y: -1, isSimple: false };
    const modeBtn = document.getElementById('rulerCornerTabBtn');
    if (modeBtn) {
        modeBtn.textContent = tabTypes.at(0).glyph;
        modeBtn.title = tabTypes.at(0).title;
        modeBtn.onclick = (e) => {
            e.stopPropagation();
            tabIdx = (tabIdx + 1) % tabTypes.length;
            window.AEGIS_ACTIVE_TAB_TYPE = tabTypes.at(tabIdx).id;
            modeBtn.textContent = tabTypes.at(tabIdx).glyph;
            modeBtn.title = tabTypes.at(tabIdx).title;
        };
    }

    ruler.innerHTML = '';
    const track = Object.assign(document.createElement('div'), { className: 'ruler-track' });
    ruler.appendChild(track);
    let state = { first: 0, left: 0, right: 0 };

    track.addEventListener('mousedown', (e) => {
        if (e.target !== track || isDraggingRuler) { simpleClick.isSimple = false; return; }
        simpleClick.x = e.clientX;
        simpleClick.y = e.clientY;
        simpleClick.isSimple = true;
    });
    track.addEventListener('mousemove', (e) => {
        if (simpleClick.isSimple && (Math.abs(e.clientX - simpleClick.x) > 2 || Math.abs(e.clientY - simpleClick.y) > 2)) {
            simpleClick.isSimple = false;
        }
    });

    const syncRulersToPage = () => {
        if (isDraggingRuler) return;
        const paper = document.getElementById('a4PaperSheet');
        const page = window.getActiveAegisPage();
        if (!page || !paper) return;

        const allPages = Array.from(paper.querySelectorAll('.a4-page-card'));
        const pInfo = document.getElementById('wbsPageInfo');
        if (pInfo) pInfo.textContent = 'Страница ' + (allPages.indexOf(page) + 1) + ' из ' + allPages.length;

        const zoom = (window.AEGIS_RIBBON_CMD?.zoomLevel || 100) / 100;
        const pageRect = page.getBoundingClientRect();
        const hCenter = document.querySelector('.word-hruler-center');
        const hCenterRect = hCenter ? hCenter.getBoundingClientRect() : { left: 0 };

        const trackW = Math.round(pageRect.width) || Math.round(794 * zoom);
        const trackH = Math.round(pageRect.height) || Math.round(1123 * zoom);
        const zCm = cmToPx * zoom;
        const isDrawQuarter = (zCm / 4) > 7;
        const leftEdge = Math.round(padL * zoom);
        const rightEdge = Math.max(leftEdge + 60, trackW - Math.round(padR * zoom));
        const workW = rightEdge - leftEdge;

        ruler.style.left = Math.round(pageRect.left - hCenterRect.left) + 'px';
        ruler.style.width = trackW + 'px';
        track.innerHTML = '';
        track.append(
            Object.assign(document.createElement('div'), { className: 'ruler-margin-shade', style: 'left:0;width:' + leftEdge + 'px;' }),
            Object.assign(document.createElement('div'), { className: 'ruler-margin-shade', style: 'left:' + rightEdge + 'px;width:' + (trackW - rightEdge) + 'px;' })
        );

        for (let mm = -100; mm <= 240; mm += 2.5) {
            const x = leftEdge + (mm / 10) * zCm;
            if (x < 6 || x > trackW - 4) continue;
            const isCm = Math.abs(mm % 10) < 0.01;
            const isHalf = !isCm && Math.abs(mm % 5) < 0.01;
            if (isCm) {
                const cm = Math.abs(Math.round(mm / 10));
                if (cm > 0 && (zoom >= 0.7 || cm % 2 === 0)) track.appendChild(Object.assign(document.createElement('span'), { className: 'ruler-tick-lbl', textContent: String(cm), style: 'left:' + x + 'px;' }));
            } else if (isHalf || isDrawQuarter) {
                track.appendChild(Object.assign(document.createElement('div'), { className: 'ruler-tick-mark' + (isHalf ? ' is-half' : ''), style: 'left:' + x + 'px;' }));
            }
        }

        const edgeL = Object.assign(document.createElement('div'), { className: 'ruler-margin-edge', style: 'left:' + leftEdge + 'px;', title: 'Левое поле страницы' });
        const edgeR = Object.assign(document.createElement('div'), { className: 'ruler-margin-edge', style: 'left:' + rightEdge + 'px;', title: 'Правое поле страницы' });
        track.append(edgeL, edgeR);

        const svgDown = '<svg viewBox="0 0 9 7"><path d="M0 0h9v3L4.5 7 0 3z"/></svg>';
        const svgUp = '<svg viewBox="0 0 9 7"><path d="M4.5 0L9 4v3H0V4z"/></svg>';
        const svgBox = '<svg viewBox="0 0 9 5"><rect x="0" y="0" width="9" height="5" rx="0.5"/></svg>';
        const mkH = (cls, svg, tip) => Object.assign(document.createElement('div'), { className: 'ruler-handle ' + cls, innerHTML: svg, title: tip });
        const hFirst = mkH('ruler-handle-first', svgDown, 'Отступ первой строки');
        const hHang = mkH('ruler-handle-hang', svgUp, 'Выступ');
        const hLeft = mkH('ruler-handle-left', svgBox, 'Отступ слева');
        const hRight = mkH('ruler-handle-right', svgUp, 'Отступ справа');
        track.append(hFirst, hHang, hLeft, hRight);

        const getFirstCharScreenX = (el) => {
            const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
            let n;
            while ((n = w.nextNode())) {
                if (n.nodeValue.trim().length > 0) {
                    const r = document.createRange();
                    r.setStart(n, 0);
                    r.setEnd(n, 1);
                    return r.getBoundingClientRect().left;
                }
            }
            return el.getBoundingClientRect().left;
        };

        const posHandles = () => {
            hFirst.style.left = (leftEdge + (state.left + state.first) * zoom) + 'px';
            hHang.style.left = (leftEdge + state.left * zoom) + 'px';
            hLeft.style.left = (leftEdge + state.left * zoom) + 'px';
            hRight.style.left = (leftEdge + workW - state.right * zoom) + 'px';
        };
        posHandles();

        const bindHDrag = (el, kind) => {
            el.onmousedown = (e) => {
                e.stopPropagation(); e.preventDefault();
                simpleClick.isSimple = false;
                isDraggingRuler = true;
                const startX = e.clientX, init = { ...state, padL, padR };
                const dragTargets = window.AEGIS_RIBBON_CMD?.getSelectedBlocks?.() || Array.of();
                const guide = Object.assign(document.createElement('div'), { className: 'ruler-guide-line' });
                const syncGuide = () => {
                    const trLeft = track.getBoundingClientRect().left;
                    const gx = kind === 'marginL' ? leftEdge : (kind === 'marginR' ? rightEdge : (kind === 'right' ? (leftEdge + workW - state.right * zoom) : (kind === 'first' ? (leftEdge + (state.left + state.first) * zoom - 6) : (leftEdge + state.left * zoom - 6))));
                    guide.style.left = Math.round(trLeft + gx) + 'px';
                };

                syncGuide();
                document.body.appendChild(guide);
                el.classList.add('is-dragging');
                const onMove = (ev) => {
                    const dx = (ev.clientX - startX) / zoom;
                    if (kind === 'marginL') { padL = Math.max(38, Math.min(260, init.padL + dx)); document.querySelectorAll('#a4PaperSheet .a4-page-card').forEach(p => p.style.paddingLeft = 'calc(' + padL + 'px * var(--page-zoom))'); }
                    else if (kind === 'marginR') { padR = Math.max(20, Math.min(220, init.padR - dx)); document.querySelectorAll('#a4PaperSheet .a4-page-card').forEach(p => p.style.paddingRight = 'calc(' + padR + 'px * var(--page-zoom))'); }
                    else {
                        const stepH = 4;
                        const snapH = (v) => ev.altKey ? v : Math.round(v / stepH) * stepH;
                        const minL = -(padL - 8), maxL = (workW / zoom) - 20, minR = -(padR - 8), maxR = (workW / zoom) - 20;
                        if (kind === 'first') state.first = Math.max(minL - init.left, Math.min(maxL - init.left, snapH(init.first + dx)));
                        else if (kind === 'left') { state.left = Math.max(minL, Math.min(maxL, snapH(init.left + dx))); if (Math.abs(state.first) < stepH) state.first = 0; }
                        else if (kind === 'hang') { state.left = Math.max(minL, Math.min(maxL, snapH(init.left + dx))); state.first = init.first - (state.left - init.left); }
                        else if (kind === 'right') state.right = Math.max(minR, Math.min(maxR, snapH(init.right - dx)));
                        posHandles();
                        dragTargets.forEach(blk => {
                            if (!blk || blk.id === 'a4PaperSheet' || blk.classList.contains('a4-page-card')) return;
                            const li = blk.tagName === 'LI' ? blk : blk.closest('li');
                            if (li) {
                                const ol = li.closest('ol, ul');
                                if (ol) { ol.style.paddingLeft = '0px'; ol.style.marginLeft = '0px'; }
                                li.style.listStylePosition = 'inside';
                                li.style.paddingLeft = '0px';
                                const leftPx = Math.round(state.left);
                                const firstPx = Math.round(state.first);
                                li.style.marginLeft = leftPx + 'px';
                                li.style.textIndent = firstPx + 'px';
                                li.style.marginRight = Math.round(state.right) + 'px';

                                let stops = [];
                                try { stops = JSON.parse(li.dataset.tabStops || '[]'); } catch (err) {}
                                let gap = li.querySelector(':scope > .aegis-li-tab-gap');
                                const markerEnd = padL + leftPx + firstPx + 14;
                                const jumpStep = Math.round(cmToPx * 1.0);
                                let targetX = stops.length > 0 ? Math.round(stops.at(0).x) : (padL + leftPx + jumpStep);
                                if (targetX <= markerEnd + 1) {
                                    targetX = padL + Math.ceil((markerEnd + 2 - padL) / jumpStep) * jumpStep;
                                }
                                const nextW = Math.max(0, targetX - markerEnd);
                                if (nextW > 0) {
                                    if (!gap) {
                                        gap = Object.assign(document.createElement('span'), { className: 'aegis-li-tab-gap', contentEditable: 'false' });
                                        gap.style.display = 'inline-block';
                                        li.insertBefore(gap, li.firstChild);
                                    }
                                    if (gap.style.width !== nextW + 'px') gap.style.width = nextW + 'px';
                                } else if (gap) {
                                    gap.remove();
                                }
                            } else {
                                blk.style.display = 'block';
                                blk.style.paddingLeft = '0';
                                blk.style.marginLeft = Math.round(state.left) + 'px';
                                blk.style.textIndent = Math.round(state.first) + 'px';
                                blk.style.marginRight = Math.round(state.right) + 'px';
                            }
                        });
                    }
                    syncGuide();
                };

                const onUp = () => {
                    isDraggingRuler = false;
                    el.classList.remove('is-dragging'); guide.remove();
                    document.removeEventListener('mousemove', onMove); document.removeEventListener('mouseup', onUp);
                    syncRulersToPage();
                    window.AEGIS_RIBBON_CMD?.commit?.();
                };
                document.addEventListener('mousemove', onMove); document.addEventListener('mouseup', onUp);
            };
        };
        bindHDrag(edgeL, 'marginL'); bindHDrag(edgeR, 'marginR');
        bindHDrag(hFirst, 'first'); bindHDrag(hHang, 'hang'); bindHDrag(hLeft, 'left'); bindHDrag(hRight, 'right');
        const snapStep = cmToPx * 0.25;
        const snapX = (rawX) => padL + Math.round((rawX - padL) / snapStep) * snapStep;
        const lineStops = window.getActiveLineTabStops();
        window.AEGIS_TAB_STOPS = lineStops;

        const applyListTabOffset = (tabX) => {
            const blocks = window.AEGIS_RIBBON_CMD?.getSelectedBlocks?.() || Array.of();
            const single = window.AEGIS_RIBBON_CMD?.getActiveBlock?.();
            const targets = blocks.length ? blocks : (single ? Array.of(single) : Array.of());
            targets.forEach(blk => {
                const li = blk?.closest ? blk.closest('li') : null;
                if (!li || li.textContent.trim().length === 0) return;
                const ol = li.closest('ol, ul');
                if (ol) { ol.style.paddingLeft = '0'; ol.style.marginLeft = '0'; }
                li.style.listStylePosition = 'inside';
                li.style.paddingLeft = '0';
                li.style.marginLeft = (state.left / cmToPx).toFixed(2) + 'cm';
                li.style.textIndent = (state.first / cmToPx).toFixed(2) + 'cm';
                let gap = li.querySelector(':scope > .aegis-li-tab-gap');
                if (tabX === null) {
                    gap?.remove();
                    return;
                }
                const markerEnd = padL + state.left + state.first + 14;
                const clampedX = Math.max(markerEnd, Math.min(794 - padR - 40, tabX));
                if (!gap) {
                    gap = Object.assign(document.createElement('span'), { className: 'aegis-li-tab-gap', contentEditable: 'false' });
                    gap.style.display = 'inline-block';
                    li.insertBefore(gap, li.firstChild);
                }
                gap.style.width = Math.max(0, Math.round(clampedX - markerEnd)) + 'px';
            });
        };

        lineStops.sort((a, b) => a.x - b.x).forEach((ts, idx) => {
            const glyph = tabTypes.find(t => t.id === ts.type)?.glyph || '∟';
            const el = Object.assign(document.createElement('div'), { className: 'ruler-tab-stop', textContent: glyph, title: 'Табуляция (тяните вниз для удаления)' });
            el.style.left = (ts.x * zoom) + 'px';
            el.onmousedown = (e) => {
                e.stopPropagation(); e.preventDefault();
                simpleClick.isSimple = false;
                isDraggingRuler = true;
                const startX = e.clientX, startY = e.clientY, origX = ts.x;
                const guide = Object.assign(document.createElement('div'), { className: 'ruler-guide-line' });
                guide.style.left = Math.round(track.getBoundingClientRect().left + ts.x * zoom) + 'px';
                document.body.appendChild(guide);
                const onMove = (ev) => {
                    const raw = Math.max(padL, Math.min(794 - padR, origX + (ev.clientX - startX) / zoom));
                    ts.x = ev.altKey ? raw : snapX(raw);
                    el.style.left = (ts.x * zoom) + 'px';
                    guide.style.left = Math.round(track.getBoundingClientRect().left + ts.x * zoom) + 'px';
                    const dropOut = Math.abs(ev.clientY - startY) > 16;
                    el.style.opacity = dropOut ? '0.15' : '1';
                    guide.style.display = dropOut ? 'none' : 'block';
                    if (idx === 0) applyListTabOffset(dropOut ? null : ts.x);
                };
                const onUp = (ev) => {
                    isDraggingRuler = false;
                    guide.remove();
                    if (Math.abs(ev.clientY - startY) > 16) {
                        lineStops.splice(idx, 1);
                        if (idx === 0) applyListTabOffset(lineStops.length ? lineStops.at(0).x : null);
                    }
                    window.saveActiveLineTabStops(lineStops);
                    syncRulersToPage();
                    window.AEGIS_RIBBON_CMD?.commit?.();
                    document.removeEventListener('mousemove', onMove); document.removeEventListener('mouseup', onUp);
                };
                document.addEventListener('mousemove', onMove); document.addEventListener('mouseup', onUp);
            };
            track.appendChild(el);
        });

        track.onmouseup = (e) => {
            if (!simpleClick.isSimple || isDraggingRuler || e.target !== track) { simpleClick.isSimple = false; return; }
            simpleClick.isSimple = false;
            const rect = track.getBoundingClientRect();
            const relY = e.clientY - rect.top;
            if (relY < 8 || relY > 18) return;
            const raw = (e.clientX - rect.left) / zoom;
            if (raw < padL || raw > 794 - padR) return;
            const handlesX = Array.of(padL + state.left + state.first, padL + state.left, 794 - padR - state.right);
            if (handlesX.some(hx => Math.abs(raw - hx) < 16)) return;
            const x = snapX(raw);
            lineStops.push({ x, type: window.AEGIS_ACTIVE_TAB_TYPE });
            lineStops.sort((a, b) => a.x - b.x);
            if (lineStops.length === 1) applyListTabOffset(x);
            window.saveActiveLineTabStops(lineStops);
            syncRulersToPage();
            window.AEGIS_RIBBON_CMD?.commit?.();
        };

        const vRuler = document.getElementById('aegisVertRuler');
        if (vRuler) {
            const vRect = vRuler.getBoundingClientRect();
            vRuler.innerHTML = '';
            const vInner = Object.assign(document.createElement('div'), { className: 'vruler-inner' });
            vInner.style.top = Math.round(pageRect.top - vRect.top) + 'px';
            vInner.style.height = trackH + 'px';
            const topEdge = Math.round(padT * zoom), botEdge = trackH - Math.round(padB * zoom);
            vInner.append(
                Object.assign(document.createElement('div'), { className: 'vruler-shade', style: 'top:0;height:' + topEdge + 'px;' }),
                Object.assign(document.createElement('div'), { className: 'vruler-shade', style: 'top:' + botEdge + 'px;height:' + (trackH - botEdge) + 'px;' })
            );
            for (let mm = -30; mm <= 280; mm += 2.5) {
                const y = topEdge + (mm / 10) * zCm;
                if (y < 4 || y > trackH - 4) continue;
                const isCm = Math.abs(mm % 10) < 0.01;
                const isHalf = !isCm && Math.abs(mm % 5) < 0.01;
                if (isCm) {
                    const cm = Math.abs(Math.round(mm / 10));
                    if (cm > 0 && (zoom >= 0.7 || cm % 2 === 0)) vInner.appendChild(Object.assign(document.createElement('span'), { className: 'vruler-lbl', textContent: String(cm), style: 'top:' + y + 'px;' }));
                } else if (isHalf || isDrawQuarter) {
                    vInner.appendChild(Object.assign(document.createElement('div'), { className: 'vruler-tick' + (isHalf ? ' is-half' : ''), style: 'top:' + y + 'px;' }));
                }
            }
            const vEdgeT = Object.assign(document.createElement('div'), { className: 'vruler-edge', style: 'top:' + topEdge + 'px;', title: 'Верхнее поле страницы' });
            const vEdgeB = Object.assign(document.createElement('div'), { className: 'vruler-edge', style: 'top:' + botEdge + 'px;', title: 'Нижнее поле страницы' });
            vInner.append(vEdgeT, vEdgeB);
            const bindVDrag = (el, isTop) => {
                el.onmousedown = (e) => {
                    e.stopPropagation(); e.preventDefault();
                    isDraggingRuler = true;
                    const startY = e.clientY, initT = padT, initB = padB;
                    const hGuide = Object.assign(document.createElement('div'), { className: 'ruler-hguide-line' });
                    document.body.appendChild(hGuide);
                    const onMove = (ev) => {
                        const dy = (ev.clientY - startY) / zoom;
                        if (isTop) { padT = Math.max(20, Math.min(220, initT + dy)); document.querySelectorAll('#a4PaperSheet .a4-page-card').forEach(p => p.style.paddingTop = 'calc(' + padT + 'px * var(--page-zoom))'); }
                        else { padB = Math.max(20, Math.min(220, initB - dy)); document.querySelectorAll('#a4PaperSheet .a4-page-card').forEach(p => p.style.paddingBottom = 'calc(' + padB + 'px * var(--page-zoom))'); }
                        hGuide.style.top = ev.clientY + 'px';
                    };
                    const onUp = () => { isDraggingRuler = false; hGuide.remove(); document.removeEventListener('mousemove', onMove); document.removeEventListener('mouseup', onUp); syncRulersToPage(); window.AEGIS_RIBBON_CMD?.commit?.(); };
                    document.addEventListener('mousemove', onMove); document.addEventListener('mouseup', onUp);
                };
            };
            bindVDrag(vEdgeT, true); bindVDrag(vEdgeB, false);
            vRuler.appendChild(vInner);
        }
    };

    window.syncAegisRulers = syncRulersToPage;
    syncRulersToPage();
    document.getElementById('docCanvasViewport')?.addEventListener('scroll', syncRulersToPage);
    window.addEventListener('resize', syncRulersToPage);
    document.addEventListener('selectionchange', () => {
        if (isDraggingRuler) return;
        const blk = window.AEGIS_RIBBON_CMD?.getActiveBlock?.();
        const toPx = (v) => v ? (v.endsWith('cm') ? parseFloat(v) * cmToPx : parseFloat(v)) : 0;
        if (blk) {
            state.left = toPx(blk.style.marginLeft);
            state.first = toPx(blk.style.textIndent);
            state.right = toPx(blk.style.marginRight);
        } else {
            state.left = 0; state.first = 0; state.right = 0;
        }
        syncRulersToPage();
    });
};
