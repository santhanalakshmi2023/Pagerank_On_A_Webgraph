console.log("Enhanced Clusters.js loaded");

let allSampleData = [];
let currentSort = { column: -1, ascending: true };

document.addEventListener("DOMContentLoaded", loadClusters);

async function loadClusters() {
  const tableBody = document.getElementById("cluster-table-body");
  const clusterCards = document.getElementById("cluster-cards");
  const interpretationText = document.getElementById("interpretation-text");

  try {
    const resp = await fetchAPI("/clusters");
    const centroids = await fetchAPI("/centroids");

    const sample = resp.sample || [];
    const distribution = resp.distribution || {};
    allSampleData = sample;

    // Cluster labels and colors
    const clusterInfo = {
      0: { label: "Ordinary Users", color: "#4e73df", desc: "Small Influence Users" },
      1: { label: "Connected Users", color: "#1cc88a", desc: "Moderately Connected Users" },
      2: { label: "Hub Nodes", color: "#36b9cc", desc: "Influencers / Hubs" },
      3: { label: "Super Active", color: "#f6c23e", desc: "Super Nodes (Rare high-impact users)" }
    };

    // Create Summary Cards
    const total = Object.values(distribution).reduce((a, b) => a + b, 0);
    clusterCards.innerHTML = Object.keys(distribution).map(c => {
      const info = clusterInfo[c];
      const count = distribution[c];
      const percentage = ((count / total) * 100).toFixed(2);
      
      // Calculate averages for this cluster
      const clusterNodes = sample.filter(n => n.cluster == c);
      const avgRank = clusterNodes.length > 0 
        ? (clusterNodes.reduce((sum, n) => sum + Number(n.rank), 0) / clusterNodes.length).toExponential(2)
        : "N/A";
      const avgIn = clusterNodes.length > 0
        ? (clusterNodes.reduce((sum, n) => sum + Number(n.inDegree), 0) / clusterNodes.length).toFixed(1)
        : "N/A";
      const avgOut = clusterNodes.length > 0
        ? (clusterNodes.reduce((sum, n) => sum + Number(n.outDegree), 0) / clusterNodes.length).toFixed(1)
        : "N/A";

      return `
        <div class="cluster-summary-card" style="border-left-color: ${info.color};">
          <h4 style="color: ${info.color};">Cluster ${c}</h4>
          <div class="cluster-label" style="background: ${info.color}22; color: ${info.color};">
            ${info.label}
          </div>
          <div class="cluster-count" style="color: ${info.color};">
            ${count.toLocaleString()}
          </div>
          <div style="font-size: 13px; color: var(--secondary); margin-top: 4px;">
            ${percentage}% of network
          </div>
          <div class="cluster-stats">
            <div>Avg PageRank: <strong>${avgRank}</strong></div>
            <div>Avg In-Degree: <strong>${avgIn}</strong></div>
            <div>Avg Out-Degree: <strong>${avgOut}</strong></div>
          </div>
        </div>
      `;
    }).join("");

    // Interpretation
    interpretationText.innerHTML = `
      <strong>Cluster 0</strong> dominates the network (${((distribution[0] / total) * 100).toFixed(1)}%). 
      These represent ordinary users with low influence and minimal connections.
      <br><br>
      <strong>Cluster 1</strong> consists of moderately connected users (${((distribution[1] / total) * 100).toFixed(1)}%) 
      who form local communities with average connectivity.
      <br><br>
      <strong>Cluster 2</strong> represents hub nodes (${((distribution[2] / total) * 100).toFixed(2)}%) 
      with significantly higher connectivity, acting as network bridges.
      <br><br>
      <strong>Cluster 3</strong> contains rare super nodes (${((distribution[3] / total) * 100).toFixed(3)}%) 
      with extremely high degree and influence, forming the network core.
    `;

    // Draw Distribution Chart
    const labels = Object.keys(distribution).map(c => clusterInfo[c].label);
    const values = Object.values(distribution);
    const colors = Object.keys(distribution).map(c => clusterInfo[c].color);

    new Chart(document.getElementById("clusterDistChart"), {
      type: "pie",
      data: {
        labels: labels,
        datasets: [{
          data: values,
          backgroundColor: colors,
          borderWidth: 2,
          borderColor: '#fff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              padding: 15,
              font: { size: 13, weight: '600' }
            }
          },
          tooltip: {
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            padding: 12,
            titleFont: { size: 14, weight: '600' },
            bodyFont: { size: 13 },
            callbacks: {
              label: function(context) {
                const count = context.parsed;
                const percentage = ((count / total) * 100).toFixed(2);
                return [
                  context.label,
                  count.toLocaleString() + ' nodes (' + percentage + '%)'
                ];
              }
            }
          }
        }
      }
    });

    // Display Centroids
    const centroidList = document.getElementById("centroid-list");
    centroidList.innerHTML = centroids.map(c => {
      const info = clusterInfo[c.cluster];
      return `
        <div class="centroid-item" style="border-left-color: ${info.color};">
          <h4 style="color: ${info.color};">Cluster ${c.cluster} - ${info.label}</h4>
          <div class="centroid-metrics">
            <div class="metric-row">
              <span class="metric-label">Avg PageRank:</span>
              <span class="metric-value">${Number(c.x).toExponential(2)}</span>
            </div>
            <div class="metric-row">
              <span class="metric-label">Avg In-Degree:</span>
              <span class="metric-value">${Number(c.y).toFixed(2)}</span>
            </div>
            <div class="metric-row">
              <span class="metric-label">Avg Out-Degree:</span>
              <span class="metric-value">${Number(c.z).toFixed(2)}</span>
            </div>
          </div>
        </div>
      `;
    }).join("");

    // Populate cluster filter
    const clusterFilter = document.getElementById("cluster-filter");
    clusterFilter.innerHTML = '<option value="">All Clusters</option>' + 
      Object.keys(distribution).map(c => 
        `<option value="${c}">Cluster ${c} - ${clusterInfo[c].label}</option>`
      ).join("");

    // Display Sample Table
    displayTable(sample.slice(0, 30));

    // Setup table search and filter
    setupTableControls();

  } catch (err) {
    document.getElementById("cluster-error").textContent =
      "Error loading clusters: " + err.message;
  }
}

