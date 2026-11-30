/* Fóruns de sócios Apllos — dados dos fóruns, apuração e calendário. Usado pela página (window.AF) e pelo gerador do PDF (require). */
(function(){
"use strict";
const FORUNS = [
  {id:"alocacao", nome:"Alocação", cor:"--f1",
   proposito:"Quem está em qual projeto, quem está disponível e o que entra nas próximas semanas.",
   pauta:["Alocação por projeto e por pessoa","Bancada e disponibilidade","Novas demandas e conflitos de agenda","Necessidade de contratação ou de parceiros"]},
  {id:"pipe", nome:"Pipe de sócio", cor:"--f2",
   proposito:"As oportunidades de cada sócio, onde estão travadas e que apoio precisam para fechar.",
   pauta:["Oportunidades por sócio e por cliente","Propostas em elaboração e prazos","Previsão de fechamento e receita","Apoio técnico e comercial entre sócios"]},
  {id:"geral", nome:"Reunião geral de sócios", sub:"Inovação e estratégia", cor:"--f3",
   proposito:"A direção da Apllos: ofertas, parcerias, investimentos e as decisões que envolvem todos os sócios.",
   pauta:["Estratégia e prioridades do período","Novas ofertas, aceleradores e inovação","Parcerias e posicionamento de mercado","Decisões que pedem consenso dos sócios"]},
  {id:"financeiro", nome:"Resultado financeiro e indicadores", cor:"--f4",
   proposito:"Como a empresa está performando e onde agir: resultado, margem, caixa e utilização.",
   pauta:["Faturamento, margem e resultado","Caixa e recebíveis","Margem por projeto e por cliente","Indicadores de utilização e de produtividade"]},
  {id:"rh", nome:"Avaliação e RH", sub:"Aumentos e promoções", cor:"--f5",
   proposito:"As decisões sobre pessoas: ciclos de avaliação, aumentos, promoções e movimentações.",
   pauta:["Ciclo de avaliação de desempenho","Aumentos, promoções e enquadramento","Contratações e desligamentos","Planos de desenvolvimento"]},
  {id:"planejamento", nome:"Planejamento financeiro do próximo ano", sub:"Orçamento", cor:"--f6",
   proposito:"O orçamento do ano seguinte: metas de receita, custos, investimentos e a divisão das metas entre os sócios.",
   pauta:["Metas de faturamento e de margem","Orçamento de custos e de despesas","Investimentos em ofertas, pessoas e marketing","Metas por sócio e por frente"]},
  {id:"marketing", nome:"Marketing, eventos e material de venda", cor:"--f7",
   proposito:"Como a Apllos aparece no mercado: eventos, conteúdo, cases e o material que apoia as vendas.",
   pauta:["Calendário de eventos e participações","Cases, conteúdo e redes sociais","Material de venda, propostas e apresentações institucionais","Ações com parceiros (SAP, Databricks e outros)"]},
  {id:"ti", nome:"TI, LGPD e IA", sub:"Plataformas e segurança", cor:"--f8",
   proposito:"As regras e as ferramentas da Apllos: proteção de dados, uso de IA no trabalho e nos clientes e as plataformas que usamos.",
   pauta:["LGPD: dados de clientes e de colaboradores, incidentes e contratos","Uso de IA: políticas, ferramentas aprovadas e cuidados com dados de clientes","Plataformas e licenças: ferramentas internas, custos e acessos","Segurança da informação e exigências de clientes"]},
];

const FREQ = [["semanal","Semanal"],["quinzenal","Quinzenal"],["mensal","Mensal"],["trimestral","Trimestral"],["semestral","Semestral"],["anual","Anual"]];
const ORDEM_FREQ = {anual:0, semestral:1, trimestral:2, mensal:3, quinzenal:4, semanal:5};      // menor primeiro
const DIAS = [["1","Segunda"],["2","Terça"],["3","Quarta"],["4","Quinta"],["5","Sexta"]];
const HORARIOS = ["08:00","09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00","18:00","19:00"].map(h => [h, h.replace(":00","h")]);
const SEMANAS = [["1","1ª semana"],["2","2ª semana"],["3","3ª semana"],["4","4ª semana"],["5","Última semana"]];

/* Em que mês do ciclo cada fórum cai, para espalhar os trimestrais e semestrais em vez de concentrá-los no mesmo mês.
   trimestral: mês do trimestre (0 = jan/abr/jul/out, 1 = fev/mai/ago/nov, 2 = mar/jun/set/dez)
   semestral: mês do semestre (0 = jan/jul … 3 = abr/out); anual: mês (9 = outubro). */
const CICLO = {
  financeiro:   {trimestral:0, semestral:0, anual:9},   // fecha o trimestre anterior
  ti:           {trimestral:1, semestral:1, anual:9},
  marketing:    {trimestral:1, semestral:4, anual:10},  // novembro planeja os eventos do ano seguinte
  rh:           {trimestral:2, semestral:2, anual:11},  // dezembro: ciclo de aumentos e promoções
  planejamento: {trimestral:0, semestral:3, anual:9},   // abril revisa; outubro monta o orçamento do ano seguinte
};
const cicloDe = (id, freq) => ((CICLO[id] || {})[freq] ?? (freq === "anual" ? 9 : 0));

/* Feriados de São Paulo (capital) e emendas: nenhum fórum cai nesses dias. */
const FERIADOS = {
  "2026-12-24":"Véspera de Natal","2026-12-25":"Natal","2026-12-31":"Véspera de Ano-Novo",
  "2027-01-01":"Confraternização Universal","2027-01-25":"Aniversário de São Paulo",
  "2027-02-08":"Carnaval","2027-02-09":"Carnaval","2027-02-10":"Quarta-feira de Cinzas",
  "2027-03-26":"Sexta-feira Santa","2027-04-21":"Tiradentes",
  "2027-05-27":"Corpus Christi","2027-05-28":"Emenda de Corpus Christi",
  "2027-07-09":"Revolução Constitucionalista",
  "2027-09-06":"Emenda da Independência","2027-09-07":"Independência",
  "2027-10-11":"Emenda de Nossa Senhora Aparecida","2027-10-12":"Nossa Senhora Aparecida",
  "2027-11-01":"Emenda de Finados","2027-11-02":"Finados","2027-11-15":"Proclamação da República","2027-11-20":"Consciência Negra",
  "2027-12-24":"Véspera de Natal","2027-12-25":"Natal","2027-12-31":"Véspera de Ano-Novo",
  "2028-01-01":"Confraternização Universal","2028-01-24":"Emenda do Aniversário de São Paulo","2028-01-25":"Aniversário de São Paulo",
  "2028-02-28":"Carnaval","2028-02-29":"Carnaval","2028-03-01":"Quarta-feira de Cinzas",
  "2028-04-14":"Sexta-feira Santa","2028-04-21":"Tiradentes","2028-05-01":"Dia do Trabalho",
  "2028-06-15":"Corpus Christi","2028-06-16":"Emenda de Corpus Christi",
};
/* Semanas esvaziadas, mas não bloqueadas: só recebem fórum se não houver outra opção. */
const EVITAR = [["2026-12-28","2026-12-30"],["2027-12-27","2027-12-30"]];
/* Férias coletivas: as duas primeiras semanas de janeiro. */
const FERIAS = [["2027-01-01","2027-01-15"],["2028-01-01","2028-01-14"]];

const iso = d => d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0");
const deIso = s => { const [y,m,d] = s.split("-").map(Number); return new Date(y, m-1, d); };
const somaDias = (d, n) => { const x = new Date(d); x.setDate(x.getDate()+n); return x; };
function bloqueio(d){
  const k = iso(d);
  if (FERIADOS[k]) return FERIADOS[k];
  for (const [a,b] of FERIAS) if (k >= a && k <= b) return "Férias coletivas";
  return "";
}
const util = d => d.getDay() >= 1 && d.getDay() <= 5 && !bloqueio(d);

/* Início efetivo do mês: o primeiro dia depois das férias, quando o mês começa nelas. */
function inicioMes(ano, mes){
  let d = new Date(ano, mes, 1);
  for (const [a,b] of FERIAS) if (iso(d) >= a && iso(d) <= b) d = somaDias(deIso(b), 1);
  return d;
}
function nthWeekday(ano, mes, dow, n){        // n=5 → última; semanas contadas a partir do início efetivo do mês
  if (n >= 5){ const d = new Date(ano, mes+1, 0); while (d.getDay() !== dow) d.setDate(d.getDate()-1); return d; }
  const d = inicioMes(ano, mes); while (d.getDay() !== dow) d.setDate(d.getDate()+1); d.setDate(d.getDate() + 7*(n-1));
  return d.getMonth() === mes ? d : nthWeekday(ano, mes, dow, 5);
}

function conta(lista){ const c = {}; for (const x of lista) if (x) c[x] = (c[x]||0) + 1; return c; }
function campeao(c, desempate){
  const ks = Object.keys(c); if (!ks.length) return {v:"", empate:false};
  const max = Math.max(...ks.map(k => c[k])); let top = ks.filter(k => c[k] === max);
  if (desempate) top.sort(desempate);
  return {v: top[0], empate: top.length > 1, max, top};
}
function apura(votos){
  const out = {};
  for (const f of FORUNS){
    const rs = votos.map(v => (v.foruns || {})[f.id] || {});
    const cf = conta(rs.map(r => r.freq)), cd = conta(rs.map(r => r.dia)), cp = conta(rs.map(r => r.horario)),
          cs = conta(rs.map(r => r.semana)), cl = conta(rs.map(r => r.lider));
    out[f.id] = {
      cf, cd, cp, cs, cl,
      freq: campeao(cf, (a,b) => ORDEM_FREQ[a] - ORDEM_FREQ[b]),
      dia: campeao(cd, (a,b) => a - b), horario: campeao(cp, (a,b) => a < b ? -1 : 1),
      semana: campeao(cs, (a,b) => a - b), lider: campeao(cl),
      comentarios: votos.map(v => ({nome: v.nome, t: ((v.foruns||{})[f.id]||{}).comentario})).filter(x => x.t),
    };
  }
  return out;
}

/* Calendário de 12 meses a partir de (ano, mes 1-12).
   Regras: nunca em feriado, emenda ou férias; no máximo um fórum por dia sempre que houver dia livre.
   Os mais frequentes são fixados primeiro; os demais procuram o dia útil livre mais próximo da data votada,
   primeiro na mesma semana (para frente, depois para trás), depois nas semanas vizinhas, sem sair do mês. */
function agenda(A, ano, mes){
  const ini = new Date(ano, mes-1, 1), fim = new Date(ano, mes-1+12, 0);
  const regras = FORUNS.filter(f => A[f.id].freq.v).map(f => ({f, freq: A[f.id].freq.v, dow: Number(A[f.id].dia.v || 1),
    per: A[f.id].horario.v || "09:00", sem: Number(A[f.id].semana.v || 1), semOpcoes: A[f.id].semana.top || [], lider: A[f.id].lider.v}));
  regras.sort((a,b) => ORDEM_FREQ[b.freq] - ORDEM_FREQ[a.freq]);   // estável: dentro da mesma frequência, a ordem dos fóruns
  const porDia = {}, evs = [];
  const livre = d => util(d) && !(porDia[iso(d)] || []).length;
  function encaixa(alvo, primeiroDia){
    const mesAlvo = alvo.getMonth(), noMes = d => d.getMonth() === mesAlvo && d >= primeiroDia && d <= fim;
    if (noMes(alvo) && livre(alvo)) return alvo;
    const cands = [];
    for (let k = 1; k <= 25; k++) for (const s of [k, -k]){ const d = somaDias(alvo, s); if (noMes(d)) cands.push(d); }
    const seg = d => somaDias(d, -((d.getDay()+6)%7)), s0 = seg(alvo);
    const semana = d => Math.round((seg(d) - s0) / 864e5 / 7);
    const carga = d => { let n = 0; for (let i = 0; i < 5; i++) n += (porDia[iso(somaDias(seg(d), i))] || []).length; return n; };
    // espalha: mesma semana primeiro, mas uma semana já com 2 fóruns perde para a seguinte
    const nota = d => 3*Math.abs(semana(d)) + (semana(d) < 0 ? 1 : 0) + 2*carga(d) + Math.abs(d - alvo)/864e5/10;
    cands.sort((a,b) => nota(a) - nota(b) || b - a);
    return cands.find(livre) || cands.find(util) || alvo;
  }
  for (const r of regras){
    const alvos = [];
    if (r.freq === "semanal" || r.freq === "quinzenal"){
      const passo = r.freq === "semanal" ? 7 : 14;
      const d = inicioMes(ini.getFullYear(), ini.getMonth()); while (d.getDay() !== r.dow) d.setDate(d.getDate()+1);
      for (; d <= fim; d.setDate(d.getDate()+passo)) alvos.push(new Date(d));
    } else {
      const c = cicloDe(r.f.id, r.freq);
      for (let k = 0; k < 12; k++){
        const m = mes-1+k, mm = ((m % 12) + 12) % 12, yy = ano + Math.floor(m/12);
        if (r.freq === "trimestral" && mm % 3 !== c) continue;
        if (r.freq === "semestral" && mm % 6 !== c) continue;
        if (r.freq === "anual" && mm !== c) continue;
        let n = r.sem;
        if (r.semOpcoes.length !== 1){           // semana sem voto ou empatada: a menos ocupada entre as opções
          const ops = (r.semOpcoes.length ? r.semOpcoes : ["1","2","3","4"]).map(Number);
          const ocup = k => { const d = nthWeekday(yy, mm, r.dow, k), s = somaDias(d, -((d.getDay()+6)%7)); let c = 0;
            for (let i = 0; i < 5; i++) c += (porDia[iso(somaDias(s, i))] || []).length;
            return c + (livre(d) ? 0 : 10) + (EVITAR.some(([a,b]) => iso(d) >= a && iso(d) <= b) ? 5 : 0); };
          n = ops.slice().sort((a,b) => ocup(a) - ocup(b) || a - b)[0];
        }
        alvos.push(nthWeekday(yy, mm, r.dow, n));
      }
    }
    for (const alvo of alvos){
      if (alvo < ini || alvo > fim) continue;
      const d = encaixa(alvo, inicioMes(alvo.getFullYear(), alvo.getMonth()));
      const moved = iso(d) !== iso(alvo);
      const motivo = !moved ? "" : bloqueio(alvo) ? bloqueio(alvo) : "outro fórum no mesmo dia";
      const e = {d, data: iso(d), alvo: iso(alvo), f: r.f, id: r.f.id, per: r.per, moved, motivo, lider: r.lider, freq: r.freq};
      (porDia[iso(d)] ||= []).push(e); evs.push(e);
    }
  }
  evs.sort((a,b) => a.d - b.d || (a.per < b.per ? -1 : 1));
  return {evs, ini, fim, regras};
}

const API = {FORUNS, FREQ, ORDEM_FREQ, DIAS, HORARIOS, SEMANAS, CICLO, FERIADOS, FERIAS, EVITAR, iso, deIso, bloqueio, util, apura, agenda, cicloDe};
if (typeof module !== "undefined" && module.exports) module.exports = API; else window.AF = API;
})();
