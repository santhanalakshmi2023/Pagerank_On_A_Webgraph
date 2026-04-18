document.addEventListener("DOMContentLoaded", async () => {
  await loadConvergenceChart();
  await loadDistributionChart();
});

async function loadConvergenceChart() {
  const ctx = document.getElementById("convergenceChart");
  const iterationCount = document.getElementById("iteration-count");
  
  try {
    const data = await fetchAPI("/convergence");
    const iterations = data.map(d => d.iteration);
    const errors = data.map(d => d.error);

    if (iterationCount) {
      iterationCount.textContent = iterations.length;
    }

    new Chart(ctx, {
      type: 'line',
      data: {
        labels: iterations,
        datasets: [{
          label: 'Convergence Error',
          data: errors,
          borderColor: '#667eea',
          backgroundColor: 'rgba(102, 126, 234, 0.1)',
          borderWidth: 3,
          fill: true,
          tension: 0.3,
          pointRadius: 2,
          pointHoverRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            display: true,
            position: 'top',
            labels: {
              font: { size: 13, weight: '600' },
              padding: 15
            }
          },
          tooltip: {
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            padding: 12,
            titleFont: { size: 14, weight: '600' },
            bodyFont: { size: 13 },
            callbacks: {
              label: function(context) {
                return 'Error: ' + context.parsed.y.toExponential(4);
              }
            }
          }
        },
        scales: {
          x: {
            title: {
              display: true,
              text: 'Iteration Number',
              font: { size: 14, weight: '600' },
              padding: { top: 10 }
            },
            grid: {
              display: false
            }
          },
          y: {
            type: 'logarithmic',
            title: {
              display: true,
              text: 'Error (Log Scale)',
              font: { size: 14, weight: '600' },
              padding: { bottom: 10 }
            },
            grid: {
              color: 'rgba(0, 0, 0, 0.05)'
            }
          }
        }
      }
    });
  } catch (e) {
    ctx.parentElement.innerHTML = "<p style='color: var(--danger); padding: 40px; text-align: center;'>Error loading convergence data: " + e.message + "</p>";
  }
}

async function loadDistributionChart() {
  const ctx = document.getElementById("distributionChart");
  
  try {
    const dist = await fetchAPI("/distribution");

    const buckets = Object.keys(dist).map(key => {
      const range = key.replace(/[\[\]]/g, '').split(',');
      return {
        label: key,
        start: parseFloat(range[0]),
        count: dist[key]
      };
    }).sort((a, b) => a.start - b.start);

    const labels = buckets.map(b => b.label);
    const counts = buckets.map(b => b.count);
    const total = counts.reduce((a, b) => a + b, 0);
    const percentages = counts.map(c => ((c / total) * 100).toFixed(2));

    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Percentage of Nodes',
          data: percentages,
          backgroundColor: 'rgba(102, 126, 234, 0.7)',
          borderColor: '#667eea',
          borderWidth: 2,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            display: true,
            position: 'top',
            labels: {
              font: { size: 13, weight: '600' },
              padding: 15
            }
          },
          tooltip: {
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            padding: 12,
            titleFont: { size: 14, weight: '600' },
            bodyFont: { size: 13 },
            callbacks: {
              label: function(context) {
                const idx = context.dataIndex;
                return [
                  'Percentage: ' + context.parsed.y + '%',
                  'Node Count: ' + counts[idx].toLocaleString()
                ];
              }
            }
          }
        },
        scales: {
          x: {
            title: {
              display: true,
              text: 'PageRank Range',
              font: { size: 14, weight: '600' },
              padding: { top: 10 }
            },
            grid: {
              display: false
            },
            ticks: {
              maxRotation: 45,
              minRotation: 45,
              font: { size: 11 }
            }
          },
          y: {
            title: {
              display: true,
              text: 'Percentage (%)',
              font: { size: 14, weight: '600' },
              padding: { bottom: 10 }
            },
            grid: {
              color: 'rgba(0, 0, 0, 0.05)'
            },
            ticks: {
              callback: function(value) {
                return value + '%';
              }
            }
          }
        }
      }
    });
  } catch (e) {
    ctx.parentElement.innerHTML = "<p style='color: var(--danger); padding: 40px; text-align: center;'>Error loading distribution data: " + e.message + "</p>";
  }
}