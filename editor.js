(() => {
  'use strict';

  const levelNames = ['Não atende', 'Parcial', 'Satisfatório', 'Pleno'];
  const pointFormat = new Intl.NumberFormat('pt-BR', {maximumFractionDigits: 2});
  const titles = ['Título','Introdução e justificativa','Objetivos','Metodologia','Resultados esperados','Referências'];
  const shortLabels = [
    ['Clareza do problema','Brevidade e objetividade'],
    ['Descrição do problema','Importância e atualidade','Pertinência dos objetivos','Impactos esperados','Relevância social, técnica e científica'],
    ['Objetivo geral','Objetivos específicos'],
    ['Abordagem de elaboração e desenvolvimento'],
    ['Resultados esperados','Clareza e concisão','Impactos esperados'],
    ['Relevância das fontes','Clássicos e abordagens atuais','Atualidade das fontes','Preferência por publicações acadêmicas','Seleção das fontes']
  ];
  let record, step, root, page, pages, observer;
  let dialogTrigger, pendingRecord, saveTimer;
  const questions = () => Core.questionsFor(record);
  const answer = i => record.respostas['q' + (i + 1)];
  const final = () => record.status === 'finalizada';
  const scores = () => questions().map((_, i) => Core.score(record,i));
  const esc = value => App.esc(value);
  const projectTitle = () => record.titulo.trim() || 'Projeto sem título';
  const points = (item,level) => pointFormat.format(item.weight * level / 100);
  const by = selector => root.querySelector(selector);
  const all = selector => [...root.querySelectorAll(selector)];
  const sectionNames = () => [...questions().map(q=>q.title), 'Parecer qualitativo', 'Revisão'];
  const continuous = () => Core.usesContinuousScale(record);

  function flushScore() {
    clearTimeout(saveTimer);
    if (!pendingRecord) return;
    const project = pendingRecord;
    pendingRecord = null;
    App.save(project);
  }

  function criterion(item,index) {
    const label = continuous() ? shortLabels[step][index] : item.label;
    return `<section class="ed-item" data-item="${esc(item.id)}">
      <div class="ed-label"><h2 id="ed-item-${esc(item.id)}">${esc(label)}</h2><span data-selection></span></div>
      <div class="ed-track"><input data-range type="range" min="0" max="${continuous() ? 10 : 3}" step="${continuous() ? '0.1' : 1}" aria-labelledby="ed-item-${esc(item.id)}"></div>
    </section>`;
  }

  function paint(box,item) {
    const level = answer(step).niveis[item.id];
    const slider = box.querySelector('[data-range]');
    const empty = level == null;
    const position = empty ? 0 : continuous() ? level / 10 : Core.levels.indexOf(level);
    const selection = empty ? '—' : continuous() ? App.fmt(position) : points(item,level);
    box.dataset.empty = String(empty);
    box.querySelector('[data-selection]').textContent = selection;
    if (Number(slider.value) !== position) slider.value = position;
    const spoken = continuous() ? selection + ' de 10' : levelNames[position] + ', ' + selection + ' pontos';
    slider.setAttribute('aria-valuetext',empty ? 'Não avaliado' : spoken);
  }

  function stepHeading(title) {
    return `<header class="ed-heading"><h1 tabindex="-1">${esc(title)}</h1>
      <button type="button" class="ed-menu" data-action="menu" aria-label="Opções da avaliação" aria-haspopup="dialog" title="Opções da avaliação"><span aria-hidden="true">•••</span></button></header>`;
  }

  function question() {
    const q = questions()[step];
    return `<div class="ed-body ed-question">
      ${stepHeading((step+1)+'. '+(record.rubricVersion==='1.0' ? q.title : titles[step]))}
      <div class="ed-items" data-items>${q.items.map(criterion).join('')}</div>
      <div class="ed-page-switch" hidden>
        <button type="button" data-page="-1" aria-label="Critérios anteriores">‹</button><small data-page-info></small>
        <button type="button" data-page="1" aria-label="Mais critérios">›</button>
      </div>
      <div class="ed-result"><small data-score-label></small><div class="ed-score"><strong data-score></strong></div>
      <button type="button" class="ed-required" data-action="notes" hidden>Adicionar justificativa</button></div>
    </div>`;
  }

  function opinion() {
    return `<div class="ed-body ed-opinion">${stepHeading('7. Parecer')}
      <label for="ed-opinion">Relevância, aplicabilidade e viabilidade de continuidade</label>
      <textarea id="ed-opinion" data-field="parecer" placeholder="Escreva seu parecer…">${esc(record.parecer)}</textarea>
      <small>Obrigatório para finalizar · Sem pontuação</small></div>`;
  }

  function review() {
    const allScores = scores();
    const complete = allScores.every(s=>s.complete);
    const total = allScores.reduce((sum,s)=>sum+s.value,0);
    return `<div class="ed-body ed-review">${stepHeading(final() ? 'Avaliação finalizada' : 'Revisão da ficha')}
      <div class="ed-score"><span>${complete ? 'Nota total' : 'Nota parcial'}</span><div><strong data-total>${App.fmt(total)}</strong><small> / 60</small></div></div>
      <div class="ed-review-tools"><button type="button" class="secondary" data-action="summary">Conferir notas e parecer</button>
      <button type="button" class="ed-pending" data-action="issues"></button>
      <button type="button" class="primary" data-action="pdf">Baixar PDF</button><button type="button" class="quiet" data-action="print">Imprimir ficha</button></div>
    </div>`;
  }

  function footer() {
    return `<footer class="ed-footer">
      ${step > 0 && !final() ? `<button type="button" class="ed-previous" data-step="${step-1}" aria-label="Questão anterior" title="Questão anterior">‹</button>` : '<span></span>'}
      ${step < 7 ? `<button type="button" class="primary" data-step="${step+1}">${step===6 ? 'Revisar ficha' : 'Próxima questão'}</button>` :
        final() ? '<button type="button" class="secondary" data-action="reopen">Reabrir avaliação</button>' : '<button type="button" class="primary" data-action="finish">Finalizar avaliação</button>'}
    </footer>`;
  }

  // Mede os controles com os rótulos completos e o tamanho de fonte real do aparelho.
  function fitCriteria() {
    if (!root?.isConnected || step>=6) return;
    const holder = by('[data-items]');
    const pager = by('.ed-page-switch');
    const boxes = all('[data-item]');
    const anchor = pages[page]?.[0] ?? 0;
    boxes.forEach(box=>box.hidden=false);
    pager.hidden = true;
    const measure = () => boxes.map(box=>box.getBoundingClientRect().height);
    const combined = heights => heights.reduce((sum,h)=>sum+h,0);
    holder.classList.remove('ed-dense');
    let heights = measure();
    if (combined(heights) > holder.clientHeight + 0.5) {
      holder.classList.add('ed-dense');
      heights = measure();
    }
    pages = [[]];
    if (combined(heights) > holder.clientHeight + 0.5) pager.hidden = false;
    const height = holder.clientHeight;
    let used = 0;
    heights.forEach((h,i)=>{
      if (pages.at(-1).length && used+h > height+0.5) {
        pages.push([]);
        used=0;
      }
      pages.at(-1).push(i);
      used+=h;
    });
    page = Math.max(0,pages.findIndex(group=>group.includes(anchor)));
    showPage();
  }

  function showPage() {
    const group = pages[page];
    const boxes = all('[data-item]');
    boxes.forEach((box,i)=>box.hidden=!group.includes(i));
    by('.ed-page-switch').hidden = pages.length===1;
    by('[data-page="-1"]').disabled = page===0;
    by('[data-page="1"]').disabled = page===pages.length-1;
    by('[data-page-info]').textContent = 'Critérios '+(group[0]+1)+(group.length>1 ? '–'+(group.at(-1)+1) : '')+' de '+boxes.length;
  }

  function refresh() {
    if (step < 6) {
      const s = Core.score(record,step);
      by('[data-score-label]').textContent = s.complete ? 'Nota da questão' : 'Nota parcial';
      by('[data-score]').textContent = App.fmt(s.value);
      const required = s.complete && s.value <= 5 && !answer(step).observacoes.trim();
      by('.ed-required').hidden = !required;
    }
    if (step===7) {
      const count = Core.issues(record).length;
      const pending = by('.ed-pending');
      pending.hidden = !count;
      pending.textContent = count+' '+(count===1 ? 'pendência para finalizar' : 'pendências para finalizar');
      const finish = by('[data-action="finish"]');
      if (finish) finish.disabled = count>0;
    }
  }

  function render() {
    observer?.disconnect();
    const main = document.getElementById('main');
    main.innerHTML = `<div class="ed-shell"><article class="ed-card">${step<6 ? question() : step===6 ? opinion() : review()}${footer()}</article>
      <dialog class="ed-dialog" aria-labelledby="ed-modal-title"><div class="ed-dialog-body"></div><form method="dialog"><button class="primary">Fechar</button></form></dialog></div>`;
    root = main.firstElementChild;
    page=0;
    pages=[];
    root.addEventListener('click',click);
    root.addEventListener('input',input);
    root.addEventListener('change',event=>{
      if (event.target.matches('[data-range]')) {
        choose(event.target,Number(event.target.value));
        flushScore();
      }
    });
    root.addEventListener('keydown',event=>{
      if (!event.target.matches('[data-range]')) return;
      if ([' ','Enter','Home','End'].includes(event.key)) {
        event.preventDefault();
        choose(event.target,event.key==='End' ? Number(event.target.max) : event.key==='Home' ? 0 : Number(event.target.value));
        flushScore();
      }
      if (['Delete','Backspace'].includes(event.key)) {
        event.preventDefault();
        choose(event.target,-1);
        flushScore();
      }
    });
    by('dialog').addEventListener('close',()=>dialogTrigger?.isConnected && dialogTrigger.focus({preventScroll:true}));
    if (step<6) {
      all('[data-item]').forEach((box,i)=>paint(box,questions()[step].items[i]));
      fitCriteria();
      // O contêiner externo muda com teclado, zoom, orientação e avisos de armazenamento.
      observer = new ResizeObserver(fitCriteria);
      observer.observe(by('[data-items]'));
    }
    refresh();
  }

  function navigate(next,focus=true) {
    flushScore();
    step = final() ? 7 : Math.max(0,Math.min(7,next));
    render();
    if (focus) by('h1').focus({preventScroll:true});
  }

  function choose(element,value) {
    if (final()) return;
    const box = element.closest('[data-item]');
    const item = questions()[step].items.find(c=>c.id===box.dataset.item);
    const level = value<0 ? null : continuous() ? Math.round(value * 10) : Core.levels[value];
    if (answer(step).niveis[item.id]===level) return;
    answer(step).niveis[item.id]=level;
    paint(box,item);
    refresh();
    // Mantém a tela imediata durante o arraste; a soltura confirma o salvamento.
    pendingRecord=record;
    clearTimeout(saveTimer);
    saveTimer=setTimeout(flushScore,120);
  }

  function input(event) {
    if (event.target.matches('[data-range]')) return choose(event.target,Number(event.target.value));
    const field = event.target.dataset.field;
    if (final() || !field) return;
    if (field==='observacoes') answer(step).observacoes=event.target.value;
    else record[field]=event.target.value;
    App.save(record);
    refresh();
  }

  function detail(q,i) {
    const s = Core.score(record,i);
    return `<details class="ed-detail"><summary>${i+1}. ${esc(q.title)} · ${App.fmt(s.value)} / 10</summary>
      <p>${s.complete ? Core.category(s.value) : 'Nota parcial'}</p>
      <ul>${q.items.map(item=>{
        const level=answer(i).niveis[item.id];
        const value = level==null ? 'Sem nota' : continuous() ? App.fmt(level/10)+' / 10' : levelNames[Core.levels.indexOf(level)]+' · '+points(item,level)+' pt';
        return `<li>${esc(item.label)} <b>${value}</b></li>`;
      }).join('')}</ul>
      <p class="ed-text">${esc(answer(i).observacoes || 'Sem observações.')}</p></details>`;
  }

  function openDialog(title,body,trigger) {
    const dialog=by('dialog');
    if (!dialog.open) dialogTrigger=trigger;
    by('.ed-dialog-body').innerHTML=`<h2 id="ed-modal-title">${esc(title)}</h2>${body}`;
    if (!dialog.open) dialog.showModal();
    if (dialog.open && !dialog.contains(document.activeElement)) {
      const heading=by('#ed-modal-title');
      heading.tabIndex=-1;
      heading.focus({preventScroll:true});
    }
    dialog.scrollTop=0;
  }

  function showDialog(type,trigger) {
    const disabled=final() ? 'readonly' : '';
    switch (type) {
      case 'menu':
        return openDialog(projectTitle(),`<div class="ed-sections">${step<6 ? '<button type="button" data-action="notes">Observações da questão</button><button type="button" data-action="help">Critérios e escala</button>' : ''}
          <button type="button" data-action="index">Ir para uma etapa</button><button type="button" data-action="ident">Identificação</button>
          <button type="button" data-action="home">Voltar a Meus projetos</button></div>`,trigger);
      case 'ident':
        return openDialog('Identificação',`<label>Título do projeto<input data-field="titulo" ${disabled} value="${esc(record.titulo)}"></label><label>Avaliador<input data-field="avaliador" ${disabled} value="${esc(record.avaliador)}"></label><small>${esc(document.getElementById('storage-status').textContent)}</small>`,trigger);
      case 'index':
        return openDialog('Etapas da avaliação',`<p>${scores().filter(s=>s.complete).length} de 6 questões pontuadas.</p><div class="ed-sections">${sectionNames().map((name,i)=>
          `<button type="button" data-step="${i}" ${final()&&i!==7?'disabled':''} ${step===i?'aria-current="step"':''}>${i<7 ? (i+1)+'. ' : ''}${esc(name)}</button>`).join('')}</div>`,trigger);
      case 'help': {
        const q=questions()[step];
        const guide = continuous() ? 'Atribua de 0,0 a 10,0 a cada aspecto em passos de 0,1. A nota da questão é a média ponderada pelos pesos abaixo.' : 'Arraste o marcador entre os quatro níveis: Não atende (0%), Parcial (50%), Satisfatório (75%) e Pleno (100%).';
        return openDialog(q.title,`<p>${esc(q.help)}</p><h3>Escala da rubrica</h3><p>${guide}</p><ul>${q.items.map(item=>`<li>${esc(item.label)} · Peso ${item.weight}</li>`).join('')}</ul>
          <h3>Desfazer pontuação</h3><div class="ed-sections">${q.items.map(item=>`<button type="button" data-unset="${esc(item.id)}" ${answer(step).niveis[item.id]===null?'disabled':''}>Desfazer · ${esc(item.label)}</button>`).join('')}</div>
          <button type="button" class="quiet" data-action="clear">Limpar questão</button>`,trigger);
      }
      case 'notes':
        return openDialog('Observações da questão '+(step+1),`<label for="ed-notes">Justifique notas de até 5,0.</label><textarea id="ed-notes" data-field="observacoes" rows="5">${esc(answer(step).observacoes)}</textarea>`,trigger);
      case 'summary':
        return openDialog('Notas e parecer',questions().map(detail).join('')+`<h3>7. Parecer qualitativo</h3><p class="ed-text">${esc(record.parecer.trim() || 'Sem parecer registrado.')}</p>`,trigger);
      case 'issues':
        return openDialog('Pendências para finalizar',`<div class="ed-sections">${Core.issues(record).map(issue=>`<button type="button" data-issue="${issue.step}">${esc(issue.message)}</button>`).join('')}</div>`,trigger);
    }
  }

  async function exportFile(action,button) {
    const label=button.textContent;
    button.disabled=true;
    button.textContent=action==='pdf' ? 'Gerando PDF…' : 'Preparando…';
    try {
      if (action==='pdf') await Pdf.save(record);
      else await Pdf.print(record);
    } catch (error) {
      if (button.isConnected) openDialog('Falha ao gerar a ficha','<p>'+esc(error.message)+'</p>',button);
    } finally {
      button.disabled=false;
      button.textContent=label;
    }
  }

  function click(event) {
    const el=event.target.closest('button,[data-range]');
    if (!el || el.disabled) return;
    if (el.hasAttribute('data-range')) {
      choose(el,Number(el.value));
      flushScore();
      return;
    }
    flushScore();
    if (el.hasAttribute('data-step')) return navigate(Number(el.dataset.step));
    if (el.hasAttribute('data-page')) {
      page=Math.max(0,Math.min(pages.length-1,page+Number(el.dataset.page)));
      showPage();
      return;
    }
    if (el.hasAttribute('data-unset')) {
      const box=all('[data-item]').find(b=>b.dataset.item===el.dataset.unset);
      choose(box,-1);
      flushScore();
      el.disabled=true;
      return;
    }
    if (el.hasAttribute('data-issue')) {
      const i=Number(el.dataset.issue);
      if (i===7) return showDialog('ident',el);
      navigate(i);
      if (i<6 && Core.score(record,i).complete) showDialog('notes',by('[data-action="notes"]'));
      return;
    }
    const action=el.dataset.action;
    switch (action) {
      case 'home':
        observer?.disconnect();
        return App.home();
      case 'pdf': case 'print': return exportFile(action,el);
      case 'clear':
        if (!confirm('Limpar as notas e as observações desta questão?')) return;
        questions()[step].items.forEach(item=>answer(step).niveis[item.id]=null);
        answer(step).observacoes='';
        break;
      case 'finish':
        if (Core.issues(record).length) return;
        record.status='finalizada';
        record.finalizedAt=new Date().toISOString();
        break;
      case 'reopen':
        if (!confirm('Reabrir esta avaliação para editar as notas e o parecer?')) return;
        record.status='rascunho';
        record.finalizedAt=null;
        break;
      default: return showDialog(action,el);
    }
    App.save(record);
    navigate(action==='reopen' ? 0 : step);
  }

  window.addEventListener('pagehide',flushScore);
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) flushScore();
  });
  window.Editor={open(project,firstStep=0) {
    flushScore();
    record=project;
    navigate(firstStep,false);
    window.scrollTo(0,0);
  }};
})();
