let chartInstance = null;

document.getElementById("csvFile").addEventListener("change", function (e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (event) {
    processCSV(event.target.result);
  };
  reader.readAsText(file, "UTF-8");
});

document.getElementById("sampleBtn").addEventListener("click", function () {
  const sampleCSV = `الفئة,المبلغ
مبيعات الإلكترونيات,4500
مبيعات الملابس,2300
مبيعات الإلكترونيات,3200
مبيعات الأغذية,1800
مبيعات الملابس,1900
مبيعات الأغذية,2100`;
  processCSV(sampleCSV);
});

function processCSV(text) {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) {
    alert("الملف فارغ أو لا يحتوي على بيانات كافية.");
    return;
  }

  const separator = lines[0].includes(";") ? ";" : ",";
  const grouped = {};
  let total = 0;
  let validRows = 0;

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(separator);
    if (cols.length < 2) continue;

    const category = cols[0].trim() || "غير مصنف";
    const value = parseFloat(cols[1].trim());

    if (!isNaN(value)) {
      grouped[category] = (grouped[category] || 0) + value;
      total += value;
      validRows++;
    }
  }

  if (validRows === 0) {
    alert("تأكد أن العمود الأول نص (الفئة) والعمود الثاني أرقام (القيمة).");
    return;
  }

  const entries = Object.entries(grouped).sort((a, b) => b[1] - a[1]);
  const avg = total / validRows;
  const topCat = entries[0][0];

  document.getElementById("totalVal").textContent = total.toFixed(2);
  document.getElementById("avgVal").textContent = avg.toFixed(2);
  document.getElementById("topCategory").textContent = topCat;
  document.getElementById("rowCount").textContent = validRows;

  document.getElementById("kpiSection").style.display = "grid";
  document.getElementById("chartSection").style.display = "block";
  document.getElementById("tableSection").style.display = "block";

  renderTable(entries, total);
  renderChart(entries);
}

function renderTable(entries, total) {
  const tbody = document.getElementById("summaryBody");
  tbody.innerHTML = "";

  entries.forEach(([category, sum]) => {
    const pct = ((sum / total) * 100).toFixed(1) + "%";
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${category}</td><td>${sum.toFixed(2)}</td><td>${pct}</td>`;
    tbody.appendChild(tr);
  });
}

function renderChart(entries) {
  const ctx = document.getElementById("biChart").getContext("2d");
  if (chartInstance) chartInstance.destroy();

  chartInstance = new Chart(ctx, {
    type: "bar",
    data: {
      labels: entries.map(item => item[0]),
      datasets: [{
        label: "إجمالي القيم حسب الفئة",
        data: entries.map(item => item[1]),
        backgroundColor: "#2563eb"
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: true }
      }
    }
  });
}