import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, AlertTriangle, ClipboardCheck, CalendarCheck, DollarSign, HardHat, FileCheck2, ExternalLink, AlertCircle, Scale, Building2 } from "lucide-react";

// ===== Configuração dos indicadores (metas, pesos, ícones, unidades) =====
const INDICADORES = [
  { key: "RDO", nome: "RDO – Relatório Diário de Obra", meta: ">= 76%", tipo: "maior", unidade: "%", peso: 12, icone: ClipboardCheck, linkBase: "https://example.com/rdo" },
  { key: "ADC", nome: "ADC – Aderência ao Cronograma", meta: ">= 98%", tipo: "maior", unidade: "%", peso: 18, icone: CalendarCheck, linkBase: "https://example.com/adc" },
  { key: "IDC", nome: "IDC – Índice de Desempenho de Custo", meta: "> 80%", tipo: "maior", unidade: "%", peso: 18, icone: DollarSign, linkBase: "https://example.com/idc" },
  { key: "RNC", nome: "RNC – Relatório de Não Conformidade", meta: "<= 20 dias", tipo: "menor", unidade: "dias", peso: 8, icone: AlertCircle, linkBase: "https://example.com/rnc" },
  { key: "IMPO", nome: "IMPO – Impactos de Obra", meta: "<= 15 dias", tipo: "menor", unidade: "dias", peso: 8, icone: AlertTriangle, linkBase: "https://example.com/impo" },
  { key: "TFA", nome: "TFA – Taxa de Frequência de Acidentes", meta: "<= 3%", tipo: "menor", unidade: "%", peso: 18, icone: HardHat, linkBase: "https://example.com/tfa" },
  { key: "TNO", nome: "TNO – Treinamentos Normativos Obrigatórios", meta: ">= 90%", tipo: "maior", unidade: "%", peso: 12, icone: FileCheck2, linkBase: "https://example.com/tno" },
  { key: "NEJ", nome: "NEJ – Notificação Extra Judicial", meta: ">= 80%", tipo: "maior", unidade: "%", peso: 6, icone: Scale, linkBase: "https://example.com/nej" },
];

// ===== Dados fictícios por unidade (substitua pelos seus) =====
const UNIDADES = [
  "Consolidado",
  "Dourados",
  "Sinop",
  "Nova Mutum",
  "Sidrolândia",
  "Balsas",
  "Luis Eduardo Magalhães",
];

const DADOS_POR_UNIDADE = {
  Dourados:     { RDO: 84, ADC: 96, IDC: 88, RNC: 18, IMPO: 14, TFA: 1.2, TNO: 93, NEJ: 82 },
  Sinop:        { RDO: 79, ADC: 97, IDC: 83, RNC: 21, IMPO: 16, TFA: 1.8, TNO: 90, NEJ: 80 },
  "Nova Mutum": { RDO: 85, ADC: 94, IDC: 86, RNC: 17, IMPO: 13, TFA: 0.9, TNO: 95, NEJ: 88 },
  Sidrolândia:  { RDO: 76, ADC: 92, IDC: 81, RNC: 25, IMPO: 18, TFA: 2.5, TNO: 88, NEJ: 77 },
  Balsas:       { RDO: 80, ADC: 98, IDC: 90, RNC: 19, IMPO: 15, TFA: 1.0, TNO: 91, NEJ: 86 },
  "Luis Eduardo Magalhães": { RDO: 82, ADC: 99, IDC: 87, RNC: 20, IMPO: 12, TFA: 0.7, TNO: 92, NEJ: 90 },
};

// Consolidação simples por média (ajuste para regra corporativa se necessário)
function consolidar(dadosMap) {
  const keys = Object.keys(dadosMap);
  const soma = keys.reduce((acc, k) => {
    const d = dadosMap[k];
    for (const ind of INDICADORES) {
      acc[ind.key] = (acc[ind.key] || 0) + (d[ind.key] ?? 0);
    }
    return acc;
  }, {});
  const avg = {};
  for (const ind of INDICADORES) {
    avg[ind.key] = +(soma[ind.key] / keys.length).toFixed(2);
  }
  return avg;
}

const CONSOLIDADO = consolidar(DADOS_POR_UNIDADE);

function avaliarStatus(valor, tipo, limite) {
  if (tipo === "maior") {
    if (valor >= limite) return { cor: "bg-emerald-100 text-emerald-800", texto: "🟢 Dentro da meta", ok: true };
    if (valor >= limite * 0.9) return { cor: "bg-amber-100 text-amber-800", texto: "🟡 Atenção", ok: false };
    return { cor: "bg-red-100 text-red-800", texto: "🔴 Fora da meta", ok: false };
  } else {
    if (valor <= limite) return { cor: "bg-emerald-100 text-emerald-800", texto: "🟢 Dentro da meta", ok: true };
    if (valor <= limite * 1.1) return { cor: "bg-amber-100 text-amber-800", texto: "🟡 Atenção", ok: false };
    return { cor: "bg-red-100 text-red-800", texto: "🔴 Fora da meta", ok: false };
  }
}

