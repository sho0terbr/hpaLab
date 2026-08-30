/**
 * HPA CALIBRATOR - GATE TITAN II & POLARSTAR F2
 * Application Core Logic, Math, LocalStorage, Touch/Mobile & Chart.js Integration
 */

// Estado da Aplicação
const AppState = {
  setup: {
    replica: "M4 Polarstar F2",
    bbWeight: 0.28,
    pressure: 85,
    barrel: "363mm 6.03",
    targetFps: 390
  },
  stage1: [], // { id, time, shots: [s1,s2,s3,s4,s5] }
  stage2: [], // { id, pause, shots: [s1,s2,s3,s4,s5] }
  stage3: [], // { id, dwell, count, status, notes }
  stage4: [], // { id, pause, shot1, shot3, shot5, fpsDrop, sealStatus }
  checklist: [false, false, false, false]
};

// Instâncias dos gráficos Chart.js
let chartStage1 = null;
let chartStage2 = null;

// ========================================================
// INICIALIZAÇÃO DO APP
// ========================================================
document.addEventListener("DOMContentLoaded", () => {
  initTabs();
  loadFromLocalStorage();
  bindSetupInputs();
  bindActionButtons();
  bindMobileSetupToggle();
  initCharts();
  renderAllTables();
  updateAllCalculations();
});

// ========================================================
// CONTROLE DE ABAS (TABS)
// ========================================================
function initTabs() {
  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabPanes = document.querySelectorAll(".tab-pane");

  tabBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-tab");

      tabBtns.forEach(b => b.classList.remove("active"));
      tabPanes.forEach(p => p.classList.remove("active"));

      btn.classList.add("active");
      const targetPane = document.getElementById(targetId);
      if (targetPane) targetPane.classList.add("active");

      // Auto-scroll da barra de abas no mobile para manter a aba ativa visível
      btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });

      // Atualizar layout dos gráficos quando a aba for exibida
      if (targetId === "tab-etapa1" && chartStage1) chartStage1.resize();
      if (targetId === "tab-etapa2" && chartStage2) chartStage2.resize();
      if (targetId === "tab-resumo") updateSummaryTab();
    });
  });
}

// ========================================================
// CONTROLE DE EXPANSÃO DO SETUP EM DISPOSITIVOS MÓVEIS
// ========================================================
function bindMobileSetupToggle() {
  const toggleBtn = document.getElementById("btn-toggle-setup");
  const setupGrid = document.getElementById("setup-grid");
  const toggleText = document.getElementById("setup-toggle-text");

  if (!toggleBtn || !setupGrid) return;

  toggleBtn.addEventListener("click", () => {
    const isCollapsed = setupGrid.classList.toggle("collapsed");
    toggleBtn.setAttribute("aria-expanded", !isCollapsed);
    if (toggleText) {
      toggleText.textContent = isCollapsed ? "Mostrar" : "Ocultar";
    }
  });
}

// ========================================================
// BINDING DE INPUTS DO SETUP & BOTÕES
// ========================================================
function bindSetupInputs() {
  const setupFields = [
    { id: "setup-replica", key: "replica", type: "string" },
    { id: "setup-bb-weight", key: "bbWeight", type: "float" },
    { id: "setup-pressure", key: "pressure", type: "int" },
    { id: "setup-barrel", key: "barrel", type: "string" },
    { id: "setup-target-fps", key: "targetFps", type: "int" }
  ];

  setupFields.forEach(field => {
    const el = document.getElementById(field.id);
    if (!el) return;

    el.addEventListener("input", (e) => {
      let val = e.target.value;
      if (field.type === "float") val = parseFloat(val) || 0;
      if (field.type === "int") val = parseInt(val, 10) || 0;

      AppState.setup[field.key] = val;
      saveToLocalStorage();
      updateAllCalculations();
    });
  });
}

function bindActionButtons() {
  // Botões de Adicionar Linhas nas Tabelas
  document.getElementById("btn-add-row-stage1")?.addEventListener("click", () => addRowStage1());
  document.getElementById("btn-add-row-stage2")?.addEventListener("click", () => addRowStage2());
  document.getElementById("btn-add-row-stage3")?.addEventListener("click", () => addRowStage3());
  document.getElementById("btn-add-row-stage4")?.addEventListener("click", () => addRowStage4());

  // Botão Limpar Dados
  document.getElementById("btn-reset-data")?.addEventListener("click", () => {
    if (confirm("Tem certeza que deseja limpar todos os testes gravados?")) {
      localStorage.removeItem("HPA_CALIBRATOR_STATE");
      resetToDefaultState();
      renderAllTables();
      updateAllCalculations();
    }
  });

  // Botão Carregar Exemplo Demo
  document.getElementById("btn-load-demo")?.addEventListener("click", () => {
    loadDemoDataset();
    renderAllTables();
    updateAllCalculations();
  });

  // Botão Exportar Backup JSON
  document.getElementById("btn-export-json")?.addEventListener("click", exportJsonBackup);
}

