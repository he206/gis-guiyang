/* =========================================================
   贵阳便民设施地图 - 主逻辑
   ========================================================= */

if (typeof L === "undefined") {
  alert("Leaflet 加载失败，请检查网络或 CDN。");
}

/* =========================================================
   1. 贵阳示例空间数据：点、线、面
   坐标为高德 GCJ-02 近似演示坐标
   ========================================================= */
const facilities = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: {
        id: "p1",
        name: "南明社区服务中心",
        type: "社区服务中心",
        address: "贵阳市南明区示例路1号",
        phone: "0851-00000001"
      },
      geometry: { type: "Point", coordinates: [106.630, 26.647] }
    },
    {
      type: "Feature",
      properties: {
        id: "p2",
        name: "观山湖卫生服务站",
        type: "卫生服务站",
        address: "贵阳市观山湖区示例路2号",
        phone: "0851-00000002"
      },
      geometry: { type: "Point", coordinates: [106.645, 26.650] }
    },
    {
      type: "Feature",
      properties: {
        id: "p3",
        name: "便民便利店",
        type: "便利店",
        address: "贵阳市云岩区示例路3号",
        phone: "0851-00000003"
      },
      geometry: { type: "Point", coordinates: [106.620, 26.640] }
    },
    {
      type: "Feature",
      properties: {
        id: "p4",
        name: "黔灵山公园",
        type: "公园",
        address: "贵阳市云岩区枣山路",
        phone: "0851-00000004"
      },
      geometry: { type: "Point", coordinates: [106.625, 26.660] }
    },
    {
      type: "Feature",
      properties: {
        id: "p5",
        name: "贵阳北站公交站",
        type: "公交站",
        address: "贵阳市观山湖区贵阳北站",
        phone: "0851-00000005"
      },
      geometry: { type: "Point", coordinates: [106.635, 26.635] }
    }
  ]
};

const walkLines = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: {
        id: "l1",
        name: "观山湖健身步道",
        type: "健身步道",
        length: "约1.2公里"
      },
      geometry: {
        type: "LineString",
        coordinates: [
          [106.618, 26.642],
          [106.623, 26.646],
          [106.628, 26.644],
          [106.633, 26.648]
        ]
      }
    }
  ]
};

const communityArea = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: {
        id: "a1",
        name: "贵阳示例社区范围",
        type: "社区范围",
        area: "约3.2平方公里"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [106.610, 26.630],
          [106.650, 26.630],
          [106.650, 26.665],
          [106.610, 26.665],
          [106.610, 26.630]
        ]]
      }
    }
  ]
};

/* =========================================================
   2. 初始化地图：中心改为贵阳
   ========================================================= */
const CENTER = [26.647, 106.630];
const ZOOM = 13;

const map = L.map("map", {
  center: CENTER,
  zoom: ZOOM,
  zoomControl: true
});

// 高德街道底图
const streetLayer = L.tileLayer(
  "https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}",
  {
    subdomains: "1234",
    maxZoom: 18,
    attribution: "高德地图"
  }
).addTo(map);

// 高德影像底图
const imageLayer = L.tileLayer(
  "https://webst0{s}.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}",
  {
    subdomains: "1234",
    maxZoom: 18,
    attribution: "高德地图"
  }
);

L.control.layers(
  { "街道图": streetLayer, "影像图": imageLayer },
  null,
  { position: "topright" }
).addTo(map);

L.control.scale({ imperial: false, position: "bottomleft" }).addTo(map);

// 修复手机端/容器尺寸变化后地图空白
setTimeout(() => map.invalidateSize(), 200);
window.addEventListener("resize", () => map.invalidateSize());
window.addEventListener("orientationchange", () => {
  setTimeout(() => map.invalidateSize(), 300);
});

/* =========================================================
   3. 空间数据可视化
   ========================================================= */
const typeColor = {
  "社区服务中心": "#dc2626",
  "卫生服务站": "#2563eb",
  "便利店": "#f59e0b",
  "公园": "#16a34a",
  "公交站": "#7c3aed"
};

function popupHtml(properties) {
  return Object.entries(properties)
    .map(([key, value]) => `<b>${key}</b>：${value}`)
    .join("<br>");
}

