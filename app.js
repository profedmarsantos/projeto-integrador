(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt = n => Number(n).toLocaleString('pt-BR', {minimumFractionDigits:1,maximumFractionDigits:1});
  const glyphs = {
    archive:'<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v11h14V9m-9 4h4"/>',
    device:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/>',
    folder:'<path d="M3 7V5a1 1 0 0 1 1-1h5l2 3h9a1 1 0 0 1 1 1v11H3z"/><path d="M3 10h18"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    trash:'<path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>'
  };
  const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+glyphs[name]+'</svg>';
  document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
  let storage;
  try { storage = window.localStorage; } catch {}
  const state = Core.store(storage);
  const reviewerKey = 'ifsp.pi.avaliador.v1';
  const records = () => state.db.avaliacoes;
  function warning(message) {
    $('notice').textContent = message;
    $('notice').hidden = !message;
  }
  function persist() {
    try {
      state.save();
      warning('');
      $('storage-status').textContent = 'Salvo neste navegador';
      return true;
    } catch (error) {
      warning(error.message + ' Alterações desta sessão podem ser exportadas em Backup.');
      $('storage-status').textContent = 'Alterações sem salvamento';
      return false;
    }
  }
  function save(record) {
    record.updatedAt = new Date().toISOString();
    return persist();
  }
  function list() {
    const query = $('search')?.value.trim().toLocaleLowerCase('pt-BR') || '';
    const status = $('filter')?.value || '';
    const matches = records().filter(r => r.titulo.toLocaleLowerCase('pt-BR').includes(query) && (!status || r.status === status)).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));
    const area = $('projects');
    if (!matches.length) {
      area.innerHTML = '<div class="empty"><span class="empty-icon">'+icon('folder')+'</span><h3>'+(records().length ? 'Nenhum resultado' : 'Nenhum projeto cadastrado')+'</h3><p>'+(records().length ? 'Tente outro título ou filtro.' : 'Use “Novo projeto” para começar sua primeira avaliação.')+'</p></div>';
      return;
    }
    area.innerHTML = matches.map(r=>{
      const scores = Core.questionsFor(r).map((_,i)=>Core.score(r,i));
      const progress = scores.filter(s=>s.complete).length;
      const info = r.status === 'finalizada' ? 'Finalizada · '+fmt(scores.reduce((a,s)=>a+s.value,0))+'/60' : 'Rascunho · '+progress+'/6 questões';
      return '<div class="project-row"><button class="project-open" data-open="'+esc(r.id)+'"><strong>'+esc(r.titulo || 'Projeto sem título')+'</strong><small>'+info+' · '+new Date(r.updatedAt).toLocaleDateString('pt-BR')+'</small></button><button class="quiet" aria-label="Excluir '+esc(r.titulo)+'" data-remove="'+esc(r.id)+'">'+icon('trash')+'</button></div>';
    }).join('');
  }
  function home() {
    const count = records().length;
    $('main').innerHTML = '<section class="hero"><div class="hero-copy"><span class="eyebrow">III Mostra de Projetos Integradores</span><h1>Caderno de avaliação</h1><p>Avaliações de projetos · IFSP São José do Rio Preto</p></div><div class="notebook" aria-hidden="true"><b></b><i></i><i></i><i></i><i></i></div></section>'+
      '<div class="list-head"><h2>Meus projetos <span class="count">'+count+'</span></h2><button class="primary" id="new">'+icon('plus')+'Novo projeto</button></div>'+
      (count ? '<div class="tools"><input id="search" type="search" aria-label="Buscar projeto por título" placeholder="Buscar por título"><select id="filter" aria-label="Filtrar por situação"><option value="">Todos os status</option><option value="rascunho">Rascunhos</option><option value="finalizada">Finalizadas</option></select></div>' : '')+
      '<section class="project-list" id="projects" aria-label="Lista de projetos"></section>';
    list();
    $('new').onclick = () => {
      $('new-form').reset();
      let remembered = '';
      try { remembered = storage.getItem(reviewerKey) || ''; } catch {}
      $('reviewer-input').value = remembered;
      $('remember-reviewer').checked = Boolean(remembered);
      $('new-dialog').showModal();
    };
    $('search')?.addEventListener('input',list);
    $('filter')?.addEventListener('change',list);
    $('projects').onclick = e=>{
      const button = e.target.closest('button');
      if (!button) return;
      const target = records().find(r=>r.id === (button.dataset.open ?? button.dataset.remove));
      if (!target) return;
      if (button.hasAttribute('data-open')) {
        const next = Core.questionsFor(target).findIndex((_,i)=>!Core.score(target,i).complete);
        Editor.open(target,target.status==='finalizada' ? 7 : next >= 0 ? next : target.parecer.trim() ? 7 : 6);
      } else if (confirm('Excluir a avaliação “'+target.titulo+'” deste navegador?')) {
        state.db.avaliacoes = records().filter(r=>r!==target);
        persist(); home();
      }
    };
    window.scrollTo(0,0);
  }
  $('new-form').onsubmit = e=>{
    e.preventDefault();
    const title = $('title-input').value.trim(), reviewer = $('reviewer-input').value.trim();
    if (!title || !reviewer) { (title ? $('reviewer-input') : $('title-input')).focus(); return; }
    const record = Core.create(title,reviewer);
    records().push(record);
    save(record);
    try {
      if ($('remember-reviewer').checked) storage.setItem(reviewerKey,reviewer);
      else storage.removeItem(reviewerKey);
    } catch {
      if (!state.error) warning('Não foi possível salvar a preferência de nome neste navegador.');
    }
    $('new-dialog').close();
    Editor.open(record);
  };
  $('cancel').onclick = ()=>$('new-dialog').close();
  function download(blob,name) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = name;
    document.body.append(link); link.click(); link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  }
  $('export').onclick = ()=>{
    download(new Blob([JSON.stringify(state.db,null,2)],{type:'application/json'}),'avaliacoes-'+new Date().toISOString().slice(0,10)+'.json');
    document.querySelector('.backup').open = false;
  };
  $('import').onclick = ()=>$('backup-file').click();
  $('backup-file').onchange = async e=>{
    const file = e.target.files[0]; e.target.value='';
    if (!file) return;
    try {
      const incoming = Core.validate(JSON.parse(await file.text())).avaliacoes;
      const grouped = new Map(records().map(r=>[r.id,r]));
      const conflicts = incoming.filter(r=>grouped.has(r.id));
      if (!confirm('Importar '+incoming.length+' avaliação(ões) de “'+file.name+'”? Há '+conflicts.length+' identificador(es) repetido(s).')) return;
      for (const item of incoming) {
        if (!grouped.has(item.id) || confirm('Substituir a versão local de “'+item.titulo+'” pela versão do backup? Cancelar mantém a versão local.')) grouped.set(item.id,item);
      }
      state.db.avaliacoes = Array.from(grouped.values());
      persist(); document.querySelector('.backup').open=false; home();
    } catch (err) { alert('Falha ao importar o arquivo. '+err.message); }
  };
  window.addEventListener('storage',e=>{
    if (e.key === Core.key || e.key === null) warning('O armazenamento mudou em outra aba. Recarregue para usar a versão atual. Você pode exportar esta cópia em Backup.');
  });
  window.App = {home,save,esc,fmt,download};
  home();
  if (state.error) warning(state.error);
  if (location.protocol==='https:' && 'serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