// ========================================================
// PERSISTÊNCIA LOCAL (LocalStorage)
// ========================================================
function saveToLocalStorage() {
  localStorage.setItem("HPA_CALIBRATOR_STATE", JSON.stringify(AppState));
}

function loadFromLocalStorage() {
  const saved = localStorage.getItem("HPA_CALIBRATOR_STATE");
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      Object.assign(AppState, parsed);
      syncSetupInputsFromState();
    } catch (e) {
      console.error("Erro ao carregar dados salvos:", e);
      resetToDefaultState();
    }
  } else {
    resetToDefaultState();
  }
}

function syncSetupInputsFromState() {
  document.getElementById("setup-replica").value = AppState.setup.replica || "";
  document.getElementById("setup-bb-weight").value = AppState.setup.bbWeight || "0.28";
  document.getElementById("setup-pressure").value = AppState.setup.pressure || 85;
  document.getElementById("setup-barrel").value = AppState.setup.barrel || "";
  document.getElementById("setup-target-fps").value = AppState.setup.targetFps || 390;
}

function resetToDefaultState() {
  AppState.setup = {
    replica: "M4 Polarstar F2",
    bbWeight: 0.28,
    pressure: 85,
    barrel: "363mm 6.03",
    targetFps: 390
  };
  AppState.stage1 = [
    { id: generateId(), time: 15, shots: ["", "", "", "", ""] },
    { id: generateId(), time: 14, shots: ["", "", "", "", ""] },
    { id: generateId(), time: 13, shots: ["", "", "", "", ""] },
    { id: generateId(), time: 12, shots: ["", "", "", "", ""] },
    { id: generateId(), time: 11, shots: ["", "", "", "", ""] },
    { id: generateId(), time: 10, shots: ["", "", "", "", ""] },
    { id: generateId(), time: 9,  shots: ["", "", "", "", ""] },
    { id: generateId(), time: 8,  shots: ["", "", "", "", ""] }
  ];
  AppState.stage2 = [
    { id: generateId(), pause: 8, shots: ["", "", "", "", ""] },
    { id: generateId(), pause: 6, shots: ["", "", "", "", ""] },
    { id: generateId(), pause: 4, shots: ["", "", "", "", ""] },
    { id: generateId(), pause: 2, shots: ["", "", "", "", ""] }
  ];
  AppState.stage3 = [
    { id: generateId(), dwell: 22, count: "10 disparos", status: "OK", notes: "Alimentação 100% lisa" },
    { id: generateId(), dwell: 18, count: "10 disparos", status: "OK", notes: "Sem falhas" },
    { id: generateId(), dwell: 14, count: "10 disparos", status: "OK", notes: "Sem falhas" },
    { id: generateId(), dwell: 10, count: "10 disparos", status: "MISFEED", notes: "Falhou 2 tiros no semi rápido" }
  ];
  AppState.stage4 = [
    { id: generateId(), pause: 4, shot1: 390, shot3: 388, shot5: 389, fpsDrop: "NÃO", sealStatus: "PERFEITA" },
    { id: generateId(), pause: 2, shot1: 390, shot3: 365, shot5: 350, fpsDrop: "SIM", sealStatus: "VEDAÇÃO INCOMPLETA" }
  ];
  syncSetupInputsFromState();
  saveToLocalStorage();
}

function generateId() {
  return "id_" + Math.random().toString(36).substr(2, 9);
}

// ========================================================
// CÁLCULOS MATEMÁTICOS DE BALÍSTICA & ESTATÍSTICA
// ========================================================
function calculateStats(shotsArray, bbWeightGrams) {
  const validShots = shotsArray
    .map(v => parseFloat(v))
    .filter(v => !isNaN(v) && v > 0);

  if (validShots.length === 0) {
    return { count: 0, avg: 0, min: 0, max: 0, spread: 0, sd: 0, joules: 0 };
  }

  const sum = validShots.reduce((acc, val) => acc + val, 0);
  const avg = sum / validShots.length;
  const min = Math.min(...validShots);
  const max = Math.max(...validShots);
  const spread = max - min;

  // Desvio Padrão Amostral
  let sd = 0;
  if (validShots.length > 1) {
    const variance = validShots.reduce((acc, val) => acc + Math.pow(val - avg, 2), 0) / (validShots.length - 1);
    sd = Math.sqrt(variance);
  }

  // Conversão para Joules: E = 0.5 * m * (v * 0.3048)^2
  // m em kg = bbWeightGrams / 1000
  const vMps = avg * 0.3048;
  const joules = 0.5 * (bbWeightGrams / 1000) * Math.pow(vMps, 2);

  return {
    count: validShots.length,
    avg: avg,
    min: min,
    max: max,
    spread: spread,
    sd: sd,
    joules: joules
  };
}