const pointLayer = L.geoJSON(facilities, {
  pointToLayer: (feature, latlng) => {
    return L.circleMarker(latlng, {
      radius: 8,
      color: "#ffffff",
      weight: 2,
      fillColor: typeColor[feature.properties.type] || "#64748b",
      fillOpacity: 0.9
    });
  },
  onEachFeature: (feature, layer) => {
    layer.bindPopup(popupHtml(feature.properties));
  }
}).addTo(map);

const lineLayer = L.geoJSON(walkLines, {
  style: {
    color: "#2563eb",
    weight: 5,
    opacity: 0.85
  },
  onEachFeature: (feature, layer) => {
    layer.bindPopup(popupHtml(feature.properties));
  }
}).addTo(map);

const areaLayer = L.geoJSON(communityArea, {
  style: {
    color: "#16a34a",
    weight: 2,
    fillColor: "#86efac",
    fillOpacity: 0.15
  },
  onEachFeature: (feature, layer) => {
    layer.bindPopup(popupHtml(feature.properties));
  }
}).addTo(map);

/* =========================================================
   4. 基础操作
   ========================================================= */
document.getElementById("resetBtn").addEventListener("click", () => {
  map.setView(CENTER, ZOOM);
});

document.getElementById("fullBtn").addEventListener("click", () => {
  const el = document.getElementById("map");
  if (el.requestFullscreen) el.requestFullscreen();
  else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
});

const coordEl = document.getElementById("coord");
map.on("mousemove", (e) => {
  coordEl.textContent = `${e.latlng.lng.toFixed(6)}, ${e.latlng.lat.toFixed(6)}`;
});

/* =========================================================
   5. 图层控制
   ========================================================= */
const chkPoints = document.getElementById("chkPoints");
const chkLines = document.getElementById("chkLines");
const chkAreas = document.getElementById("chkAreas");

chkPoints.addEventListener("change", (e) => {
  e.target.checked ? pointLayer.addTo(map) : map.removeLayer(pointLayer);
});

chkLines.addEventListener("change", (e) => {
  e.target.checked ? lineLayer.addTo(map) : map.removeLayer(lineLayer);
});

chkAreas.addEventListener("change", (e) => {
  e.target.checked ? areaLayer.addTo(map) : map.removeLayer(areaLayer);
});

const opacityInput = document.getElementById("opacity");
const opacityValue = document.getElementById("opacityValue");

opacityInput.addEventListener("input", (e) => {
  const v = Number(e.target.value);
  opacityValue.textContent = v.toFixed(2);

  pointLayer.eachLayer((layer) => {
    layer.setStyle({ opacity: v, fillOpacity: v * 0.9 });
  });
  lineLayer.eachLayer((layer) => {
    layer.setStyle({ opacity: v });
  });
  areaLayer.eachLayer((layer) => {
    layer.setStyle({ opacity: v, fillOpacity: v * 0.15 });
  });
});

/* =========================================================
   6. 搜索定位：本地设施 + 可选高德在线
   ========================================================= */
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const searchStatus = document.getElementById("searchStatus");
const searchResult = document.getElementById("searchResult");
const amapKeyInput = document.getElementById("amapKey");

const searchMarkers = L.layerGroup().addTo(map);

function ensurePointVisible() {
  if (!map.hasLayer(pointLayer)) {
    chkPoints.checked = true;
    pointLayer.addTo(map);
  }
}

function focusLocalFeature(feature) {
  ensurePointVisible();
  const [lng, lat] = feature.geometry.coordinates;
  map.setView([lat, lng], 16);

  pointLayer.eachLayer((layer) => {
    if (layer.feature && layer.feature.properties.id === feature.properties.id) {
      layer.openPopup();
    }
  });
}

function renderSearchList(list, onClick) {
  if (!list.length) {
    searchResult.innerHTML = "";
    return;
  }

  searchResult.innerHTML = list.map((item, idx) => `
    <div class="item" data-idx="${idx}">
      <b>${item.title}</b><br />
      <small>${item.desc}</small>
    </div>
  `).join("");

  searchResult.querySelectorAll(".item").forEach((el) => {
    el.addEventListener("click", () => onClick(Number(el.dataset.idx)));
  });
}

function searchLocal(keyword) {
  return facilities.features.filter((feature) => {
    const p = feature.properties;
    return (p.name + p.type + p.address).includes(keyword);
  });
}

