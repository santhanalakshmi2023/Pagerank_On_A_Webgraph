document.addEventListener("DOMContentLoaded", () => {
  const searchBtn = document.getElementById("searchBtn");
  const nodeIdInput = document.getElementById("nodeId");

  searchBtn.addEventListener("click", searchNode);
  nodeIdInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") searchNode();
  });
});

async function searchNode() {
  const nodeId = document.getElementById("nodeId").value.trim();
  const errorEl = document.getElementById("search-error");
  const resultEl = document.getElementById("search-result");

  errorEl.textContent = "";
  resultEl.innerHTML = "";

  if (!nodeId) {
    errorEl.textContent = "Please enter a node ID.";
    return;
  }

  try {
    const res = await fetchAPI(`/search/${nodeId}`);

    if (!res.rank) {
      errorEl.textContent = "Node not found.";
      return;
    }

    const rankValue = Number(res.rank);
    const influenceClass = getInfluenceClass(res.influence);

    resultEl.innerHTML = `
      <div class="card">
        <h3 style="margin-bottom: 20px;">Node Profile</h3>
        
        <p><strong>Node ID:</strong> <span style="color: var(--primary); font-weight: 600;">${res.node}</span></p>
        <p><strong>PageRank:</strong> <span style="font-family: monospace;">${rankValue.toExponential(6)}</span></p>
        <p><strong>Cluster:</strong> <span class="cluster-tag cluster-${res.cluster ?? 0}">${getClusterLabel(res.cluster ?? 0)}</span></p>
        <p><strong>In-Degree:</strong> ${res.indegree ?? "N/A"}</p>
        <p><strong>Out-Degree:</strong> ${res.outdegree ?? "N/A"}</p>
        <p><strong>Influence Level:</strong> <span class="influence-badge ${influenceClass}">${res.influence}</span></p>
      </div>
    `;

  } catch (e) {
    errorEl.textContent = "Error: " + e.message;
  }
}

function getInfluenceClass(influence) {
  if (influence === "High Influence") return "influence-high";
  if (influence === "Medium Influence") return "influence-medium";
  return "influence-low";
}

function getClusterLabel(cluster) {
  const labels = {
    0: "Cluster 0 - Ordinary Users",
    1: "Cluster 1 - Connected Users",
    2: "Cluster 2 - Hub Nodes",
    3: "Cluster 3 - Super Active"
  };
  return labels[cluster] || `Cluster ${cluster}`;
}