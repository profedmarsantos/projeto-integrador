'use strict';

const Core = (() => {
  const key = 'ifsp.pi.avaliacoes.v1';
  const levels = [0, 50, 75, 100];
  const questionsV1 = [
    {
      title: "Título e resumo",
      help: "O título deve dar uma ideia clara, da maneira mais breve e direta possível, do problema principal que o projeto abordará. O resumo deve sintetizar os pontos mais importantes do projeto — introdução, objetivos e metodologia(s) utilizada(s).",
      items: [
        { id: "1.1", label: "Título identifica claramente o problema principal", weight: 2 },
        { id: "1.2", label: "Título é breve, direto e objetivo", weight: 2 },
        { id: "1.3", label: "Resumo contextualiza o projeto", weight: 2 },
        { id: "1.4", label: "Resumo sintetiza os objetivos", weight: 2 },
        { id: "1.5", label: "Resumo sintetiza a metodologia", weight: 2 }
      ]
    },
    {
      title: "Introdução/justificativa",
      help: "Deve fornecer argumentos que demonstrem aos avaliadores que examinarão o projeto a descrição do problema, a importância e a atualidade do problema a resolver, bem como a pertinência dos objetivos e os possíveis impactos dos resultados esperados, de modo claro e conciso. Deve-se indicar, também, a relevância social, técnica e científica da proposta de investigação, com ênfase no desenvolvimento socioeconômico local, regional e nacional.",
      items: [
        { id: "2.1", label: "Descrição clara e concisa do problema", weight: 2 },
        { id: "2.2", label: "Importância e atualidade do problema", weight: 2 },
        { id: "2.3", label: "Pertinência dos objetivos em relação ao problema", weight: 2 },
        { id: "2.4", label: "Possíveis impactos dos resultados esperados", weight: 2 },
        { id: "2.5", label: "Relevância social, técnica e científica, considerando o desenvolvimento socioeconômico local, regional e nacional", weight: 2 }
      ]
    },
    {
      title: "Objetivos",
      help: "Devem ser de dois tipos: o objetivo geral é o alvo de maior abrangência ao qual o projeto trata de fazer uma contribuição. Os objetivos específicos são metas que se buscam alcançar no âmbito do projeto.",
      items: [
        { id: "3.1", label: "Objetivo geral explícito e abrangente", weight: 4 },
        { id: "3.2", label: "Objetivos específicos apresentados como metas", weight: 4 },
        { id: "3.3", label: "Coerência entre objetivos específicos, objetivo geral e escopo", weight: 2 }
      ]
    },
    {
      title: "Metodologia de desenvolvimento",
      help: "Devem-se definir as abordagens utilizadas para elaboração e desenvolvimento do projeto.",
      items: [
        { id: "4.1", label: "Abordagem metodológica de elaboração definida", weight: 4 },
        { id: "4.2", label: "Procedimentos e etapas de desenvolvimento definidos", weight: 4 },
        { id: "4.3", label: "Coerência da metodologia com os objetivos", weight: 2 }
      ]
    },
    {
      title: "Resultados esperados",
      help: "Deve apresentar de modo claro e conciso os possíveis resultados esperados e o impacto dos mesmos.",
      items: [
        { id: "5.1", label: "Identificação dos possíveis resultados esperados", weight: 4 },
        { id: "5.2", label: "Clareza e concisão na apresentação dos resultados", weight: 2 },
        { id: "5.3", label: "Identificação dos impactos esperados", weight: 4 }
      ]
    },
    {
      title: "Referências bibliográficas",
      help: "Devem ser relevantes para o projeto; conter referências clássicas articuladas a abordagens atuais, de preferência, utilizar referências atuais de artigos científicos, dissertações, teses, livros; evitar o uso de resumos de eventos científicos, jornais e documentos técnicos.",
      items: [
        { id: "6.1", label: "Pertinência das referências ao projeto", weight: 2 },
        { id: "6.2", label: "Articulação entre referências clássicas pertinentes e abordagens atuais", weight: 2 },
        { id: "6.3", label: "Atualidade das referências", weight: 2 },
        { id: "6.4", label: "Preferência por artigos científicos, dissertações, teses e livros", weight: 2 },
        { id: "6.5", label: "Predominância de fontes adequadas, evitando dependência de resumos de eventos, jornais e documentos técnicos", weight: 2 }
      ]
    }
  ];

  // Q2 a Q6 mantêm os enunciados da ficha original.
  const questions = [
    {
      title: 'Título do projeto',
      help: 'O título deve dar uma ideia clara, da maneira mais breve e direta possível, do problema principal que o projeto abordará.',
      items: [
        { id: '1.1', label: 'O título deixa claro o problema principal', weight: 5 },
        { id: '1.2', label: 'O título é breve, direto e objetivo', weight: 5 }
      ]
    },
    {
      title: 'Introdução e justificativa',
      help: questionsV1[1].help,
      items: [
        { id: '2.1', label: 'Descrição clara e concisa do problema', weight: 2 },
        { id: '2.2', label: 'Importância e atualidade do problema', weight: 2 },
        { id: '2.3', label: 'Pertinência dos objetivos', weight: 2 },
        { id: '2.4', label: 'Possíveis impactos dos resultados', weight: 2 },
        { id: '2.5', label: 'Relevância social, técnica e científica', weight: 2 }
      ]
    },
    {
      title: 'Objetivos',
      help: questionsV1[2].help,
      items: [
        { id: '3.1', label: 'Objetivo geral como alvo mais abrangente', weight: 5 },
        { id: '3.2', label: 'Objetivos específicos como metas do projeto', weight: 5 }
      ]
    },
    {
      title: 'Metodologia de desenvolvimento',
      help: questionsV1[3].help,
      items: [
        { id: '4.1', label: 'Abordagens de elaboração e desenvolvimento definidas', weight: 10 }
      ]
    },
    {
      title: 'Resultados esperados',
      help: questionsV1[4].help,
      items: [
        { id: '5.1', label: 'Resultados esperados', weight: 4 },
        { id: '5.2', label: 'Clareza e concisão da apresentação', weight: 2 },
        { id: '5.3', label: 'Impactos dos resultados esperados', weight: 4 }
      ]
    },
    {
      title: 'Referências bibliográficas',
      help: questionsV1[5].help,
      items: [
        { id: '6.1', label: 'Relevância para o projeto', weight: 2 },
        { id: '6.2', label: 'Clássicos articulados a abordagens atuais', weight: 2 },
        { id: '6.3', label: 'Preferência por referências atuais', weight: 2 },
        { id: '6.4', label: 'Preferência por artigos científicos, dissertações, teses e livros', weight: 2 },
        { id: '6.5', label: 'Evita resumos de eventos, jornais e documentos técnicos', weight: 2 }
      ]
    }
  ];

  const currentVersion = '3.0';
  const rubrics = new Map([['1.0', questionsV1], ['2.0', questions], ['3.0', questions]]);

  function usesContinuousScale(record) {
    return record.rubricVersion === '3.0' || record.scoreScale === 'tenths';
  }

  function validLevel(record, level) {
    if (level === null) return true;
    if (usesContinuousScale(record)) return Number.isInteger(level) && level >= 0 && level <= 100;
    return levels.includes(level);
  }

  function questionsFor(record) {
    const selected = rubrics.get(record.rubricVersion);
    if (!selected) throw new Error('Versão de rubrica incompatível.');
    return selected;
  }

  function create(titulo = '', avaliador = '') {
    const now = new Date().toISOString();
    const respostas = {};
    for (const [index, question] of questions.entries()) {
      respostas['q' + (index + 1)] = {
        niveis: Object.fromEntries(question.items.map(item => [item.id, null])),
        observacoes: ''
      };
    }
    // getRandomValues também funciona em HTTP na rede local do celular.
    const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
    const id = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
    return {
      id, rubricVersion: currentVersion, titulo, avaliador, status: 'rascunho',
      createdAt: now, updatedAt: now, finalizedAt: null, respostas, parecer: ''
    };
  }

  function score(record, index) {
    const items = questionsFor(record)[index].items;
    const selected = record.respostas['q' + (index + 1)].niveis;
    let hundredths = 0;
    let count = 0;
    for (const item of items) {
      const level = selected[item.id];
      if (level === null) continue;
      hundredths += item.weight * level;
      count++;
    }
    return { value: Math.round(hundredths / 10) / 10, complete: count === items.length, count };
  }

  function category(value) {
    if (value <= 5) return 'Insatisfatório';
    if (value <= 8) return 'Satisfatório';
    return 'Muito bom';
  }

  function issues(record) {
    const result = [];
    if (!record.titulo.trim()) result.push({ step: 7, message: 'Informe o título do projeto.' });
    if (!record.avaliador.trim()) result.push({ step: 7, message: 'Informe o nome do avaliador.' });
    for (const [step, question] of questionsFor(record).entries()) {
      const { complete, count, value } = score(record, step);
      const prefix = 'Q' + (step + 1) + ' · ' + question.title;
      if (!complete) {
        const missing = question.items.length - count;
        result.push({ step, message: prefix + ' — ' + missing + (missing === 1 ? ' seleção pendente.' : ' seleções pendentes.') });
      } else if (value <= 5 && !record.respostas['q' + (step + 1)].observacoes.trim()) {
        result.push({ step, message: prefix + ' — justifique a nota nas observações.' });
      }
    }
    if (!record.parecer.trim()) result.push({ step: 6, message: 'Q7 · Escreva o parecer final.' });
    return result;
  }

  function isObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  function isDate(value) {
    return typeof value === 'string' &&
      /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(value) &&
      Number.isFinite(Date.parse(value));
  }

  function validate(db) {
    if (!isObject(db) || db.schemaVersion !== 1 || !Array.isArray(db.avaliacoes)) {
      throw new Error('Formato ou versão de backup incompatível.');
    }
    const ids = new Set();
    for (const record of db.avaliacoes) {
      if (!isObject(record) || !rubrics.has(record.rubricVersion) ||
          (record.scoreScale !== undefined && record.scoreScale !== 'tenths') ||
          !['id', 'titulo', 'avaliador', 'parecer'].every(field => typeof record[field] === 'string') ||
          !record.id.trim() || ids.has(record.id) ||
          !['rascunho', 'finalizada'].includes(record.status) ||
          !isDate(record.createdAt) || !isDate(record.updatedAt) ||
          (record.status === 'finalizada' ? !isDate(record.finalizedAt) : record.finalizedAt !== null) ||
          !isObject(record.respostas) || Object.keys(record.respostas).length !== questionsFor(record).length) {
        throw new Error('Avaliação inválida, duplicada ou com versão de rubrica incompatível.');
      }
      ids.add(record.id);
      for (const [index, question] of questionsFor(record).entries()) {
        const answer = record.respostas['q' + (index + 1)];
        if (!isObject(answer) || typeof answer.observacoes !== 'string' ||
            !isObject(answer.niveis) || Object.keys(answer.niveis).length !== question.items.length ||
            !question.items.every(({ id }) => validLevel(record, answer.niveis[id]))) {
          throw new Error('Respostas inválidas na questão ' + (index + 1) + '.');
        }
      }
      if (record.status === 'finalizada' && issues(record).length) {
        throw new Error('A avaliação finalizada contém pendências.');
      }
    }
    return db;
  }

  function store(storage) {
    let snapshot;
    let loadError = '';
    let db = { schemaVersion: 1, avaliacoes: [] };
    try {
      snapshot = storage.getItem(key);
      if (snapshot !== null) db = validate(JSON.parse(snapshot));
    } catch {
      loadError = 'Não foi possível ler as avaliações locais. Os dados existentes foram preservados.';
    }

    const state = {
      db, error: loadError,
      save() {
        try {
          if (loadError) throw new Error(loadError);
          if (storage.getItem(key) !== snapshot) {
            throw new Error('Os dados mudaram em outra aba. Exporte sua cópia antes de recarregar.');
          }
          const next = JSON.stringify(validate(state.db));
          storage.setItem(key, next);
          snapshot = next;
          state.error = '';
        } catch (cause) {
          state.error = cause.name === 'QuotaExceededError'
            ? 'Armazenamento cheio. Exporte um backup para preservar as alterações.'
            : (cause.name === 'SecurityError' ? 'O navegador bloqueou o armazenamento local.' : cause.message);
          throw new Error(state.error, { cause });
        }
      }
    };
    return state;
  }

  return { key, levels, questions, questionsFor, usesContinuousScale, create, score, category, issues, validate, store };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Core;
if (typeof window !== 'undefined') window.Core = Core;