async function searchOnlineAmap(keyword, key) {
  const url = `https://restapi.amap.com/v3/place/text?key=${encodeURIComponent(key)}&keywords=${encodeURIComponent(keyword)}&offset=5&page=1&extensions=base`;
  const res = await fetch(url);
  const data = await res.json();

  if (data.status !== "1") {
    throw new Error(data.info || "高德接口返回错误");
  }

  return (data.pois || [])
    .filter((poi) => poi.location)
    .map((poi) => {
      const [lng, lat] = poi.location.split(",").map(Number);
      return {
        title: poi.name,
        desc: `${poi.type || ""} · ${poi.address || "无地址"}`,
        lng,
        lat
      };
    });
}

async function doSearch() {
  const keyword = searchInput.value.trim();
  if (!keyword) {
    searchStatus.textContent = "请输入搜索关键字。";
    return;
  }

  searchResult.innerHTML = "";
  searchMarkers.clearLayers();

  const local = searchLocal(keyword);
  if (local.length) {
    searchStatus.textContent = `本地匹配到 ${local.length} 个设施。点击结果可定位。`;
    renderSearchList(
      local.map((f) => ({
        title: f.properties.name,
        desc: `${f.properties.type} · ${f.properties.address}`
      })),
      (idx) => focusLocalFeature(local[idx])
    );
    focusLocalFeature(local[0]);
    return;
  }

  const key = amapKeyInput.value.trim();
  if (!key) {
    searchStatus.textContent = "本地设施中未找到。若需搜索全国地名/POI，请填写高德 Web服务 Key。";
    return;
  }

  searchStatus.textContent = "正在调用高德在线搜索...";

  try {
    const online = await searchOnlineAmap(keyword, key);

    if (!online.length) {
      searchStatus.textContent = "本地和高德均未找到匹配结果。";
      return;
    }

    searchStatus.textContent = `高德在线匹配到 ${online.length} 个结果，点击结果或地图标记查看。`;

    renderSearchList(online, (idx) => {
      const item = online[idx];
      map.setView([item.lat, item.lng], 16);
      searchMarkers.eachLayer((layer) => {
        if (layer.options && layer.options.searchIndex === idx) {
          layer.openPopup();
        }
      });
    });

    online.forEach((item, idx) => {
      const marker = L.circleMarker([item.lat, item.lng], {
        radius: 9,
        color: "#ffffff",
        weight: 2,
        fillColor: "#ef4444",
        fillOpacity: 0.95,
        searchIndex: idx
      }).bindPopup(
        `<b>${item.title}</b><br>${item.desc}<br>坐标：${item.lng.toFixed(6)}, ${item.lat.toFixed(6)}`
      );
      searchMarkers.addLayer(marker);
    });

    const first = online[0];
    map.setView([first.lat, first.lng], 16);
    searchMarkers.eachLayer((layer) => {
      if (layer.options && layer.options.searchIndex === 0) {
        layer.openPopup();
      }
    });
  } catch (err) {
    searchStatus.textContent = `在线搜索失败：${err.message}`;
  }
}

searchBtn.addEventListener("click", doSearch);
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") doSearch();
});

/* =========================================================
   7. 属性条件查询
   ========================================================= */
const typeFilter = document.getElementById("typeFilter");
const nameFilter = document.getElementById("nameFilter");
const resultList = document.getElementById("resultList");
const queryBtn = document.getElementById("queryBtn");

function renderResultList(features) {
  if (!features.length) {
    resultList.innerHTML = `<p class="empty">未查询到符合条件的设施。</p>`;
    return;
  }

  resultList.innerHTML = features.map((feature) => {
    const p = feature.properties;
    return `
      <div class="item" data-id="${p.id}">
        <b>${p.name}</b><br />
        <small>${p.type} · ${p.address}</small>
      </div>
    `;
  }).join("");

  resultList.querySelectorAll(".item").forEach((el) => {
    el.addEventListener("click", () => {
      const feature = facilities.features.find(
        (f) => f.properties.id === el.dataset.id
      );
      if (feature) focusLocalFeature(feature);
    });
  });
}

function queryFacilities() {
  const type = typeFilter.value;
  const keyword = nameFilter.value.trim();

  const result = facilities.features.filter((feature) => {
    const p = feature.properties;
    const matchType = type === "全部" || p.type === type;
    const matchName = !keyword || p.name.includes(keyword);
    return matchType && matchName;
  });

  renderResultList(result);
}

