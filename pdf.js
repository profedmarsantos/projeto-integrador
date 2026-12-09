(() => {
  'use strict';
  // A4 at two device pixels per typographic point. Canvas uses the device's
  // typefaces, including the glyphs needed for names and free-form remarks.
  const W = 595, H = 842, M = 37, inner = W - 2*M, bottom = H - M;
  function sheets(record) {
    let canvas, ctx, y;
    const pages = [];
    const scores = Core.questions.map((_,i)=>Core.score(record,i));
    const font = (size,bold=false) => { ctx.font=(bold?'bold ':'')+size+'px Arial, sans-serif'; };
    const write = (s,x,at) => ctx.fillText(s,x,at);
    function page() {
      canvas=document.createElement('canvas'); canvas.width=W*2; canvas.height=H*2;
      pages.push(canvas);
      ctx=canvas.getContext('2d'); ctx.scale(2,2);
      ctx.fillStyle='white'; ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#17251e'; ctx.strokeStyle='#637168'; ctx.lineWidth=.75;
      font(11,true); write('IFSP',M,43);
      font(10); write('Instituto Federal de São Paulo · Campus São José do Rio Preto',M+36,43);
      font(18,true); write('Projeto Integrador',M,77);
      font(10); write('III Mostra de Projetos Integradores',M,95);
      ctx.fillRect(M,106,inner,1);
      font(9); write('Ficha de avaliação   ·   '+(record.status==='finalizada'?'Finalizada':'Rascunho'),M,H-21);
      write(String(pages.length),W-M-10,H-21); y=125;
    }
    function lines(value,width) {
      const output=[];
      for(const paragraph of String(value).split(/\r\n?|\n/)) {
        let current='';
        for(const word of paragraph.split(/\s+/).filter(Boolean)) {
          const next=current ? current+' '+word : word;
          if(ctx.measureText(next).width<=width){ current=next; continue; }
          if(current) output.push(current);
          current='';
          for(const ch of word) {
            if(current && ctx.measureText(current+ch).width>width) {output.push(current);current='';}
            current+=ch;
          }
        }
        output.push(current);
      }
      return output;
    }
    function box(label,value,options={}) {
      const side=options.score!==undefined ? 66 : 0;
      font(11);
      const content=lines(value || '—',inner-side-22);
      let index=0;
      while(index<content.length){
        if(bottom-y<67) page();
        const count=Math.min(content.length-index,Math.floor((bottom-y-33)/15));
        const height=33+count*15;
        ctx.fillStyle='#edf1ed';ctx.fillRect(M,y,inner,22);
        ctx.strokeStyle='#69726b';ctx.strokeRect(M,y,inner,height);
        ctx.fillStyle='#16251c';font(10,true);write(label+(index?' (continuação)':''),M+9,y+15);
        if(side) {
          const x=W-M-side;ctx.strokeRect(x,y,side,height);
          write('Nota',x+9,y+15);font(13,true);write(options.score,x+9,y+41);
        }
        font(11);
        for(let i=0;i<count;i++) write(content[index+i],M+9,y+38+i*15);
        index+=count;y+=height;
      }
    }
    function question(i){
      const q=Core.questions[i], s=scores[i];
      box((i+1)+' · '+q.title+(s.complete?'':' (parcial)'),q.help,{score:s.count?App.fmt(s.value):'—'});
      box('Observações',record.respostas['q'+(i+1)].observacoes);
      y+=14;
    }
    page();font(13,true);write('FORMULÁRIO DE AVALIAÇÃO DE PROJETOS INTEGRADOS',M,y+10);y+=23;
    box('Título do projeto',record.titulo);box('Avaliador',record.avaliador);y+=12;
    question(0);question(1);
    page();question(2);question(3);question(4);
    page();question(5);
    box('Somatório '+(scores.every(s=>s.complete)?'final':'parcial')+' (máximo 60 pontos)',App.fmt(scores.reduce((sum,s)=>sum+s.value,0))+' / 60');
    y+=14;box('7 · Opinião sobre a relevância e aplicabilidade do projeto',record.parecer);
    page();font(14,true);write('Escala de avaliação por questão',M,y+12);y+=25;
    box('0,1 a 5,0 · Insatisfatório','Descrição incompleta que não permite interpretação clara das características em foco. Justificar a nota.');
    box('5,1 a 8,0 · Satisfatório','Descrição completa, mas sem clareza suficiente para interpretar a característica em foco.');
    box('8,1 a 10,0 · Muito bom','Descrição completa que permite interpretação clara da característica em foco.');
    y+=15;box('Regra adotada no aplicativo','Notas de 0,0 a 5,0 exigem justificativa.');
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
      const id=3+i*3, binary=atob(p.toDataURL('image/jpeg',.9).split(',')[1]);
      const bytes=Uint8Array.from(binary,ch=>ch.charCodeAt(0));
      object(id,['<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+W+' '+H+'] /Resources << /XObject << /Sheet '+(id+1)+' 0 R >> >> /Contents '+(id+2)+' 0 R >>']);
      object(id+1,['<< /Type /XObject /Subtype /Image /Width '+p.width+' /Height '+p.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>\nstream\n',bytes,'\nendstream']);
      const paint='q '+W+' 0 0 '+H+' 0 0 cm /Sheet Do Q\n';
      object(id+2,['<< /Length '+paint.length+' >>\nstream\n',paint,'endstream']);
      p.width=p.height=1;
    });
    const start=size;
    append('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
    offsets.slice(1).forEach(n=>append(String(n).padStart(10,'0')+' 00000 n \n'));
    append('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n');
    return new Blob(parts,{type:'application/pdf'});
  }
  window.Pdf={save(record){
    const name=record.titulo.replace(/[<>:"/\\|?*\x00-\x1f]/g,' ').trim().slice(0,100)||'Projeto';
    App.download(encode(sheets(record)),name+' - avaliação.pdf');
  }};
})();