// ========================================================
// RENDERIZAÇÃO DAS TABELAS (COM SUPORTE A TOUCH & KEYPAD)
// ========================================================

// ETAPA 1: MAIN VALVE TIME
function renderTableStage1() {
  const tbody = document.getElementById("tbody-stage1");
  if (!tbody) return;
  tbody.innerHTML = "";

  AppState.stage1.forEach((row, idx) => {
    const stats = calculateStats(row.shots, AppState.setup.bbWeight);
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>
        <input type="number" inputmode="numeric" value="${row.time}" min="1" max="50" step="1" 
          onchange="updateStage1Row(${idx}, 'time', this.value)">
      </td>
      ${[0, 1, 2, 3, 4].map(sIdx => `
        <td>
          <input type="number" inputmode="decimal" placeholder="FPS" value="${row.shots[sIdx] || ''}" min="50" max="700" step="0.1"
            onchange="updateStage1Shot(${idx}, ${sIdx}, this.value)">
        </td>
      `).join("")}
      <td>
        <span class="val-stat avg">${stats.count > 0 ? stats.avg.toFixed(1) : '--'}</span>
      </td>
      <td>
        <span class="val-stat spread">${stats.count > 1 ? `±${(stats.spread/2).toFixed(1)}` : '--'}</span>
      </td>
      <td>
        <span class="val-stat joules">${stats.count > 0 ? `${stats.joules.toFixed(2)} J` : '--'}</span>
      </td>
      <td style="text-align:center;">
        <button class="btn-delete-row" title="Excluir Linha" onclick="deleteRowStage1(${idx})">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function addRowStage1() {
  const lastTime = AppState.stage1.length > 0 ? AppState.stage1[AppState.stage1.length - 1].time - 1 : 15;
  AppState.stage1.push({
    id: generateId(),
    time: Math.max(1, lastTime),
    shots: ["", "", "", "", ""]
  });
  saveToLocalStorage();
  renderTableStage1();
  updateAllCalculations();
}

window.updateStage1Row = function(idx, field, value) {
  AppState.stage1[idx][field] = parseFloat(value) || 0;
  saveToLocalStorage();
  renderTableStage1();
  updateAllCalculations();
};

window.updateStage1Shot = function(rowIdx, shotIdx, value) {
  AppState.stage1[rowIdx].shots[shotIdx] = value;
  saveToLocalStorage();
  renderTableStage1();
  updateAllCalculations();
};

window.deleteRowStage1 = function(idx) {
  AppState.stage1.splice(idx, 1);
  saveToLocalStorage();
  renderTableStage1();
  updateAllCalculations();
};

// ETAPA 2: MAIN VALVE PAUSE
function renderTableStage2() {
  const tbody = document.getElementById("tbody-stage2");
  if (!tbody) return;
  tbody.innerHTML = "";

  AppState.stage2.forEach((row, idx) => {
    const stats = calculateStats(row.shots, AppState.setup.bbWeight);
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>
        <input type="number" inputmode="numeric" value="${row.pause}" min="1" max="25" step="1" 
          onchange="updateStage2Row(${idx}, 'pause', this.value)">
      </td>
      ${[0, 1, 2, 3, 4].map(sIdx => `
        <td>
          <input type="number" inputmode="decimal" placeholder="FPS" value="${row.shots[sIdx] || ''}" min="50" max="700" step="0.1"
            onchange="updateStage2Shot(${idx}, ${sIdx}, this.value)">
        </td>
      `).join("")}
      <td>
        <span class="val-stat avg">${stats.count > 0 ? stats.avg.toFixed(1) : '--'}</span>
      </td>
      <td>
        <span class="val-stat spread">${stats.count > 1 ? `Δ ${stats.spread.toFixed(1)}` : '--'}</span>
      </td>
      <td>
        <span class="val-stat avg">${stats.count > 1 ? `σ ${stats.sd.toFixed(2)}` : '--'}</span>
      </td>
      <td style="text-align:center;">
        <button class="btn-delete-row" title="Excluir Linha" onclick="deleteRowStage2(${idx})">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function addRowStage2() {
  const lastPause = AppState.stage2.length > 0 ? AppState.stage2[AppState.stage2.length - 1].pause - 2 : 8;
  AppState.stage2.push({
    id: generateId(),
    pause: Math.max(1, lastPause),
    shots: ["", "", "", "", ""]
  });
  saveToLocalStorage();
  renderTableStage2();
  updateAllCalculations();
}

window.updateStage2Row = function(idx, field, value) {
  AppState.stage2[idx][field] = parseFloat(value) || 0;
  saveToLocalStorage();
  renderTableStage2();
  updateAllCalculations();
};

window.updateStage2Shot = function(rowIdx, shotIdx, value) {
  AppState.stage2[rowIdx].shots[shotIdx] = value;
  saveToLocalStorage();
  renderTableStage2();
  updateAllCalculations();
};

window.deleteRowStage2 = function(idx) {
  AppState.stage2.splice(idx, 1);
  saveToLocalStorage();
  renderTableStage2();
  updateAllCalculations();
};

// ETAPA 3: NOZZLE VALVE TIME
function renderTableStage3() {
  const tbody = document.getElementById("tbody-stage3");
  if (!tbody) return;
  tbody.innerHTML = "";

  AppState.stage3.forEach((row, idx) => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>
        <input type="number" inputmode="numeric" value="${row.dwell}" min="1" max="50" step="1" 
          onchange="updateStage3Row(${idx}, 'dwell', this.value)">
      </td>
      <td>
        <input type="text" value="${row.count || '10 disparos'}" 
          onchange="updateStage3Row(${idx}, 'count', this.value)">
      </td>
      <td>
        <select onchange="updateStage3Row(${idx}, 'status', this.value)" style="color: ${row.status === 'OK' ? '#2ea043' : row.status === 'MISFEED' ? '#f85149' : '#d29922'}; font-weight: 700;">
          <option value="OK" ${row.status === 'OK' ? 'selected' : ''}>✅ 100% OK (Alimentação Perfeita)</option>
          <option value="MISFEED" ${row.status === 'MISFEED' ? 'selected' : ''}>❌ Falha / Misfeed (Tiro Seco)</option>
          <option value="DOUBLE" ${row.status === 'DOUBLE' ? 'selected' : ''}>⚠️ Duplo Disparo / Engasgo</option>
        </select>
      </td>
      <td>
        <input type="text" placeholder="Notas sobre magazine, mola, etc." value="${row.notes || ''}" 
          onchange="updateStage3Row(${idx}, 'notes', this.value)">
      </td>
      <td style="text-align:center;">
        <button class="btn-delete-row" title="Excluir Linha" onclick="deleteRowStage3(${idx})">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function addRowStage3() {
  const lastDwell = AppState.stage3.length > 0 ? AppState.stage3[AppState.stage3.length - 1].dwell - 2 : 20;
  AppState.stage3.push({
    id: generateId(),
    dwell: Math.max(1, lastDwell),
    count: "10 disparos",
    status: "OK",
    notes: ""
  });
  saveToLocalStorage();
  renderTableStage3();
  updateAllCalculations();
}

window.updateStage3Row = function(idx, field, value) {
  AppState.stage3[idx][field] = field === "dwell" ? (parseFloat(value) || 0) : value;
  saveToLocalStorage();
  renderTableStage3();
  updateAllCalculations();
};

window.deleteRowStage3 = function(idx) {
  AppState.stage3.splice(idx, 1);
  saveToLocalStorage();
  renderTableStage3();
  updateAllCalculations();
};

// ETAPA 4: NOZZLE VALVE PAUSE
function renderTableStage4() {
  const tbody = document.getElementById("tbody-stage4");
  if (!tbody) return;
  tbody.innerHTML = "";

  AppState.stage4.forEach((row, idx) => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>
        <input type="number" inputmode="numeric" value="${row.pause}" min="1" max="25" step="1" 
          onchange="updateStage4Row(${idx}, 'pause', this.value)">
      </td>
      <td>
        <input type="number" inputmode="decimal" placeholder="FPS" value="${row.shot1 || ''}" 
          onchange="updateStage4Row(${idx}, 'shot1', this.value)">
      </td>
      <td>
        <input type="number" inputmode="decimal" placeholder="FPS" value="${row.shot3 || ''}" 
          onchange="updateStage4Row(${idx}, 'shot3', this.value)">
      </td>
      <td>
        <input type="number" inputmode="decimal" placeholder="FPS" value="${row.shot5 || ''}" 
          onchange="updateStage4Row(${idx}, 'shot5', this.value)">
      </td>
      <td>
        <select onchange="updateStage4Row(${idx}, 'fpsDrop', this.value)">
          <option value="NÃO" ${row.fpsDrop === 'NÃO' ? 'selected' : ''}>NÃO (Estável)</option>
          <option value="SIM" ${row.fpsDrop === 'SIM' ? 'selected' : ''}>SIM (FPS Caindo)</option>
        </select>
      </td>
      <td>
        <select onchange="updateStage4Row(${idx}, 'sealStatus', this.value)" style="color: ${row.sealStatus === 'PERFEITA' ? '#2ea043' : '#f85149'}; font-weight: 700;">
          <option value="PERFEITA" ${row.sealStatus === 'PERFEITA' ? 'selected' : ''}>✅ Vedação Perfeita</option>
          <option value="VEDAÇÃO INCOMPLETA" ${row.sealStatus === 'VEDAÇÃO INCOMPLETA' ? 'selected' : ''}>⚠️ Vedação Incompleta</option>
        </select>
      </td>
      <td style="text-align:center;">
        <button class="btn-delete-row" title="Excluir Linha" onclick="deleteRowStage4(${idx})">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function addRowStage4() {
  const lastPause = AppState.stage4.length > 0 ? AppState.stage4[AppState.stage4.length - 1].pause - 1 : 5;
  AppState.stage4.push({
    id: generateId(),
    pause: Math.max(1, lastPause),
    shot1: "",
    shot3: "",
    shot5: "",
    fpsDrop: "NÃO",
    sealStatus: "PERFEITA"
  });
  saveToLocalStorage();
  renderTableStage4();
  updateAllCalculations();
}

window.updateStage4Row = function(idx, field, value) {
  AppState.stage4[idx][field] = (field === "pause" || field.startsWith("shot")) ? (parseFloat(value) || 0) : value;
  saveToLocalStorage();
  renderTableStage4();
  updateAllCalculations();
};

window.deleteRowStage4 = function(idx) {
  AppState.stage4.splice(idx, 1);
  saveToLocalStorage();
  renderTableStage4();
  updateAllCalculations();
};

function renderAllTables() {
  renderTableStage1();
  renderTableStage2();
  renderTableStage3();
  renderTableStage4();
}

// ========================================================
// GRÁFICOS CHART.JS
// ========================================================
function initCharts() {
  const ctx1 = document.getElementById("chart-stage1")?.getContext("2d");
  if (ctx1) {
    chartStage1 = new Chart(ctx1, {
      type: "line",
      data: {
        labels: [],
        datasets: [{
          label: "FPS Médio",
          data: [],
          borderColor: "#00e5ff",
          backgroundColor: "rgba(0, 229, 255, 0.15)",
          borderWidth: 2.5,
          pointBackgroundColor: "#00e5ff",
          pointBorderColor: "#fff",
          pointRadius: 5,
          pointHoverRadius: 7,
          fill: true,
          tension: 0.2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: "#8b949e", font: { family: "Inter" } } },
          tooltip: {
            callbacks: {
              label: (context) => `FPS Médio: ${context.parsed.y} FPS`
            }
          }
        },
        scales: {
          x: {
            title: { display: true, text: "Main Valve Time (ms)", color: "#8b949e" },
            grid: { color: "rgba(255, 255, 255, 0.05)" },
            ticks: { color: "#8b949e" }
          },
          y: {
            title: { display: true, text: "Velocidade (FPS)", color: "#8b949e" },
            grid: { color: "rgba(255, 255, 255, 0.05)" },
            ticks: { color: "#8b949e" }
          }
        }
      }
    });
  }

  const ctx2 = document.getElementById("chart-stage2")?.getContext("2d");
  if (ctx2) {
    chartStage2 = new Chart(ctx2, {
      type: "bar",
      data: {
        labels: [],
        datasets: [{
          label: "Spread (Δ FPS)",
          data: [],
          backgroundColor: "rgba(210, 153, 34, 0.7)",
          borderColor: "#d29922",
          borderWidth: 1.5,
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: "#8b949e", font: { family: "Inter" } } }
        },
        scales: {
          x: {
            title: { display: true, text: "Main Valve Pause (ms)", color: "#8b949e" },
            grid: { color: "rgba(255, 255, 255, 0.05)" },
            ticks: { color: "#8b949e" }
          },
          y: {
            title: { display: true, text: "Variação (Δ FPS)", color: "#8b949e" },
            grid: { color: "rgba(255, 255, 255, 0.05)" },
            ticks: { color: "#8b949e" }
          }
        }
      }
    });
  }
}

// ========================================================
// DIAGNÓSTICO INTELIGENTE & ATUALIZAÇÃO DOS GRÁFICOS
// ========================================================
function updateAllCalculations() {
  updateStage1ChartAndDiagnosis();
  updateStage2ChartAndDiagnosis();
  updateStage3Diagnosis();
  updateStage4Diagnosis();
  updateSummaryTab();
}

function updateStage1ChartAndDiagnosis() {
  const sorted = [...AppState.stage1]
    .map(r => ({ time: r.time, stats: calculateStats(r.shots, AppState.setup.bbWeight) }))
    .filter(r => r.stats.count > 0)
    .sort((a, b) => b.time - a.time); // Ordenar do maior para o menor tempo

  if (chartStage1) {
    // Para o gráfico, exibimos ordenado por tempo crescente
    const chartData = [...sorted].sort((a, b) => a.time - b.time);
    chartStage1.data.labels = chartData.map(d => `${d.time} ms`);
    chartStage1.data.datasets[0].data = chartData.map(d => d.stats.avg.toFixed(1));
    chartStage1.update();
  }

  const diagText = document.getElementById("diagnostic-stage1-text");
  const statusPill = document.getElementById("stage1-status");

  if (sorted.length < 2) {
    if (diagText) diagText.innerHTML = "Insira pelo menos 2 tempos diferentes com disparos registrados para analisar a curva de velocidade.";
    if (statusPill) { statusPill.textContent = "Aguardando mais dados..."; statusPill.className = "status-pill"; }
    return;
  }

  // Identificar FPS Máximo de Platô
  const maxFps = Math.max(...sorted.map(s => s.stats.avg));
  const dropThreshold = maxFps * 0.97; // Queda de mais de 3%

  let dropPointTime = null;
  let optimalTime = null;

  for (let i = 0; i < sorted.length; i++) {
    if (sorted[i].stats.avg < dropThreshold) {
      dropPointTime = sorted[i].time;
      const prev = sorted[i - 1];
      optimalTime = prev ? prev.time + 1 : sorted[i].time + 2;
      break;
    }
  }

  if (dropPointTime !== null) {
    if (statusPill) { statusPill.textContent = `Ponto Ideal: ${optimalTime} ms`; statusPill.className = "status-pill ready"; }
    if (diagText) {
      diagText.innerHTML = `
        <strong>Ponto de Queda Detectado!</strong><br>
        O FPS manteve o platô máximo em <strong>${maxFps.toFixed(1)} FPS</strong> até cerca de <strong>${dropPointTime + 1} ms</strong>, caindo em <strong>${dropPointTime} ms</strong>.<br>
        🎯 <strong>Recomendação Oficial GATE:</strong> Configure o <code>Main Valve Time</code> em <strong>${optimalTime} ms</strong> (patamar estável + 1 ms de margem de eficiência).
      `;
    }
  } else {
    const minTime = sorted[sorted.length - 1].time;
    if (statusPill) { statusPill.textContent = "Velocidade Estável"; statusPill.className = "status-pill ready"; }
    if (diagText) {
      diagText.innerHTML = `
        O FPS permaneceu alto até o menor tempo testado (${minTime} ms: ${sorted[sorted.length - 1].stats.avg.toFixed(1)} FPS).<br>
        <em>Dica: Continue reduzindo o tempo abaixo de ${minTime} ms para encontrar exatamente onde a velocidade começa a cair e economizar mais ar.</em>
      `;
    }
  }
}

function updateStage2ChartAndDiagnosis() {
  const sorted = [...AppState.stage2]
    .map(r => ({ pause: r.pause, stats: calculateStats(r.shots, AppState.setup.bbWeight) }))
    .filter(r => r.stats.count > 1)
    .sort((a, b) => a.pause - b.pause);

  if (chartStage2) {
    chartStage2.data.labels = sorted.map(d => `${d.pause} ms`);
    chartStage2.data.datasets[0].data = sorted.map(d => d.stats.spread.toFixed(1));
    chartStage2.update();
  }

  const diagText = document.getElementById("diagnostic-stage2-text");
  if (sorted.length > 0) {
    const best = sorted.reduce((prev, curr) => (curr.stats.spread < prev.stats.spread ? curr : prev), sorted[0]);
    if (diagText) {
      diagText.innerHTML = `
        🎯 <strong>Melhor Consistência de Pausa:</strong> <strong>${best.pause} ms</strong>.<br>
        Apresentou a menor dispersão de velocidade (Spread de apenas <strong>Δ ${best.stats.spread.toFixed(1)} FPS</strong> / Desvio σ ${best.stats.sd.toFixed(2)}).
      `;
    }
  }
}

function updateStage3Diagnosis() {
  const container = document.getElementById("nozzle-time-recommendation");
  if (!container) return;

  const valid = [...AppState.stage3].filter(r => r.dwell > 0).sort((a, b) => b.dwell - a.dwell);
  const misfeedRow = valid.find(r => r.status === "MISFEED" || r.status === "DOUBLE");

  if (misfeedRow) {
    const safeDwell = misfeedRow.dwell + 3;
    container.className = "recommendation-card success";
    container.innerHTML = `
      <div class="rec-title">🎯 Nozzle Valve Time Recomendado: ${safeDwell} ms</div>
      <p class="rec-desc">Falha detectada em <strong>${misfeedRow.dwell} ms</strong>. Aplicada margem de segurança de <strong>+3 ms</strong> para garantir alimentação 100% perfeita em qualquer taxa de tiro.</p>
    `;
  } else if (valid.length > 0) {
    const lowestOk = valid[valid.length - 1].dwell;
    container.className = "recommendation-card";
    container.innerHTML = `
      <div class="rec-title" style="color:#d29922;">Menor tempo OK testado: ${lowestOk} ms</div>
      <p class="rec-desc">Continue reduzindo o tempo do Nozzle até observar o primeiro tiro seco para encontrar o limite inferior exato.</p>
    `;
  }
}

function updateStage4Diagnosis() {
  const container = document.getElementById("nozzle-pause-recommendation");
  if (!container) return;

  const valid = [...AppState.stage4].filter(r => r.pause > 0).sort((a, b) => b.pause - a.pause);
  const goodRow = valid.find(r => r.fpsDrop === "NÃO" && r.sealStatus === "PERFEITA");

  if (goodRow) {
    container.className = "recommendation-card success";
    container.innerHTML = `
      <div class="rec-title">🎯 Nozzle Valve Pause Recomendado: ${goodRow.pause} ms</div>
      <p class="rec-desc">Garante vedação completa e instantânea entre o nozzle e o hop-up, mantendo FPS idêntico em semi rápido e rajadas.</p>
    `;
  }
}

// ========================================================
// ABA DE RESUMO & FICHA FINAL
// ========================================================
function updateSummaryTab() {
  // Cabeçalho do Resumo
  const sumHeader = document.getElementById("report-setup-summary");
  if (sumHeader) {
    sumHeader.textContent = `${AppState.setup.replica} | ${AppState.setup.pressure} PSI | BB ${AppState.setup.bbWeight}g | Cano: ${AppState.setup.barrel} | Criador: Rafael Augusto (sho0terbr)`;
  }

  // 1. Main Valve Time Recomendado
  const sortedS1 = [...AppState.stage1]
    .map(r => ({ time: r.time, stats: calculateStats(r.shots, AppState.setup.bbWeight) }))
    .filter(r => r.stats.count > 0)
    .sort((a, b) => b.time - a.time);

  let recMainTime = "--";
  let avgFpsCalibrated = "--";
  let avgJoulesCalibrated = "--";
  let spreadCalibrated = "--";

  if (sortedS1.length > 0) {
    const maxFps = Math.max(...sortedS1.map(s => s.stats.avg));
    const dropThreshold = maxFps * 0.97;
    let foundDrop = false;

    for (let i = 0; i < sortedS1.length; i++) {
      if (sortedS1[i].stats.avg < dropThreshold) {
        const prev = sortedS1[i - 1];
        recMainTime = prev ? (prev.time + 1) : (sortedS1[i].time + 2);
        avgFpsCalibrated = prev ? prev.stats.avg.toFixed(1) : sortedS1[0].stats.avg.toFixed(1);
        avgJoulesCalibrated = prev ? prev.stats.joules.toFixed(2) : sortedS1[0].stats.joules.toFixed(2);
        spreadCalibrated = prev ? `± ${(prev.stats.spread / 2).toFixed(1)}` : `± ${(sortedS1[0].stats.spread / 2).toFixed(1)}`;
        foundDrop = true;
        break;
      }
    }

    if (!foundDrop) {
      recMainTime = sortedS1[sortedS1.length - 1].time;
      avgFpsCalibrated = sortedS1[0].stats.avg.toFixed(1);
      avgJoulesCalibrated = sortedS1[0].stats.joules.toFixed(2);
      spreadCalibrated = `± ${(sortedS1[0].stats.spread / 2).toFixed(1)}`;
    }
  }

  document.getElementById("final-main-valve-time").innerHTML = `${recMainTime} <small>ms</small>`;
  document.getElementById("metric-avg-fps").textContent = `${avgFpsCalibrated} FPS`;
  document.getElementById("metric-avg-joules").textContent = `${avgJoulesCalibrated} J`;
  document.getElementById("metric-spread").textContent = `${spreadCalibrated} FPS`;
  document.getElementById("metric-psi").textContent = `${AppState.setup.pressure} PSI`;

  // 2. Main Valve Pause
  const sortedS2 = [...AppState.stage2]
    .map(r => ({ pause: r.pause, stats: calculateStats(r.shots, AppState.setup.bbWeight) }))
    .filter(r => r.stats.count > 1);

  let recMainPause = "6";
  if (sortedS2.length > 0) {
    const best = sortedS2.reduce((prev, curr) => (curr.stats.spread < prev.stats.spread ? curr : prev), sortedS2[0]);
    recMainPause = best.pause;
  }
  document.getElementById("final-main-valve-pause").innerHTML = `${recMainPause} <small>ms</small>`;

  // 3. Nozzle Valve Time
  const validS3 = [...AppState.stage3].filter(r => r.dwell > 0).sort((a, b) => b.dwell - a.dwell);
  const misfeedS3 = validS3.find(r => r.status === "MISFEED" || r.status === "DOUBLE");
  let recNozzleTime = "16";
  if (misfeedS3) {
    recNozzleTime = misfeedS3.dwell + 3;
  } else if (validS3.length > 0) {
    recNozzleTime = validS3[validS3.length - 1].dwell;
  }
  document.getElementById("final-nozzle-valve-time").innerHTML = `${recNozzleTime} <small>ms</small>`;

  // 4. Nozzle Valve Pause
  const validS4 = [...AppState.stage4].filter(r => r.pause > 0);
  const goodS4 = validS4.find(r => r.fpsDrop === "NÃO" && r.sealStatus === "PERFEITA");
  let recNozzlePause = goodS4 ? goodS4.pause : "4";
  document.getElementById("final-nozzle-valve-pause").innerHTML = `${recNozzlePause} <small>ms</small>`;
}

// ========================================================
// CARREGAR DADOS DE EXEMPLO (DEMO DATASET)
// ========================================================
function loadDemoDataset() {
  AppState.setup = {
    replica: "VFC Avalon M4 - Polarstar F2",
    bbWeight: 0.28,
    pressure: 80,
    barrel: "280mm 6.03 Maple Leaf",
    targetFps: 385
  };

  AppState.stage1 = [
    { id: generateId(), time: 15, shots: [386.2, 385.8, 386.5, 385.0, 386.1] },
    { id: generateId(), time: 14, shots: [386.0, 385.5, 386.2, 386.4, 385.8] },
    { id: generateId(), time: 13, shots: [386.3, 385.9, 386.1, 385.4, 386.0] },
    { id: generateId(), time: 12, shots: [385.9, 385.2, 386.0, 385.7, 385.5] },
    { id: generateId(), time: 11, shots: [385.8, 385.0, 385.4, 385.7, 385.2] },
    { id: generateId(), time: 10, shots: [384.5, 383.9, 384.2, 383.8, 384.0] },
    { id: generateId(), time: 9,  shots: [368.5, 365.2, 370.1, 364.8, 366.4] },
    { id: generateId(), time: 8,  shots: [340.2, 338.5, 342.0, 335.6, 339.1] }
  ];

  AppState.stage2 = [
    { id: generateId(), pause: 8, shots: [385.5, 384.8, 386.1, 385.0, 385.9] },
    { id: generateId(), pause: 6, shots: [385.8, 385.4, 385.9, 385.6, 385.7] },
    { id: generateId(), pause: 4, shots: [385.2, 383.5, 386.8, 384.1, 386.0] },
    { id: generateId(), pause: 2, shots: [384.0, 381.2, 386.5, 380.5, 385.1] }
  ];

  AppState.stage3 = [
    { id: generateId(), dwell: 22, count: "15 disparos", status: "OK", notes: "Sem falhas" },
    { id: generateId(), dwell: 18, count: "15 disparos", status: "OK", notes: "Perfeito" },
    { id: generateId(), dwell: 15, count: "15 disparos", status: "OK", notes: "Alimentação 100% mesmo em burst" },
    { id: generateId(), dwell: 12, count: "15 disparos", status: "MISFEED", notes: "Falhou 3 BBs na metade do magazine" },
    { id: generateId(), dwell: 10, count: "15 disparos", status: "MISFEED", notes: "Não alimentou em semi rápido" }
  ];

  AppState.stage4 = [
    { id: generateId(), pause: 5, shot1: 386, shot3: 386, shot5: 385, fpsDrop: "NÃO", sealStatus: "PERFEITA" },
    { id: generateId(), pause: 4, shot1: 386, shot3: 385, shot5: 385, fpsDrop: "NÃO", sealStatus: "PERFEITA" },
    { id: generateId(), pause: 2, shot1: 386, shot3: 362, shot5: 348, fpsDrop: "SIM", sealStatus: "VEDAÇÃO INCOMPLETA" }
  ];

  syncSetupInputsFromState();
  saveToLocalStorage();
}

// ========================================================
// EXPORTAÇÃO DE BACKUP JSON
// ========================================================
function exportJsonBackup() {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(AppState, null, 2));
  const downloadAnchor = document.createElement("a");
  const filename = `calibracao_hpa_${(AppState.setup.replica || "titan2_f2").toLowerCase().replace(/[^a-z0-9]/g, "_")}.json`;
  
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", filename);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}