function displayTable(data) {
  const tableBody = document.getElementById("cluster-table-body");
  
  if (data.length === 0) {
    tableBody.innerHTML = '<tr><td colspan="5" class="loading-text">No results found</td></tr>';
    return;
  }

  tableBody.innerHTML = data.map(row => `
    <tr onclick="showNodeProfile(${row.node}, ${row.rank}, ${row.inDegree}, ${row.outDegree}, ${row.cluster})">
      <td>${row.node}</td>
      <td style="font-family: monospace;">${Number(row.rank).toExponential(6)}</td>
      <td>${row.inDegree}</td>
      <td>${row.outDegree}</td>
      <td><span class="cluster-tag cluster-${row.cluster}">Cluster ${row.cluster}</span></td>
    </tr>
  `).join("");
}

function setupTableControls() {
  const searchInput = document.getElementById("table-search");
  const clusterFilter = document.getElementById("cluster-filter");

  searchInput.addEventListener("input", filterTable);
  clusterFilter.addEventListener("change", filterTable);
}

function filterTable() {
  const searchValue = document.getElementById("table-search").value.toLowerCase();
  const clusterValue = document.getElementById("cluster-filter").value;

  let filtered = allSampleData;

  // Filter by cluster
  if (clusterValue !== "") {
    filtered = filtered.filter(row => row.cluster == clusterValue);
  }

  // Filter by search
  if (searchValue) {
    filtered = filtered.filter(row => 
      row.node.toString().includes(searchValue)
    );
  }

  displayTable(filtered.slice(0, 30));
}

function sortTable(columnIndex) {
  const fields = ['node', 'rank', 'inDegree', 'outDegree', 'cluster'];
  const field = fields[columnIndex];

  if (currentSort.column === columnIndex) {
    currentSort.ascending = !currentSort.ascending;
  } else {
    currentSort.column = columnIndex;
    currentSort.ascending = true;
  }

  allSampleData.sort((a, b) => {
    let valA = a[field];
    let valB = b[field];

    if (field === 'rank') {
      valA = Number(valA);
      valB = Number(valB);
    }

    if (valA < valB) return currentSort.ascending ? -1 : 1;
    if (valA > valB) return currentSort.ascending ? 1 : -1;
    return 0;
  });

  filterTable();
}

function showNodeProfile(node, rank, inDegree, outDegree, cluster) {
  const sidePanel = document.getElementById("side-panel");
  const content = document.getElementById("side-panel-content");

  const clusterLabels = {
    0: "Ordinary Users",
    1: "Connected Users",
    2: "Hub Nodes",
    3: "Super Active"
  };

  const influence = getInfluenceLevel(Number(rank));

  content.innerHTML = `
    <div class="profile-section">
      <h4>Node ID</h4>
      <p>${node}</p>
    </div>

    <div class="profile-section">
      <h4>Cluster</h4>
      <p><span class="cluster-tag cluster-${cluster}">${clusterLabels[cluster] || 'Cluster ' + cluster}</span></p>
    </div>

    <div class="profile-section">
      <h4>PageRank</h4>
      <p style="font-family: monospace;">${Number(rank).toExponential(6)}</p>
    </div>

    <div class="profile-section">
      <h4>Influence Level</h4>
      <p><span class="influence-badge ${getInfluenceClass(influence)}">${influence}</span></p>
    </div>

    <div class="profile-metrics">
      <div class="profile-metric">
        <div class="profile-metric-label">In-Degree</div>
        <div class="profile-metric-value">${inDegree}</div>
      </div>
      <div class="profile-metric">
        <div class="profile-metric-label">Out-Degree</div>
        <div class="profile-metric-value">${outDegree}</div>
      </div>
    </div>

    <div class="profile-section" style="margin-top: 20px;">
      <h4>Interpretation</h4>
      <p style="font-size: 14px; line-height: 1.6;">
        ${getNodeInterpretation(cluster, Number(rank), inDegree, outDegree)}
      </p>
    </div>
  `;

  sidePanel.classList.add("active");
}

function closeSidePanel() {
  document.getElementById("side-panel").classList.remove("active");
}

function getInfluenceLevel(rank) {
  if (rank > 1e-5) return "High Influence";
  if (rank > 1e-6) return "Medium Influence";
  return "Low Influence";
}

function getInfluenceClass(influence) {
  if (influence === "High Influence") return "influence-high";
  if (influence === "Medium Influence") return "influence-medium";
  return "influence-low";
}

function getNodeInterpretation(cluster, rank, inDegree, outDegree) {
  const interpretations = {
    0: `This node belongs to the ordinary users group, representing the majority of the network. 
        With ${inDegree} incoming and ${outDegree} outgoing connections, it has typical connectivity patterns.`,
    1: `This node is a moderately connected user with balanced network activity. 
        Its ${inDegree} in-degree and ${outDegree} out-degree indicate active participation in local communities.`,
    2: `This node acts as a hub in the network with ${inDegree} incoming connections, 
        serving as a bridge between different network regions. High connectivity indicates significant influence.`,
    3: `This is a super node with exceptional connectivity. With ${inDegree} in-degree and ${outDegree} out-degree, 
        it represents a core influencer with extremely high network impact.`
  };
  
  return interpretations[cluster] || "Network participant with standard connectivity patterns.";
}