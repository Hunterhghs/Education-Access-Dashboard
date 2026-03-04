const globalStats = {
  primaryNetEnrollment: 89,
  outOfSchoolChildrenM: 61,
  digitalAccessPercent: 57,
  literacyYouthPercent: 92
};

const regionData = [
  { region: "North America", enrollment: 97, completion: 94, digital: 91, girlBoyParity: 1.0 },
  { region: "Europe", enrollment: 98, completion: 93, digital: 89, girlBoyParity: 1.01 },
  { region: "East Asia", enrollment: 96, completion: 91, digital: 83, girlBoyParity: 1.0 },
  { region: "Latin America", enrollment: 95, completion: 87, digital: 76, girlBoyParity: 1.02 },
  { region: "Middle East", enrollment: 91, completion: 79, digital: 68, girlBoyParity: 0.94 },
  { region: "South Asia", enrollment: 88, completion: 74, digital: 52, girlBoyParity: 0.93 },
  { region: "Sub-Saharan Africa", enrollment: 79, completion: 58, digital: 31, girlBoyParity: 0.89 },
  { region: "Oceania", enrollment: 93, completion: 82, digital: 71, girlBoyParity: 0.98 }
];

const countryRows = [
  { country: "Finland", enrollment: 99, completion: 98, internetSchools: 98, pupilTeacher: 13 },
  { country: "Canada", enrollment: 98, completion: 96, internetSchools: 97, pupilTeacher: 15 },
  { country: "Brazil", enrollment: 95, completion: 83, internetSchools: 79, pupilTeacher: 22 },
  { country: "India", enrollment: 91, completion: 76, internetSchools: 46, pupilTeacher: 26 },
  { country: "Kenya", enrollment: 87, completion: 71, internetSchools: 38, pupilTeacher: 31 },
  { country: "Nigeria", enrollment: 72, completion: 54, internetSchools: 24, pupilTeacher: 37 },
  { country: "Afghanistan", enrollment: 61, completion: 39, internetSchools: 12, pupilTeacher: 43 },
  { country: "Yemen", enrollment: 64, completion: 42, internetSchools: 15, pupilTeacher: 39 }
];

