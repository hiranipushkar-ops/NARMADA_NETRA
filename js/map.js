/**
 * Interactive Pollution Hotspot Map (Leaflet + OpenStreetMap)
 */
(function () {
  let map = null;
  let markersLayer = null;
  let hotspotLayer = null;

  // Approximate Narmada River course coordinates (Amarkantak -> Bharuch)
  const NARMADA_COURSE = [
    [22.6756, 81.7586], // Amarkantak
    [22.5985, 80.3714], // Mandla
    [23.1112, 79.9278], // Jabalpur Gwarighat
    [23.1306, 79.8012], // Bhedaghat
    [22.9500, 78.7500], // Narsinghpur stretch
    [22.7568, 77.7235], // Narmadapuram
    [22.2454, 76.1509], // Omkareshwar
    [22.1742, 75.5881], // Maheshwar
    [22.0633, 74.8891], // Barwani
    [21.8380, 73.7191], // Kevadia
    [21.6948, 72.9875]  // Bharuch
  ];

  const STATUS_COLORS = {
    Pending: "#dc2626",
    "Under Review": "#d97706",
    Resolved: "#16a34a"
  };

  function initMap() {
    const container = document.getElementById("pollutionMap");
    if (!container) return;

    if (typeof L === "undefined") {
      container.innerHTML =
        '<div style="padding:2rem;text-align:center;color:#52637a;">Interactive map requires internet access to load OpenStreetMap tiles & Leaflet library.</div>';
      renderHotspotSidebar();
      return;
    }

    if (!map) {
      map = L.map("pollutionMap").setView([22.55, 77.5], 6);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution: "&copy; OpenStreetMap contributors"
      }).addTo(map);

      // Draw Narmada River Basin guideline
      L.polyline(NARMADA_COURSE, {
        color: "#0ea5a4",
        weight: 4,
        opacity: 0.65,
        dashArray: "8, 6"
      })
        .addTo(map)
        .bindPopup("<strong>Narmada River Course</strong><br>Amarkantak (MP) to Bharuch (GJ) — 1,312 km");

      hotspotLayer = L.layerGroup().addTo(map);
      markersLayer = L.layerGroup().addTo(map);
    }

    renderMapMarkers();
    setTimeout(() => {
      if (map) map.invalidateSize();
    }, 150);
  }

  function getFilteredReports() {
    const reports = window.NarmadaStore.getReports();
    const catFilter = document.getElementById("mapCategoryFilter")?.value || "all";
    const statusFilter = document.getElementById("mapStatusFilter")?.value || "all";

    return reports.filter((r) => {
      const catOk = catFilter === "all" || r.category === catFilter;
      const statusOk = statusFilter === "all" || r.status === statusFilter;
      return catOk && statusOk;
    });
  }

  function renderMapMarkers() {
    renderHotspotSidebar();
    if (!map || !markersLayer || !hotspotLayer) return;

    markersLayer.clearLayers();
    hotspotLayer.clearLayers();

    const filtered = getFilteredReports();

    // Cluster/group nearby active complaints to draw soft hotspot rings
    const locationBuckets = {};
    filtered.forEach((r) => {
      const key = `${Number(r.lat).toFixed(2)},${Number(r.lng).toFixed(2)}`;
      if (!locationBuckets[key]) {
        locationBuckets[key] = { lat: r.lat, lng: r.lng, count: 0, active: 0, name: r.location };
      }
      locationBuckets[key].count += 1;
      if (r.status !== "Resolved") locationBuckets[key].active += 1;
    });

    Object.values(locationBuckets).forEach((bucket) => {
      if (bucket.active >= 1) {
        L.circle([bucket.lat, bucket.lng], {
          radius: 9000 + bucket.active * 6000,
          color: bucket.active >= 2 ? "#dc2626" : "#d97706",
          fillColor: bucket.active >= 2 ? "#ef4444" : "#f59e0b",
          fillOpacity: 0.14,
          weight: 1.2
        }).addTo(hotspotLayer);
      }
    });

    filtered.forEach((report) => {
      const color = STATUS_COLORS[report.status] || "#0d6e6e";

      const marker = L.circleMarker([report.lat, report.lng], {
        radius: 10,
        fillColor: color,
        color: "#ffffff",
        weight: 2.5,
        opacity: 1,
        fillOpacity: 0.92
      });

      const badgeClass =
        report.status === "Resolved"
          ? "badge-green"
          : report.status === "Under Review"
            ? "badge-amber"
            : "badge-red";

      const popupHtml = `
        <div style="min-width:220px;max-width:260px;font-family:Inter,sans-serif;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <strong style="color:#094d4d;">${escapeHtml(report.id)}</strong>
            <span class="badge ${badgeClass}">${escapeHtml(report.status)}</span>
          </div>
          <img src="${report.photo}" alt="Complaint evidence" style="width:100%;height:110px;object-fit:cover;border-radius:8px;margin-bottom:6px;" />
          <div style="font-size:13px;font-weight:700;margin-bottom:2px;">📍 ${escapeHtml(report.location)}</div>
          <div style="font-size:12px;color:#0d6e6e;font-weight:600;margin-bottom:4px;">${escapeHtml(report.category)} (${escapeHtml(report.severity)})</div>
          <p style="font-size:12px;color:#475569;margin:0 0 6px;">${escapeHtml(report.description)}</p>
          <div style="font-size:11px;color:#64748b;">Reported: ${escapeHtml(report.timestamp)}</div>
        </div>
      `;

      marker.bindPopup(popupHtml);
      marker.addTo(markersLayer);
    });
  }

  function renderHotspotSidebar() {
    const listEl = document.getElementById("hotspotList");
    if (!listEl) return;

    const allReports = window.NarmadaStore.getReports();
    const groups = {};

    allReports.forEach((r) => {
      const cityKey = r.location.includes("Jabalpur")
        ? "Jabalpur Stretch (Gwarighat / Tilwara / Bhedaghat)"
        : r.location;

      if (!groups[cityKey]) {
        groups[cityKey] = {
          title: cityKey,
          lat: r.lat,
          lng: r.lng,
          total: 0,
          pending: 0,
          categories: new Set()
        };
      }
      groups[cityKey].total += 1;
      if (r.status !== "Resolved") groups[cityKey].pending += 1;
      groups[cityKey].categories.add(r.category);
    });

    const sorted = Object.values(groups).sort((a, b) => b.pending - a.pending || b.total - a.total);

    listEl.innerHTML = sorted
      .map((item) => {
        const badgeClass = item.pending >= 2 ? "badge-red" : item.pending === 1 ? "badge-amber" : "badge-green";
        const badgeText = item.pending > 0 ? `${item.pending} Active` : "All Resolved";
        return `
          <div class="hotspot-item" data-lat="${item.lat}" data-lng="${item.lng}">
            <div class="hotspot-top">
              <span>📍 ${escapeHtml(item.title)}</span>
              <span class="badge ${badgeClass}">${badgeText}</span>
            </div>
            <div class="hotspot-sub">
              Total Reports: <strong>${item.total}</strong> • ${Array.from(item.categories).slice(0, 2).join(", ")}
            </div>
          </div>
        `;
      })
      .join("");

    listEl.querySelectorAll(".hotspot-item").forEach((el) => {
      el.addEventListener("click", () => {
        const lat = parseFloat(el.dataset.lat);
        const lng = parseFloat(el.dataset.lng);
        if (map && !Number.isNaN(lat) && !Number.isNaN(lng)) {
          map.flyTo([lat, lng], 12, { duration: 0.7 });
        }
      });
    });
  }

  function fitBasin() {
    if (map) {
      map.flyTo([22.55, 77.5], 6, { duration: 0.6 });
    }
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  window.NarmadaMap = {
    initMap,
    renderMapMarkers,
    fitBasin
  };
})();
