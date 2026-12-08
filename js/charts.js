/**
 * Water Quality Dashboard & Graphs (Chart.js)
 */
(function () {
  const chartInstances = {};

  function renderWaterQualityDashboard() {
    const stationKey = document.getElementById("stationSelect")?.value || "all";
    const data = window.NarmadaStore.WATER_QUALITY_DATA;

    renderKpiCards(stationKey, data);

    if (typeof Chart === "undefined") {
      ["chartPh", "chartDo", "chartBod", "chartTurbidity"].forEach((id) => {
        const canvas = document.getElementById(id);
        if (canvas && canvas.parentElement) {
          canvas.parentElement.innerHTML =
            '<div style="padding:1.5rem;text-align:center;color:#52637a;">Chart.js library requires internet access to render graphs. KPI values above remain available.</div>';
        }
      });
      return;
    }

    if (stationKey === "all") {
      const stationKeys = Object.keys(data.stations);
      const labels = stationKeys.map((k) => data.stations[k].name.split(" ")[0]);
      const latest = (metric) => stationKeys.map((k) => data.stations[k][metric].at(-1));

      drawChart("chartPh", "bar", labels, "pH (Latest)", latest("ph"), "#0d6e6e", 6, 9);
      drawChart("chartDo", "bar", labels, "Dissolved Oxygen (mg/L)", latest("do"), "#16a34a", 0, 10);
      drawChart("chartBod", "bar", labels, "BOD (mg/L)", latest("bod"), "#d97706", 0, 6);
      drawChart("chartTurbidity", "bar", labels, "Turbidity (NTU)", latest("turbidity"), "#0284c7", 0, 14);
    } else {
      const st = data.stations[stationKey];
      const labels = data.months;

      drawChart("chartPh", "line", labels, `${st.name} — pH`, st.ph, "#0d6e6e", 6, 9);
      drawChart("chartDo", "line", labels, `${st.name} — DO (mg/L)`, st.do, "#16a34a", 0, 10);
      drawChart("chartBod", "line", labels, `${st.name} — BOD (mg/L)`, st.bod, "#d97706", 0, 6);
      drawChart("chartTurbidity", "line", labels, `${st.name} — Turbidity (NTU)`, st.turbidity, "#0284c7", 0, 24);
    }
  }

  function renderKpiCards(stationKey, data) {
    const kpiRow = document.getElementById("waterKpiRow");
    if (!kpiRow) return;

    let ph, doVal, bod, turb, badgeText;
    if (stationKey === "all") {
      const keys = Object.keys(data.stations);
      const avg = (metric) =>
        (keys.reduce((acc, k) => acc + data.stations[k][metric].at(-1), 0) / keys.length).toFixed(1);
      ph = avg("ph");
      doVal = avg("do");
      bod = avg("bod");
      turb = avg("turbidity");
      badgeText = "Basin Average (Dec)";
    } else {
      const st = data.stations[stationKey];
      ph = st.ph.at(-1).toFixed(1);
      doVal = st.do.at(-1).toFixed(1);
      bod = st.bod.at(-1).toFixed(1);
      turb = st.turbidity.at(-1).toFixed(1);
      badgeText = st.status;
    }

    const phOk = ph >= 6.5 && ph <= 8.5;
    const doOk = doVal >= 6.0;
    const bodOk = bod <= 3.0;
    const turbOk = turb <= 5.0;

    kpiRow.innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">pH Level • ${badgeText}</div>
        <div class="kpi-val">${ph}</div>
        <span class="badge ${phOk ? "badge-green" : "badge-amber"}">${phOk ? "Within Safe Range (6.5–8.5)" : "Slightly Alkaline"}</span>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Dissolved Oxygen (DO)</div>
        <div class="kpi-val">${doVal} mg/L</div>
        <span class="badge ${doOk ? "badge-green" : "badge-amber"}">${doOk ? "Healthy for Aquatic Life" : "Moderate / Needs Watch"}</span>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">BOD (Organic Load)</div>
        <div class="kpi-val">${bod} mg/L</div>
        <span class="badge ${bodOk ? "badge-green" : "badge-red"}">${bodOk ? "Safe (≤ 3.0 mg/L)" : "Elevated Sewage Load"}</span>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Turbidity</div>
        <div class="kpi-val">${turb} NTU</div>
        <span class="badge ${turbOk ? "badge-green" : "badge-amber"}">${turbOk ? "Clear Water" : "Moderate Silt / Runoff"}</span>
      </div>
    `;
  }

  function drawChart(canvasId, type, labels, datasetLabel, values, color, minY, maxY) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    if (chartInstances[canvasId]) {
      chartInstances[canvasId].destroy();
    }

    chartInstances[canvasId] = new Chart(canvas, {
      type,
      data: {
        labels,
        datasets: [
          {
            label: datasetLabel,
            data: values,
            backgroundColor: type === "bar" ? color + "cc" : color + "24",
            borderColor: color,
            borderWidth: 2.5,
            borderRadius: type === "bar" ? 6 : 0,
            tension: 0.35,
            fill: type === "line",
            pointRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          y: {
            suggestedMin: minY,
            suggestedMax: maxY,
            grid: { color: "#eef2f6" }
          },
          x: {
            grid: { display: false }
          }
        }
      }
    });
  }

  window.NarmadaCharts = {
    renderWaterQualityDashboard
  };
})();