const tabs = [
  {
    id: "overview",
    label: "Overview",
    content: () => `
      <div class="grid-2">
        <article class="panel">
          <h3>Regional Enrollment (Primary)</h3>
          ${rankedBars(regionData, "region", "enrollment", "%")}
        </article>
        <article class="panel">
          <h3>Completion Rate By Region</h3>
          <div class="chart-shell">${barChartSvg(regionData, "region", "completion", 100, "#33b1ff")}</div>
        </article>
      </div>
      <p class="footnote">Source model: UNESCO UIS + World Bank style metrics (demo dataset for dashboard scaffolding).</p>
    `
  },
  {
    id: "enrollment",
    label: "Enrollment",
    content: () => `
      <div class="grid-2">
        <article class="panel">
          <h3>Net Enrollment vs Completion</h3>
          <div class="chart-shell">${dualBarSvg(regionData, "region", "enrollment", "completion", 100)}</div>
          <div class="legend">
            <span><span class="dot" style="background:#33b1ff"></span>Enrollment</span>
            <span><span class="dot" style="background:#43d08a"></span>Completion</span>
          </div>
        </article>
        <article class="panel">
          <h3>Country Focus</h3>
          ${buildCountryTable(countryRows)}
        </article>
      </div>
    `
  },
  {
    id: "outcomes",
    label: "Outcomes",
    content: () => `
      <div class="grid-2">
        <article class="panel">
          <h3>Youth Literacy Proxy By Region</h3>
          <div class="chart-shell">${barChartSvg(regionData.map((r) => ({ ...r, literacy: Math.min(99, Math.round(r.completion + 8)) })), "region", "literacy", 100, "#43d08a")}</div>
        </article>
        <article class="panel">
          <h3>At-Risk Regions</h3>
          ${rankedBars(
            regionData
              .map((r) => ({ region: r.region, risk: Math.round((100 - r.completion) * 0.6 + (100 - r.digital) * 0.4) }))
              .sort((a, b) => b.risk - a.risk),
            "region",
            "risk",
            ""
          )}
        </article>
      </div>
    `
  },
  {
    id: "equity",
    label: "Equity",
    content: () => `
      <div class="grid-2">
        <article class="panel">
          <h3>Gender Parity Index (1.0 is parity)</h3>
          <div class="chart-shell">${barChartSvg(regionData, "region", "girlBoyParity", 1.1, "#ffb020")}</div>
        </article>
        <article class="panel">
          <h3>Parity Watchlist</h3>
          ${buildSimpleTable(
            regionData
              .slice()
              .sort((a, b) => Math.abs(1 - b.girlBoyParity) - Math.abs(1 - a.girlBoyParity))
              .map((r) => ({
                Region: r.region,
                "GPI": r.girlBoyParity.toFixed(2),
                "Gap from parity": Math.abs(1 - r.girlBoyParity).toFixed(2)
              }))
          )}
        </article>
      </div>
    `
  },
  {
    id: "infrastructure",
    label: "Infrastructure",
    content: () => `
      <div class="grid-2">
        <article class="panel">
          <h3>Schools With Reliable Internet Access</h3>
          ${rankedBars(regionData, "region", "digital", "%")}
        </article>
        <article class="panel">
          <h3>Student-Teacher Ratio (Country Sample)</h3>
          <div class="chart-shell">${barChartSvg(countryRows, "country", "pupilTeacher", 50, "#ff5d5d")}</div>
          <p class="footnote">Lower is generally better. Local context may vary.</p>
        </article>
      </div>
    `
  },
  {
    id: "data",
    label: "Data Table",
    content: () => `
      <article class="panel">
        <h3>Country-Level Table (Demo)</h3>
        ${buildCountryTable(countryRows, true)}
      </article>
    `
  }
];

function renderKpis() {
  const kpis = [
    { label: "Primary Net Enrollment", value: `${globalStats.primaryNetEnrollment}%` },
    { label: "Out of School Children", value: `${globalStats.outOfSchoolChildrenM}M` },
    { label: "Schools With Internet", value: `${globalStats.digitalAccessPercent}%` },
    { label: "Youth Literacy", value: `${globalStats.literacyYouthPercent}%` }
  ];

  const kpiGrid = document.getElementById("kpiGrid");
  kpiGrid.innerHTML = kpis
    .map(
      (kpi) => `
      <article class="kpi">
        <p class="kpi-value">${kpi.value}</p>
        <p class="kpi-label">${kpi.label}</p>
      </article>
    `
    )
    .join("");
}

function renderTabs() {
  const tabList = document.getElementById("tabList");
  const sheetContent = document.getElementById("sheetContent");
  const template = document.getElementById("sheetTemplate");

  tabs.forEach((tab, index) => {
    const btn = document.createElement("button");
    btn.className = `tab-btn${index === 0 ? " active" : ""}`;
    btn.id = `tab-${tab.id}`;
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-controls", `panel-${tab.id}`);
    btn.setAttribute("aria-selected", index === 0 ? "true" : "false");
    btn.textContent = tab.label;
    btn.addEventListener("click", () => activateTab(tab.id));
    tabList.appendChild(btn);

    const clone = template.content.cloneNode(true);
    const panel = clone.querySelector(".sheet");
    panel.id = `panel-${tab.id}`;
    panel.innerHTML = tab.content();
    panel.classList.toggle("active", index === 0);
    sheetContent.appendChild(clone);
  });
}

function activateTab(tabId) {
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    const isActive = btn.id === `tab-${tabId}`;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-selected", isActive ? "true" : "false");
  });

  document.querySelectorAll(".sheet").forEach((panel) => {
    panel.classList.toggle("active", panel.id === `panel-${tabId}`);
  });
}

