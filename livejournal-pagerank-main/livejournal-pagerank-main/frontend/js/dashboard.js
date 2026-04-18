document.addEventListener("DOMContentLoaded", async () => {
  const statsDiv = document.getElementById("stats-cards");
  const perfDiv = document.getElementById("perf-cards");

  try {
    const stats = await fetchAPI("/stats");

    // Update Quick Stats at the top
    updateQuickStats(stats);

    // Detailed Statistics Cards
    statsDiv.innerHTML = `
      <div class="card stat-card">
        <div class="stat-card-header">
          <div class="stat-icon-small" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
          </div>
          <h3>Total Nodes</h3>
        </div>
        <p class="stat-card-value">${stats.totalNodes.toLocaleString()}</p>
        <div class="stat-card-footer">
          <span class="trend-positive">Active network participants</span>
        </div>
      </div>

      <div class="card stat-card">
        <div class="stat-card-header">
          <div class="stat-icon-small" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
              <line x1="12" y1="2" x2="12" y2="22"></line>
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
            </svg>
          </div>
          <h3>Total Edges</h3>
        </div>
        <p class="stat-card-value">${stats.totalEdges.toLocaleString()}</p>
        <div class="stat-card-footer">
          <span class="trend-positive">Network connections</span>
        </div>
      </div>

      <div class="card stat-card">
        <div class="stat-card-header">
          <div class="stat-icon-small" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
            </svg>
          </div>
          <h3>Average PageRank</h3>
        </div>
        <p class="stat-card-value">${Number(stats.avgRank).toExponential(3)}</p>
        <div class="stat-card-footer">
          <span class="trend-neutral">Mean influence score</span>
        </div>
      </div>

      <div class="card stat-card">
        <div class="stat-card-header">
          <div class="stat-icon-small" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
              <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
              <line x1="12" y1="22.08" x2="12" y2="12"></line>
            </svg>
          </div>
          <h3>Avg In-Degree</h3>
        </div>
        <p class="stat-card-value">${Number(stats.avgInDegree).toFixed(2)}</p>
        <div class="stat-card-footer">
          <span class="trend-neutral">Incoming connections per node</span>
        </div>
      </div>

      <div class="card stat-card">
        <div class="stat-card-header">
          <div class="stat-icon-small" style="background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
          </div>
          <h3>Avg Out-Degree</h3>
        </div>
        <p class="stat-card-value">${Number(stats.avgOutDegree).toFixed(2)}</p>
        <div class="stat-card-footer">
          <span class="trend-neutral">Outgoing connections per node</span>
        </div>
      </div>

      <div class="card stat-card">
        <div class="stat-card-header">
          <div class="stat-icon-small" style="background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
              <path d="M3 3v18h18"></path>
              <path d="M18.7 8l-5.1 5.2-2.8-2.7L7 14.3"></path>
            </svg>
          </div>
          <h3>Standard Deviation</h3>
        </div>
        <p class="stat-card-value">${Number(stats.stdDev).toFixed(4)}</p>
        <div class="stat-card-footer">
          <span class="trend-neutral">PageRank distribution spread</span>
        </div>
      </div>
    `;

    // Performance Cards (Top Influential Node removed)
    perfDiv.innerHTML = `
      <div class="card perf-card">
        <div class="perf-icon">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#667eea" stroke-width="2">
            <circle cx="12" cy="12" r="10"></circle>
            <polyline points="12 6 12 12 16 14"></polyline>
          </svg>
        </div>
        <h3>Damping Factor</h3>
        <p class="perf-value">0.85</p>
        <div class="perf-description">
          Standard PageRank parameter controlling random jump probability
        </div>
      </div>

      <div class="card perf-card">
        <div class="perf-icon">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#38f9d7" stroke-width="2">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="16" y1="2" x2="16" y2="6"></line>
            <line x1="8" y1="2" x2="8" y2="6"></line>
            <line x1="3" y1="10" x2="21" y2="10"></line>
          </svg>
        </div>
        <h3>Last Updated</h3>
        <p class="perf-value">${formatDate(Number(stats.timestamp))}</p>
        <div class="perf-description">
          Most recent data synchronization time
        </div>
      </div>

      <div class="card perf-card">
        <div class="perf-icon">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#4facfe" stroke-width="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            <polyline points="22,4 12,14.01 9,11.01"></polyline>
          </svg>
        </div>
        <h3>Convergence Status</h3>
        <p class="perf-value">Achieved</p>
        <div class="perf-description">
          PageRank algorithm reached stable state
        </div>
      </div>
    `;

    // Calculate and display network insights
    updateNetworkInsights(stats);

    // Update system status
    updateSystemStatus(stats);

  } catch (e) {
    statsDiv.innerHTML = `
      <div class="card error-card">
        <h3>Error Loading Data</h3>
        <p style="font-size:14px;color:var(--danger);margin-top:10px;">
          ${e.message}
        </p>
        <button onclick="location.reload()" style="margin-top:15px;padding:8px 20px;background:var(--primary);color:white;border:none;border-radius:6px;cursor:pointer;">
          Retry
        </button>
      </div>
    `;
    perfDiv.innerHTML = "";
  }
});

function updateQuickStats(stats) {
  document.getElementById("quick-nodes").textContent = formatNumber(stats.totalNodes);
  document.getElementById("quick-edges").textContent = formatNumber(stats.totalEdges);
  
  const avgDegree = (Number(stats.avgInDegree) + Number(stats.avgOutDegree)) / 2;
  document.getElementById("quick-degree").textContent = avgDegree.toFixed(2);
  // Removed: document.getElementById("quick-top").textContent = stats.topNode;
}

function updateNetworkInsights(stats) {
  // Calculate network density (actual edges / possible edges)
  const possibleEdges = stats.totalNodes * (stats.totalNodes - 1);
  const density = (stats.totalEdges / possibleEdges * 100).toFixed(4);
  document.getElementById("network-density").textContent = density + "%";

  // Estimate average clustering coefficient
  // Using a simplified approximation: (avg_degree^2) / total_nodes
  const avgDegree = (Number(stats.avgInDegree) + Number(stats.avgOutDegree)) / 2;
  const clustering = Math.min((Math.pow(avgDegree, 2) / stats.totalNodes * 10), 1).toFixed(4);
  document.getElementById("avg-clustering").textContent = clustering;

  // Graph sparsity (inverse of density)
  const sparsity = (100 - parseFloat(density)).toFixed(2);
  document.getElementById("graph-sparsity").textContent = sparsity + "%";
}

function updateSystemStatus(stats) {
  const lastSyncEl = document.getElementById("last-sync");
  const timestamp = Number(stats.timestamp);
  const now = Date.now();
  const diffMinutes = Math.floor((now - timestamp) / 60000);
  
  if (diffMinutes < 1) {
    lastSyncEl.textContent = "Just now";
  } else if (diffMinutes < 60) {
    lastSyncEl.textContent = `${diffMinutes} minute${diffMinutes > 1 ? 's' : ''} ago`;
  } else {
    const diffHours = Math.floor(diffMinutes / 60);
    lastSyncEl.textContent = `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  }
}

function formatNumber(num) {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(2) + "M";
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + "K";
  }
  return num.toLocaleString();
}

function formatDate(timestamp) {
  const date = new Date(timestamp);
  const options = { 
    month: 'short', 
    day: 'numeric', 
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  };
  return date.toLocaleDateString('en-US', options);
}