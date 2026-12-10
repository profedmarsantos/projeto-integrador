(() => {
  'use strict';
  const W = 595, H = 842;
  const width = 1152, height = 1536;
  // Coordinates are in the reference photographs, before scaling to A4.
  const fields = [
    {page:0, note:[1047,821], comments:[96,985,1000,150]},
    {page:0, note:[1060,1274], comments:[91,1455,1020,77]},
    {page:1, note:[1038,407], comments:[109,553,960,177]},
    {page:1, note:[1026,825], comments:[96,936,969,186]},
    {page:1, note:[1026,1216], comments:[90,1340,972,182]},
    {page:2, note:[991,411], comments:[67,534,963,189]}
  ];

  function blankPage() {
    const canvas = document.createElement('canvas');
    canvas.width=width; canvas.height=height;
    return canvas;
  }
  async function loadPage(number) {
    const image = new Image();
    image.src = './files/formulario/pagina-0'+number+'.webp';
    await image.decode();
    const page = blankPage();
    page.getContext('2d').drawImage(image,0,0,width,height);
    return page;
  }
  function wrap(context, value, maxWidth) {
    const lines=[];
    for (const paragraph of value.split(/\r\n?|\n/)) {
      let line='';
      for (const word of paragraph.split(/\s+/).filter(Boolean)) {
        const next=line ? line+' '+word : word;
        if (context.measureText(next).width <= maxWidth) { line=next; continue; }
        if (line) lines.push(line);
        line='';
        for (const char of word) {
          if (line && context.measureText(line+char).width > maxWidth) {
            lines.push(line); line='';
          }
          line+=char;
        }
      }
      lines.push(line);
    }
    return lines;
  }
  function field(ctx, rect, value, label, overflow) {
    if (!value.trim()) return;
    const [x,y,w,h]=rect;
    ctx.save();
    ctx.textBaseline='top'; ctx.fillStyle='#102a58';
    let font=24, lines, spacing;
    do {
      ctx.font=font+'px Arial, sans-serif';
      spacing=Math.ceil(font*1.18);
      lines=wrap(ctx,value,w);
      if (spacing*lines.length<=h || font<=17) break;
      font--;
    } while (true);
    const capacity=Math.max(1,Math.floor(h/spacing));
    if (lines.length>capacity) {
      // Keep a legible form and carry the full field to a continuation sheet.
      overflow.push({label, value});
      lines=lines.slice(0,capacity-1).concat('Ver anexo '+overflow.length);
    }
    lines.forEach((line,i)=>ctx.fillText(line,x,y+i*spacing));
    ctx.restore();
  }
  function grade(ctx,point,value) {
    ctx.save();ctx.font='bold 31px Arial, sans-serif';ctx.textAlign='center';
    ctx.textBaseline='middle';ctx.fillStyle='#102a58';
    ctx.fillText(value,...point);ctx.restore();
  }
  function appendOverflow(pages,entries) {
    let ctx,y;
    function next() {
      const canvas=blankPage();pages.push(canvas);ctx=canvas.getContext('2d');
      ctx.fillStyle='white';ctx.fillRect(0,0,width,height);
      ctx.fillStyle='#14201d';ctx.font='bold 29px Arial';ctx.fillText('Continuação da ficha de avaliação',64,80);
      ctx.font='22px Arial';y=146;
    }
    entries.forEach(({label,value},i)=>{
      if (!ctx || y>1390) next();
      ctx.font='bold 23px Arial';ctx.fillText('Anexo '+(i+1)+' · '+label,64,y);y+=45;
      ctx.font='22px Arial';
      for (const line of wrap(ctx,value,width-128)) {
        if (y>height-66) next();
        ctx.fillText(line,64,y);y+=30;
      }
      y+=28;
    });
  }
  async function sheets(record) {
    const pages=await Promise.all([1,2,3,4].map(loadPage));
    const ctx=pages.map(page=>page.getContext('2d'));
    const overflow=[];
    if (record.status!=='finalizada') {
      ctx[0].font='bold 19px Arial';ctx[0].fillStyle='#102a58';
      ctx[0].fillText('Rascunho · avaliação em andamento',96,285);
    }
    // Replace only the handwritten sample in the evaluator's cell with
    // unmarked paper from that same cell, following the slope of its border.
    ctx[0].drawImage(pages[0],709,440,371,49,327,444,371,49);
    field(ctx[0],[320,388,756,39],record.titulo,'Título do projeto',overflow);
    field(ctx[0],[320,441,755,39],record.avaliador,'Avaliador',overflow);
    const scores=fields.map((f,i)=>{
      const score=Core.score(record,i);
      if (score.count) grade(ctx[f.page],f.note,App.fmt(score.value));
      let observations=record.respostas['q'+(i+1)].observacoes;
      if (i===0 && record.rubricVersion!=='1.0') {
        observations=['A nota desta questão considera somente o título.',observations].filter(Boolean).join('\n');
      }
      field(ctx[f.page],f.comments,observations,'Observações da questão '+(i+1),overflow);
      return score;
    });
    if(scores.every(s=>s.complete)) grade(ctx[2],[996,813],App.fmt(scores.reduce((n,s)=>n+s.value,0)));
    field(ctx[2],[55,1076,996,435],record.parecer,'Parecer do avaliador',overflow);
    appendOverflow(pages,overflow);
    return pages;
  }
  function encode(pages) {
    const encoder=new TextEncoder(), parts=[], offsets=[0];
    let size=0;
    function append(data) {
      const bytes=typeof data==='string'?encoder.encode(data):data;
      parts.push(bytes);size+=bytes.length;
    }
    function object(number,body) {
      offsets[number]=size;append(number+' 0 obj\n');
      for(const part of body) append(part);
      append('\nendobj\n');
    }
    append('%PDF-1.4\n');
    object(1,['<< /Type /Catalog /Pages 2 0 R >>']);
    object(2,['<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>']);
    pages.forEach((p,i)=>{
      const id=3+i*3, binary=atob(p.toDataURL('image/jpeg',.96).split(',')[1]);
      const bytes=Uint8Array.from(binary,ch=>ch.charCodeAt(0));
      object(id,['<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+W+' '+H+'] /Resources << /XObject << /Sheet '+(id+1)+' 0 R >> >> /Contents '+(id+2)+' 0 R >>']);
      object(id+1,['<< /Type /XObject /Subtype /Image /Width '+p.width+' /Height '+p.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>\nstream\n',bytes,'\nendstream']);
      // Center the photographed sheet on A4 without stretching the original.
      const height = W * p.height / p.width;
      const paint = 'q '+W+' 0 0 '+height+' 0 '+((H-height)/2)+' cm /Sheet Do Q\n';
      object(id+2,['<< /Length '+paint.length+' >>\nstream\n',paint,'endstream']);
      p.width=p.height=1;
    });
    const start=size;
    append('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
    offsets.slice(1).forEach(n=>append(String(n).padStart(10,'0')+' 00000 n \n'));
    append('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n');
    return new Blob(parts,{type:'application/pdf'});
  }
  async function save(record) {
    const name=record.titulo.replace(/[<>:"/\\|?*\x00-\x1f]/g,' ').trim().slice(0,100)||'Projeto';
    App.download(encode(await sheets(record)),name+' - avaliação.pdf');
  }
  async function print(record) {
    const pages=await sheets(record);
    const report=document.createElement('article');
    report.className='print-original';
    report.append(...pages);
    document.body.append(report);
    window.addEventListener('afterprint',()=>report.remove(),{once:true});
    window.print();
  }
  window.Pdf={save,print};
})();
