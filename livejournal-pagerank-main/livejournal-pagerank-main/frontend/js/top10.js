document.addEventListener("DOMContentLoaded", async () => {
  const tbody = document.querySelector("#top10-table tbody");

  try {
    const data = await fetchAPI("/top10");

    tbody.innerHTML = data.map((row, idx) => `
      <tr>
        <td style="font-weight: 600; color: var(--primary);">${idx + 1}</td>
        <td>${row.node}</td>
        <td style="font-family: monospace;">${Number(row.rank).toExponential(6)}</td>
      </tr>
    `).join("");

  } catch (e) {
    tbody.innerHTML = `<tr><td colspan="3" style="text-align: center; color: var(--danger); padding: 40px;">Error loading Top 10: ${e.message}</td></tr>`;
  }
});