export default function App() {
  const [unidade, setUnidade] = useState("Consolidado");

  // Dados atuais conforme filtro
  const dadosAtuais = useMemo(() => {
    if (unidade === "Consolidado") return CONSOLIDADO;
    return DADOS_POR_UNIDADE[unidade] || {};
  }, [unidade]);

  // Preparar indicadores avaliados + barra ponderada
  const avaliados = useMemo(() => {
    return INDICADORES.map((cfg) => {
      const limite = parseFloat(cfg.meta.replace(/[^0-9.]/g, ""));
      const realizado = dadosAtuais[cfg.key];
      return {
        ...cfg,
        realizado,
        limite,
        status: avaliarStatus(realizado, cfg.tipo, limite),
        link: `${cfg.linkBase}?unidade=${encodeURIComponent(unidade)}`,
      };
    });
  }, [dadosAtuais, unidade]);

  const totalPeso = avaliados.reduce((acc, cur) => acc + cur.peso, 0);
  const pontuacao = avaliados.reduce((acc, cur) => acc + (cur.status.ok ? cur.peso : 0), 0);
  const pctOk = Math.round((pontuacao / totalPeso) * 100);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 py-10">
      {/* Cabeçalho */}
      <header className="max-w-6xl mx-auto mb-4 px-4">
        <motion.h1 initial={{opacity:0,y:-10}} animate={{opacity:1,y:0}} className="text-3xl font-bold text-slate-900">
          Painel PPR – Performance de Obra
        </motion.h1>
        <p className="text-sm text-slate-500">Atualizado em 17/10/2025</p>
      </header>

      {/* Filtro por unidade */}
      <section className="max-w-6xl mx-auto px-4 mb-6">
        <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 text-slate-700 text-sm">
            <Building2 className="w-4 h-4"/> Selecione a unidade
          </div>
          <div>
            <select
              value={unidade}
              onChange={(e)=>setUnidade(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-slate-50 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-300"
            >
              {UNIDADES.map(u => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Resumo superior (ponderado) */}
      <section className="max-w-6xl mx-auto mb-8 px-4">
        <motion.div initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="text-sm text-slate-600">Indicadores dentro da meta (ponderado) — <span className="font-medium text-slate-700">{unidade}</span></div>
              <div className="text-2xl font-semibold text-slate-900">{pctOk}% <span className="text-slate-400 text-base">de 100%</span></div>
            </div>
            <div className="w-full sm:w-1/2">
              <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-3 bg-emerald-500" style={{ width: `${pctOk}%` }} />
              </div>
              <div className="flex justify-between text-xs text-slate-500 mt-1"><span>0%</span><span>100%</span></div>
            </div>
            <div className="text-sm">
              Status geral: {pctOk >= 80 ? (
                <span className="text-emerald-700">🟢 Satisfatório</span>
              ) : pctOk >= 60 ? (
                <span className="text-amber-700">🟡 Em atenção</span>
              ) : (
                <span className="text-red-700">🔴 Crítico</span>
              )}
            </div>
          </div>
        </motion.div>
      </section>

      {/* Cards de indicadores clicáveis */}
      <main className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 px-4">
        {avaliados.map((ind, i) => {
          const Icone = ind.icone;
          return (
            <motion.button
              key={i}
              initial={{opacity:0,y:15}} animate={{opacity:1,y:0}} transition={{delay:i*0.05}}
              onClick={() => window.open(ind.link, "_blank")}
              title={`Abrir dados detalhados de ${ind.nome} (${unidade})`}
              className="text-left bg-white p-5 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md hover:-translate-y-0.5 transition transform cursor-pointer group focus:outline-none focus:ring-2 focus:ring-emerald-300"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-slate-800 text-base leading-tight">{ind.nome}</h3>
                  <p className="text-xs text-slate-500 mt-1">Meta: {ind.meta} • Peso: {ind.peso}%</p>
                </div>
                <Icone className="w-6 h-6 text-slate-400 group-hover:text-slate-500" />
              </div>
              <div className="flex items-center justify-between mt-2">
                <div className="text-3xl font-bold text-slate-900">{ind.realizado}{ind.unidade ? ` ${ind.unidade}` : ""}</div>
                <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs ${ind.status.ok ? "bg-emerald-50 text-emerald-700" : ind.status.texto.includes("Atenção") ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-700"}`}>
                  {ind.status.ok ? <TrendingUp className="w-4 h-4"/> : <TrendingDown className="w-4 h-4"/>}
                  {ind.status.texto}
                </div>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-emerald-700 text-xs font-medium">
                <ExternalLink className="w-4 h-4"/> Abrir dados de origem
              </div>
            </motion.button>
          );
        })}
      </main>

      {/* Rodapé / Notas */}
      <section className="max-w-6xl mx-auto mt-8 px-4 pb-10">
        <motion.div initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
          <h4 className="text-sm font-semibold text-slate-700">Observações</h4>
          <ul className="mt-2 text-sm text-slate-600 list-disc pl-5 space-y-1">
            <li>Use o seletor para alternar entre <strong>Consolidado</strong> e as unidades (Dourados, Sinop, Nova Mutum, Sidrolândia, Balsas e Luis Eduardo Magalhães).</li>
            <li>O consolidado é calculado por <em>média simples</em> por indicador (ajuste conforme regra corporativa, se necessário).</li>
            <li>A barra de progresso reflete o percentual ponderado conforme os pesos definidos por indicador.</li>
            <li>Links dos cards trazem a unidade como parâmetro de consulta na URL.</li>
          </ul>
        </motion.div>
      </section>
    </div>
  );
}
