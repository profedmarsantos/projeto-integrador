(() => {
  'use strict';

  const names = ['Não atende', 'Parcial', 'Satisfatório', 'Pleno'];
  let record, step, root;
  const esc = value => App.esc(String(value ?? ''));
  const fmt = value => App.fmt(value);
  const isFinal = () => record.status === 'finalizada';
  const answer = index => record.respostas['q' + (index + 1)];
  const titles = () => [...Core.questions.map(q => q.title), 'Parecer qualitativo', 'Revisão'];
  const scores = () => Core.questions.map((_, i) => Core.score(record, i));
  const projectTitle = () => record.titulo.trim() || 'Projeto sem título';
  const points = (item, level) => fmt(item.weight * level / 100);

  function navigation() {
    const labels = titles();
    const results = scores();
    const complete = i => i < 6 ? results[i].complete : i === 6 && !!record.parecer.trim();
    return `<nav class="ed-nav panel" aria-label="Etapas da avaliação">
      <div class="eyebrow">Etapas da avaliação</div>
      <label class="ed-mobile-jump">Ir para a seção
        <select data-jump>${labels.map((t, i) => `<option value="${i}" ${i === step ? 'selected' : ''}>${i < 7 ? (i + 1) + '. ' : ''}${esc(t)}</option>`).join('')}</select>
      </label>
      <div class="ed-steps">${labels.map((t, i) => `<button type="button" data-step="${i}" ${i === step ? 'aria-current="step"' : ''}>
        <span class="ed-step-icon" data-marker="${i}" aria-hidden="true">${complete(i) ? '✓' : i === 7 ? 'Σ' : i + 1}</span><span>${esc(t)}</span></button>`).join('')}</div>
      <div class="ed-progress"><span data-progress></span><progress max="6" value="0" aria-label="Questões pontuadas concluídas"></progress></div>
    </nav>`;
  }

  function projectHeader() {
    return `<header class="ed-header"><button type="button" class="quiet ed-back" data-action="home">Meus projetos</button>
      <div class="eyebrow">Ficha de avaliação · ${isFinal() ? 'Finalizada' : 'Rascunho'}</div>
      <h1 data-title>${esc(projectTitle())}</h1>
      <div class="ed-meta"><span data-author>${esc(record.avaliador || 'Avaliador pendente')}</span><small data-storage></small></div>
      ${isFinal() ? '' : `<details class="ed-ident"><summary>Editar identificação</summary>
        <div class="ed-ident-fields"><label>Título do projeto<input data-field="titulo" value="${esc(record.titulo)}"></label>
        <label>Avaliador<input data-field="avaliador" value="${esc(record.avaliador)}"></label></div></details>`}
    </header>`;
  }

  function criterion(item) {
    const idx = Core.levels.indexOf(answer(step).niveis[item.id]);
    return `<section class="ed-item" data-item="${esc(item.id)}">
      <div class="ed-item-top"><span>Critério ${esc(item.id)}</span><span>Peso ${fmt(item.weight)}</span></div>
      <h3>${esc(item.label)}</h3>
      <div class="ed-value-row"><span data-selection></span><button type="button" class="quiet ed-clear" data-action="unset" aria-label="Desfazer seleção do critério ${esc(item.id)}">Desfazer</button></div>
      <div class="ed-scale">
        <div class="ed-rail"><input type="range" min="0" max="3" step="1" value="${Math.max(0,idx)}" data-range aria-label="Nível do critério ${esc(item.id)}: ${esc(item.label)}"></div>
        <div class="ed-options">${Core.levels.map((level, i) => `<button type="button" data-level="${i}" aria-label="${names[i]}, ${points(item,level)} pontos"><span>${names[i]}</span><b>${points(item,level)} pt</b></button>`).join('')}</div>
      </div>
    </section>`;
  }

  function paintCriterion(box, item) {
    const level = answer(step).niveis[item.id];
    const idx = Core.levels.indexOf(level);
    const valueText = idx < 0 ? 'Sem avaliação' : names[idx] + ' · ' + points(item, level) + ' pt';
    box.querySelector('[data-selection]').textContent = valueText;
    box.dataset.empty = String(idx < 0);
    box.querySelector('[data-action="unset"]').disabled = idx < 0;
    const slider = box.querySelector('[data-range]');
    slider.value = Math.max(0, idx);
    slider.style.setProperty('--fill', (Math.max(idx, 0) / 3 * 100) + '%');
    slider.setAttribute('aria-valuetext', valueText);
    box.querySelectorAll('[data-level]').forEach((btn, i) => btn.setAttribute('aria-pressed', String(idx === i)));
  }

  function question() {
    const q = Core.questions[step];
    return `<section class="ed-question panel">
      <div class="ed-section-head"><div class="eyebrow">Questão ${step + 1} de 7</div><h2>${esc(q.title)}</h2>
      <p>Arraste o marcador ou toque em um nível para pontuar.</p>
      <details class="ed-help"><summary>Consultar critério da ficha</summary><p>${esc(q.help)}</p></details></div>
      ${q.items.map(criterion).join('')}
      <div class="ed-notes"><label for="ed-observation">Observações</label><small data-note-hint></small>
      <textarea id="ed-observation" rows="3" data-field="observacoes" aria-describedby="ed-note-warning">${esc(answer(step).observacoes)}</textarea>
      <p class="ed-warning-text" id="ed-note-warning" data-note-warning></p></div>
      <div class="ed-summary-bar"><div><span data-score-label></span><strong data-score></strong></div>
        <div class="ed-right"><span data-result></span><small data-count></small></div></div>
      <button type="button" class="quiet ed-reset" data-action="clear">Limpar questão</button>
    </section>`;
  }

  function opinion() {
    return `<section class="ed-question panel"><div class="ed-section-head"><div class="eyebrow">Questão 7 de 7 · Sem pontuação</div>
      <h2>Parecer qualitativo</h2><p>Considere a relevância do projeto, sua aplicabilidade prática e a viabilidade de continuidade.</p></div>
      <div class="ed-notes"><label for="ed-opinion">Parecer do avaliador</label><small>Obrigatório para finalizar.</small>
      <textarea data-field="parecer" id="ed-opinion" rows="7">${esc(record.parecer)}</textarea></div></section>`;
  }

  function refreshStatus() {
    const all = scores();
    const count = all.filter(s => s.complete).length;
    root.querySelector('[data-storage]').textContent = document.getElementById('storage-status')?.textContent || '';
    root.querySelector('[data-progress]').textContent = count + ' de 6 questões pontuadas';
    root.querySelector('progress').value = count;
    root.querySelectorAll('[data-marker]').forEach(marker => {
      const i = Number(marker.dataset.marker);
      marker.textContent = (i < 6 && all[i].complete) || (i === 6 && record.parecer.trim()) ? '✓' : i === 7 ? 'Σ' : i + 1;
    });
    if (step >= 6) return;
    const score = all[step];
    const needsNote = score.complete && score.value <= 5;
    root.querySelector('[data-score-label]').textContent = score.complete ? 'Nota da questão' : 'Nota parcial';
    root.querySelector('[data-score]').textContent = fmt(score.value) + ' / 10';
    root.querySelector('[data-count]').textContent = score.count + ' de ' + Core.questions[step].items.length + ' avaliados';
    root.querySelector('[data-result]').textContent = score.complete ? Core.category(score.value) : 'Em andamento';
    root.querySelector('[data-note-hint]').textContent = needsNote ? 'Obrigatórias para esta nota.' : 'Opcional para notas acima de 5.';
    const missing = needsNote && !answer(step).observacoes.trim();
    root.querySelector('[data-note-warning]').textContent = missing ? 'Justifique a nota de até 5,0 para finalizar.' : '';
    root.querySelector('[data-field="observacoes"]').setAttribute('aria-invalid', String(missing));
  }

  function summaryQuestion(q, i) {
    const score = Core.score(record, i);
    const response = answer(i);
    const details = q.items.map(item => {
      const level = response.niveis[item.id];
      return `<li><span>${esc(item.label)}</span><b>${level == null ? 'Sem avaliação' : names[Core.levels.indexOf(level)] + ' · ' + points(item, level) + ' pt'}</b></li>`;
    }).join('');
    return `<section class="ed-review-q"><div class="ed-review-title"><h3>${i + 1}. ${esc(q.title)}</h3><strong>${fmt(score.value)} / 10</strong></div>
      <small>${score.complete ? Core.category(score.value) : 'Nota parcial'}</small>
      ${response.observacoes.trim() ? `<p class="ed-user-text">${esc(response.observacoes)}</p>` : ''}
      <details class="ed-help"><summary>Ver rubrica</summary><ul>${details}</ul></details></section>`;
  }

  function pending() {
    const issues = Core.issues(record);
    return issues.length ? `<div class="ed-issues"><h3>Pendências para finalizar</h3>${issues.map(issue =>
      `<button type="button" data-issue="${issue.step}">${esc(issue.message)}</button>`).join('')}</div>` : '';
  }

  function review() {
    const all = scores();
    const complete = all.every(s => s.complete);
    const total = all.reduce((sum, s) => sum + s.value, 0);
    return `<section class="ed-question panel"><div class="ed-section-head"><div class="eyebrow">Resumo da avaliação</div>
      <h2>Revisão da ficha</h2></div>
      <div class="ed-summary-bar"><div><span>${complete ? 'Pontuação total' : 'Pontuação parcial'}</span><strong>${fmt(total)} / 60</strong></div></div>
      ${Core.questions.map(summaryQuestion).join('')}
      <section class="ed-review-q"><h3>7. Parecer qualitativo</h3><p class="ed-user-text">${esc(record.parecer.trim() || 'Sem parecer registrado.')}</p></section>
      <div data-pending>${pending()}</div><div class="ed-review-actions"><button type="button" class="secondary" data-action="pdf">Baixar PDF</button><button type="button" class="secondary" data-action="print">Imprimir</button>
        ${isFinal() ? '<button type="button" class="secondary" data-action="reopen">Reabrir avaliação</button>' :
          `<button type="button" class="primary" data-action="finish" ${Core.issues(record).length ? 'disabled' : ''}>Finalizar avaliação</button>`}</div></section>`;
  }

  function render() {
    const main = document.getElementById('main');
    main.innerHTML = `<div class="ed-root">${projectHeader()}<div class="ed-layout">${navigation()}
      <div class="ed-content">${step < 6 ? question() : step === 6 ? opinion() : review()}
      ${step < 7 ? `<div class="ed-pager"><button type="button" class="secondary" ${step === 0 ? 'disabled' : ''} data-step="${step-1}">Anterior</button>
      <button type="button" class="primary" data-step="${step+1}">${step === 6 ? 'Revisar ficha' : 'Próxima questão'}</button></div>` : ''}</div></div></div>`;
    root = main.querySelector('.ed-root');
    if (isFinal()) {
      root.querySelectorAll('[data-step], [data-jump]').forEach(control => control.disabled = true);
    }
    if (step < 6) root.querySelectorAll('[data-item]').forEach((box,i) => paintCriterion(box,Core.questions[step].items[i]));
    refreshStatus();
    root.addEventListener('input', onInput);
    root.addEventListener('keydown', event => {
      if (!event.target.matches('[data-range]')) return;
      const index = {Home: 0, End: 3, Enter: Number(event.target.value), ' ': Number(event.target.value)}[event.key];
      if (index === undefined) return;
      event.preventDefault();
      choose(event.target,index);
    });
    root.addEventListener('change', event => {
      if (event.target.matches('[data-jump]')) navigate(Number(event.target.value));
      if (event.target.matches('[data-range]')) choose(event.target, Number(event.target.value));
    });
    root.addEventListener('click', onClick);
  }

  function navigate(next, focus = true) {
    step = isFinal() ? 7 : Math.max(0, Math.min(next, 7));
    render();
    if (focus) {
      const heading = root.querySelector('.ed-content h2');
      heading.tabIndex = -1;
      heading.focus({preventScroll:true});
      heading.scrollIntoView({block:'start'});
    }
  }

  function choose(element, idx) {
    if (isFinal()) return;
    const box = element.closest('[data-item]');
    const item = Core.questions[step].items.find(part => part.id === box.dataset.item);
    const level = idx < 0 ? null : Core.levels[idx];
    if (answer(step).niveis[item.id] === level) return;
    answer(step).niveis[item.id] = level;
    App.save(record);
    paintCriterion(box,item);
    refreshStatus();
  }

  function onInput(event) {
    if (isFinal()) return;
    const field = event.target.dataset.field;
    if (event.target.matches('[data-range]')) return choose(event.target,Number(event.target.value));
    if (!field) return;
    if (field === 'observacoes') answer(step).observacoes = event.target.value;
    else record[field] = event.target.value;
    App.save(record);
    root.querySelector('[data-title]').textContent = projectTitle();
    root.querySelector('[data-author]').textContent = record.avaliador || 'Avaliador pendente';
    refreshStatus();
    if (step === 7) {
      root.querySelector('[data-pending]').innerHTML = pending();
      root.querySelector('[data-action="finish"]').disabled = Core.issues(record).length > 0;
    }
  }

  function onClick(event) {
    const el = event.target.closest('button, [data-range]');
    if (!el || el.disabled) return;
    if (el.hasAttribute('data-range')) return choose(el, Number(el.value));
    if (el.hasAttribute('data-level')) return choose(el, Number(el.dataset.level));
    if (el.hasAttribute('data-step')) return navigate(Number(el.dataset.step));
    if (el.hasAttribute('data-issue')) {
      const target = Number(el.dataset.issue);
      if (target !== 7) return navigate(target);
      const ident = root.querySelector('.ed-ident');
      ident.open = true;
      ident.querySelector(record.titulo.trim() ? '[data-field="avaliador"]' : '[data-field="titulo"]').focus();
      return;
    }
    switch (el.dataset.action) {
      case 'home': return App.home();
      case 'print': return window.print();
      case 'pdf': return window.Pdf.save(record);
      case 'unset':
        el.closest('[data-item]').querySelector('[data-range]').focus();
        return choose(el,-1);
      case 'clear':
        if (!confirm('Limpar os níveis e as observações desta questão?')) return;
        for (const item of Core.questions[step].items) answer(step).niveis[item.id] = null;
        answer(step).observacoes = '';
        break;
      case 'finish':
        if (Core.issues(record).length) return;
        record.status = 'finalizada';
        record.finalizedAt = new Date().toISOString();
        break;
      case 'reopen':
        if (!confirm('Reabrir esta avaliação para editar as notas e o parecer?')) return;
        record.status = 'rascunho';
        record.finalizedAt = null;
        break;
      default: return;
    }
    App.save(record);
    navigate(el.dataset.action === 'reopen' ? 0 : step);
  }

  function printQuestion(i) {
    const q = Core.questions[i];
    const s = Core.score(record,i);
    return `<section class="ed-paper-question"><div class="ed-paper-line"><div><h3>${i+1}. ${esc(q.title)} (0 a 10 pontos)</h3><p>${esc(q.help)}</p></div>
      <div class="ed-paper-grade"><small>Nota${s.complete ? '' : ' parcial'}</small><b>${s.count ? fmt(s.value) : '—'}</b></div></div>
      <div class="ed-paper-notes"><b>Observações</b><p>${esc(answer(i).observacoes)}</p></div></section>`;
  }

  function printSheet() {
    const all = scores();
    const total = fmt(all.reduce((sum,s) => sum+s.value,0));
    const pages = [
      `<h2>Formulário de avaliação de projetos integrados</h2>
      <div class="ed-paper-ident"><b>Título do projeto</b><span>${esc(projectTitle())}</span><b>Avaliador</b><span>${esc(record.avaliador)}</span></div>
      <p>Notas de 0 a 10 por questão. Na rubrica adotada, notas de até 5,0 exigem justificativa.</p>
      ${printQuestion(0)}${printQuestion(1)}`,
      [2,3,4].map(printQuestion).join(''),
      `${printQuestion(5)}<div class="ed-paper-total"><b>Somatório ${all.every(s=>s.complete) ? 'final' : 'parcial'} (máximo 60 pontos)</b><strong>${total}</strong></div>
      <section class="ed-paper-notes ed-paper-opinion"><h3>7. Opinião sobre a relevância e aplicabilidade do projeto</h3><p>${esc(record.parecer)}</p></section>`,
      `<h2>Escala da ficha de avaliação</h2><table><thead><tr><th>Nota</th><th>Descrição</th></tr></thead><tbody>
      <tr><th>0,1 a 5,0</th><td>Insatisfatório. O item apresenta descrição incompleta e não permite interpretação com clareza das características em foco. Justificar a nota.</td></tr>
      <tr><th>5,1 a 8,0</th><td>Satisfatório. O item apresenta descrição completa, entretanto não permite interpretação clara da característica em foco.</td></tr>
      <tr><th>8,1 a 10,0</th><td>Muito bom. O item apresenta descrição completa que permite interpretação clara da característica em foco.</td></tr></tbody></table>
      <p>Rubrica aplicada, versão ${esc(record.rubricVersion)}. A nota zero é classificada como insatisfatória e exige justificativa.</p>`
    ];
    return pages.map(content=>`<section class="ed-paper-page"><header><b>III Mostra de Projetos Integradores</b><span>Instituto Federal de São Paulo<br>Campus São José do Rio Preto</span></header>
      <small>${isFinal() ? 'Avaliação finalizada' : 'Rascunho'}</small>${content}</section>`).join('');
  }

  window.addEventListener('beforeprint', () => {
    if (!root?.isConnected || !record) return;
    document.getElementById('ed-print')?.remove();
    const sheet = document.createElement('article');
    sheet.id = 'ed-print';
    sheet.innerHTML = printSheet();
    document.body.append(sheet);
  });
  window.addEventListener('afterprint', () => document.getElementById('ed-print')?.remove());
  window.Editor = {open(project, firstStep = 0) {
    record = project;
    navigate(firstStep,false);
    window.scrollTo(0,0);
  }};
})();