function rankedBars(rows, labelKey, valueKey, suffix = "") {
  const max = Math.max(...rows.map((r) => r[valueKey]));
  return rows
    .slice()
    .sort((a, b) => b[valueKey] - a[valueKey])
    .map(
      (row) => `
      <div class="bar-row">
        <span>${row[labelKey]}</span>
        <div class="track"><div class="fill" style="width:${(row[valueKey] / max) * 100}%"></div></div>
        <span>${row[valueKey]}${suffix}</span>
      </div>
    `
    )
    .join("");
}

function barChartSvg(rows, labelKey, valueKey, max, color) {
  const width = Math.max(620, rows.length * 82);
  const height = 260;
  const pad = 34;
  const innerH = height - pad * 2;
  const barW = (width - pad * 2) / rows.length - 15;

  const bars = rows
    .map((row, i) => {
      const x = pad + i * (barW + 15);
      const val = row[valueKey];
      const h = (val / max) * innerH;
      const y = height - pad - h;
      return `
        <rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="7" fill="${color}" opacity="0.88" />
        <text x="${x + barW / 2}" y="${height - 8}" text-anchor="middle">${row[labelKey]}</text>
      `;
    })
    .join("");

  return `<svg viewBox="0 0 ${width} ${height}" width="100%" height="${height}" aria-label="bar chart">${bars}</svg>`;
}

function dualBarSvg(rows, labelKey, aKey, bKey, max) {
  const width = Math.max(640, rows.length * 95);
  const height = 260;
  const pad = 34;
  const innerH = height - pad * 2;
  const groupW = (width - pad * 2) / rows.length;
  const barW = groupW / 3;

  const bars = rows
    .map((row, i) => {
      const groupX = pad + i * groupW;
      const ah = (row[aKey] / max) * innerH;
      const bh = (row[bKey] / max) * innerH;
      const ay = height - pad - ah;
      const by = height - pad - bh;

      return `
        <rect x="${groupX + 5}" y="${ay}" width="${barW}" height="${ah}" rx="5" fill="#33b1ff" />
        <rect x="${groupX + 8 + barW}" y="${by}" width="${barW}" height="${bh}" rx="5" fill="#43d08a" />
        <text x="${groupX + groupW / 2}" y="${height - 8}" text-anchor="middle">${row[labelKey]}</text>
      `;
    })
    .join("");

  return `<svg viewBox="0 0 ${width} ${height}" width="100%" height="${height}" aria-label="dual bar chart">${bars}</svg>`;
}

function buildCountryTable(rows, expanded = false) {
  const list = expanded ? rows : rows.slice(0, 6);
  return `
    <table class="metric-table">
      <thead>
        <tr>
          <th>Country</th>
          <th>Enrollment %</th>
          <th>Completion %</th>
          <th>Internet %</th>
          <th>Students / Teacher</th>
        </tr>
      </thead>
      <tbody>
        ${list
          .map(
            (row) => `
            <tr>
              <td>${row.country}</td>
              <td>${row.enrollment}</td>
              <td>${row.completion}</td>
              <td>${row.internetSchools}</td>
              <td>${row.pupilTeacher}</td>
            </tr>
          `
          )
          .join("")}
      </tbody>
    </table>
  `;
}

function buildSimpleTable(rows) {
  const cols = Object.keys(rows[0] || {});
  return `
    <table class="metric-table">
      <thead>
        <tr>${cols.map((col) => `<th>${col}</th>`).join("")}</tr>
      </thead>
      <tbody>
        ${rows
          .map(
            (row) => `<tr>${cols.map((col) => `<td>${row[col]}</td>`).join("")}</tr>`
          )
          .join("")}
      </tbody>
    </table>
  `;
}

function init() {
  document.getElementById("lastUpdated").textContent = `Updated ${new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric"
  })}`;
  renderKpis();
  renderTabs();
}

init();
