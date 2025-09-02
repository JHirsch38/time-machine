const searchBtn = document.getElementById("search-btn");
const domainInput = document.getElementById("domain-input");
const snapshotContainer = document.getElementById("snapshot-container");
const timelineContainer = document.getElementById("timeline-container");
const exportPNG = document.getElementById("export-png");
const exportPDF = document.getElementById("export-pdf");

let currentSnapshot = null;

searchBtn.addEventListener("click", async () => {
  const domain = domainInput.value.trim();
  if (!domain) return alert("Enter a domain!");

  // Fetch closest snapshot
  const res = await fetch(`https://archive.org/wayback/available?url=${domain}`);
  const data = await res.json();
  if (data.archived_snapshots.closest) {
    currentSnapshot = data.archived_snapshots.closest.url;
    snapshotContainer.innerHTML = `<iframe src="${currentSnapshot}"></iframe>`;
  } else {
    alert("No snapshot found!");
  }

  // Fetch timeline
  const timelineRes = await fetch(`https://web.archive.org/cdx/search/cdx?url=${domain}&output=json&fl=timestamp,original&collapse=timestamp:6`);
  const timelineData = await timelineRes.json();
  timelineContainer.innerHTML = "";
  if (timelineData.length > 1) {
    timelineData.slice(1).forEach(([timestamp]) => {
      const year = timestamp.substring(0,4);
      const btn = document.createElement("button");
      btn.textContent = year;
      btn.onclick = async () => {
        const snapRes = await fetch(`https://archive.org/wayback/available?url=${domain}&timestamp=${timestamp}`);
        const snapData = await snapRes.json();
        if(snapData.archived_snapshots.closest){
          currentSnapshot = snapData.archived_snapshots.closest.url;
          snapshotContainer.innerHTML = `<iframe src="${currentSnapshot}"></iframe>`;
        }
      };
      timelineContainer.appendChild(btn);
    });
  }
});

// Export as PNG
exportPNG.addEventListener("click", async () => {
  html2canvas(snapshotContainer).then(canvas => {
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = "wayback-snapshot.png";
    link.click();
  });
});

// Export as PDF
exportPDF.addEventListener("click", async () => {
  html2canvas(snapshotContainer).then(canvas => {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF("l", "pt", "a4");
    const imgData = canvas.toDataURL("image/png");
    const width = pdf.internal.pageSize.getWidth();
    const height = canvas.height * width / canvas.width;
    pdf.addImage(imgData, "PNG", 0, 0, width, height);
    pdf.save("wayback-snapshot.pdf");
  });
});