queryBtn.addEventListener("click", queryFacilities);
nameFilter.addEventListener("keydown", (e) => {
  if (e.key === "Enter") queryFacilities();
});

renderResultList(facilities.features);

/* =========================================================
   8. 统计图
   ========================================================= */
const countMap = {};
facilities.features.forEach((feature) => {
  const t = feature.properties.type;
  countMap[t] = (countMap[t] || 0) + 1;
});

if (window.Chart) {
  new Chart(document.getElementById("chart"), {
    type: "bar",
    data: {
      labels: Object.keys(countMap),
      datasets: [{
        label: "设施数量",
        data: Object.values(countMap),
        backgroundColor: Object.keys(countMap).map(
          (t) => typeColor[t] || "#64748b"
        ),
        borderRadius: 4
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        y: {
          beginAtZero: true,
          ticks: { stepSize: 1 }
        }
      }
    }
  });
}

/* =========================================================
   9. 空间测量
   ========================================================= */
const drawnItems = new L.FeatureGroup().addTo(map);

if (L.Control.Draw) {
  map.addControl(new L.Control.Draw({
    position: "topleft",
    draw: {
      polyline: true,
      polygon: true,
      rectangle: false,
      circle: false,
      marker: false,
      circlemarker: false
    },
    edit: {
      featureGroup: drawnItems,
      edit: false,
      remove: true
    }
  }));

  map.on(L.Draw.Event.CREATED, (e) => {
    const layer = e.layer;
    drawnItems.addLayer(layer);

    const geojson = layer.toGeoJSON();
    let message = "";

    if (e.layerType === "polyline") {
      const km = turf.length(geojson, { units: "kilometers" });
      message = `测量距离：${km.toFixed(3)} 公里`;
    }

    if (e.layerType === "polygon") {
      const sqm = turf.area(geojson);
      message = `测量面积：${(sqm / 10000).toFixed(4)} 公顷（${sqm.toFixed(0)} 平方米）`;
    }

    layer.bindPopup(message).openPopup();
  });
}

document.getElementById("clearMeasure").addEventListener("click", () => {
  drawnItems.clearLayers();
});

/* =========================================================
   10. 缓冲区分析
   ========================================================= */
const bufferSelect = document.getElementById("bufferSelect");
const bufferRadius = document.getElementById("bufferRadius");
const bufferBtn = document.getElementById("bufferBtn");
const clearBufferBtn = document.getElementById("clearBuffer");
const bufferResult = document.getElementById("bufferResult");

let bufferLayer = null;

facilities.features.forEach((feature) => {
  const option = document.createElement("option");
  option.value = feature.properties.id;
  option.textContent = `${feature.properties.name}（${feature.properties.type}）`;
  bufferSelect.appendChild(option);
});

bufferBtn.addEventListener("click", () => {
  const id = bufferSelect.value;
  const radius = Number(bufferRadius.value);

  if (!id) {
    alert("请选择设施点。");
    return;
  }

  if (!radius || radius < 50) {
    alert("请输入不小于 50 米的缓冲半径。");
    return;
  }

  const feature = facilities.features.find((f) => f.properties.id === id);
  if (!feature) return;

  const pointFeature = {
    type: "Feature",
    properties: {},
    geometry: feature.geometry
  };

  const buffered = turf.buffer(pointFeature, radius, { units: "meters" });

  if (bufferLayer) {
    map.removeLayer(bufferLayer);
  }

  bufferLayer = L.geoJSON(buffered, {
    style: {
      color: "#ef4444",
      weight: 2,
      fillColor: "#fca5a5",
      fillOpacity: 0.25
    }
  }).addTo(map);

  const inside = facilities.features.filter((f) =>
    turf.booleanPointInPolygon(f, buffered)
  );

  bufferResult.innerHTML = `
    <b>${feature.properties.name}</b> 半径 ${radius} 米内共有
    <b>${inside.length}</b> 个设施：<br />
    ${inside.map((f) => `· ${f.properties.name}（${f.properties.type}）`).join("<br />")}
  `;
});

clearBufferBtn.addEventListener("click", () => {
  if (bufferLayer) {
    map.removeLayer(bufferLayer);
    bufferLayer = null;
  }
  bufferResult.innerHTML = "";
});