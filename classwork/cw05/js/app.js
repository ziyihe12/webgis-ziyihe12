const map = L.map('map').setView([33.4484, -112.0740], 11);
const osm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{ attribution: '&copy; OpenStreetMap contributors' }).addTo(map);
const usgs = L.tileLayer.wms(
    'https://basemap.nationalmap.gov/arcgis/services/USGSTopo/MapServer/WMSServer',
    {
        layers: '0',
        format: 'image/png',
        transparent: false,
        attribution: 'USGS The National Map'
    }
);
L.control.layers({
    'OpenStreetMap': osm,
    'USGS Topo': usgs
}, null, {
    position: 'topleft'
}).addTo(map);
L.marker([33.4255, -111.9400])
    .addTo(map)
    .bindPopup('Arizona State University')
    .openPopup();
L.circle([33.4242, -111.9281], {
    radius: 400,
    color: '#f1a340'
}).addTo(map);
L.polyline([[33.42, -111.94], 
    [33.43, -111.92]
], { weight: 4 }).addTo(map);
L.polygon([
    [33.40, -111.95],
    [33.40, -111.90],
    [33.44, -111.90]
], { fillOpacity: 0.2 }).addTo(map);
document.getElementById('locate').addEventListener('click', function() {
    map.locate({setView: true});
});
map.on('locationfound', function(e) {
    L.circle(e.latlng, {
        radius: e.accuracy
    }).addTo(map);
});
map.on('locationerror', function(e) {
    console.log(e.message);
});
map.on('click', function(e) {
    console.log(
        e.latlng.lat.toFixed(5),
        e.latlng.lng.toFixed(5)
    );
});
map.on('moveend', function() {
    console.log('Zoom:', map.getZoom());
});
const CountControl = L.Control.extend({
    options: {
        position: 'bottomleft'
    },
    onAdd: function(map) {
        this.div = L.DomUtil.create('div', 'count-box');
        this.update(0);
        return this.div;
    },
    update: function(n) {
        this.div.textContent = n + ' sites in view';
    }
});
const countControl = new CountControl();
countControl.addTo(map);
const waterIcon = L.icon({
    iconUrl: 'img/water.png',
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    popupAnchor: [0, -30]
});
const selectedWaterIcon = L.icon({
    iconUrl: 'img/water.png',
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -40]
});
let selectedLayer = null;
function clearSelection() {
    if (selectedLayer) {
        if (selectedLayer instanceof L.CircleMarker) {
            selectedLayer.setStyle({
                radius: 7,
                color: '#1769aa',
                fillColor: '#2796d2',
                fillOpacity: 0.8,
                weight: 3
            });
        } else {
            selectedLayer.setIcon(waterIcon);
        }
    }
    selectedLayer = null;
    document.getElementById('selected').textContent = '';
}
function siteLayer(kind) {
    return L.geoJSON(null, {
        filter: function(feature) {
            if (kind === 'Cooling Center') {
                return feature.properties.kind === 'Cooling Center' || feature.properties.kind === 'Respite Center';}
            return feature.properties.kind === kind;
        },
        pointToLayer: function(feature, latlng) {
            if (kind === 'Hydration Station') {
                return L.marker(latlng, {
                    icon: waterIcon
                });
            }
            return L.circleMarker(latlng, {
                radius: 7,
                color: '#1769aa',
                fillColor: '#2796d2',
                fillOpacity: 0.8
            });
        },
        onEachFeature: function(feature, layer) {
            const p = feature.properties;
            const wheelchair = p.wheelchair == null
                ? 'not reported'
                : p.wheelchair;
            layer.bindPopup(
                '<strong>' + p.name + '</strong>' +
                '<p>City: ' + p.city + '</p>' +
                '<p>Wheelchair: ' + wheelchair + '</p>'
            );
            layer.on('click', function(e) {
                L.DomEvent.stopPropagation(e);
                clearSelection();
                selectedLayer = layer;
                if (layer instanceof L.CircleMarker) {
                    layer.setStyle({
                        radius: 11,
                        color: '#ff0000',
                        fillColor: '#ffff00',
                        fillOpacity: 1,
                        weight: 3
                    });
                } else {
                    layer.setIcon(selectedWaterIcon);
                }
                document.getElementById('selected').textContent =
                    p.name + ' | ' + p.kind + ' | ' + p.city;
            });
        }
    });
}
const centers = siteLayer('Cooling Center');
const hydration = siteLayer('Hydration Station');
const clustered = L.markerClusterGroup();
const stops = L.geoJSON(null, {
    pointToLayer: function(feature, latlng) {
        return L.circleMarker(latlng, {
            radius: 5,
            color: '#333333',
            fillColor: '#ff9800',
            fillOpacity: 0.9
        });
    },
    onEachFeature: function(feature, layer) {
        layer.bindTooltip(feature.properties.name);
    }
});
function getColor(pop) {
    if (pop == null) return '#999999';
    if (pop > 500000) return '#800006fb';
    if (pop > 100000) return '#c90028';
    if (pop > 25000) return '#f13f1bec';
    return '#fad779';
}
function cityStyle(feature) {
    return {
        fillColor: getColor(feature.properties.pop_2020),
        color: 'white',
        weight: 1,
        fillOpacity: 0.7
    };
}
const cities = L.geoJSON(null, {
    style: cityStyle,
    onEachFeature: function(feature, layer) {
        const p = feature.properties;
        const population = p.pop_2020 == null
            ? 'No data'
            : p.pop_2020.toLocaleString();
        layer.bindPopup(
            '<strong>' + p.name + '</strong>' +
            '<p>Population: ' + population + '</p>'
        );
    }
});
const Legend = L.Control.extend({
    options: { position: 'bottomright' },
    onAdd: function(map) {
        const div = L.DomUtil.create('div', 'legend');
        div.innerHTML =
            '<strong>Population (2020)</strong>' +
            '<div><i style="background:#FED976"></i> ≤ 25,000</div>' +
            '<div><i style="background:#FC4E2A"></i> 25,001–100,000</div>' +
            '<div><i style="background:#BD0026"></i> 100,001–500,000</div>' +
            '<div><i style="background:#800026"></i> > 500,000</div>' +
            '<div><i style="background:#999999"></i> No data</div>';
        return div;
    }
});
const legend = new Legend();
legend.addTo(map);
function countInView() {
    const bounds = map.getBounds();
    let count = 0;
    if (map.hasLayer(centers)) {
        centers.eachLayer(function(layer) {
            if (bounds.contains(layer.getLatLng())) {
                count++;
            }
        });
    }
    if (map.hasLayer(clustered)) {
        hydration.eachLayer(function(layer) {
            if (bounds.contains(layer.getLatLng())) {
                count++;
            }
        });
    }
    countControl.update(count);
}
async function start() {
    const response = await fetch('data/cooling_centers.geojson');
    const data = await response.json();
    centers.addData(data);
    hydration.addData(data);
    clustered.addLayer(hydration);
    centers.addTo(map);
    const cityResponse = await fetch('data/cities.geojson');
    const cityData = await cityResponse.json();
    cities.addData(cityData);
    const stopResponse = await fetch('data/rail_stations.geojson');
    const stopData = await stopResponse.json();
    stops.addData(stopData);
    countInView();
}
const layers = {
    centers: centers,
    hydration: clustered,
    stops: stops,
    cities: cities
};
start();
map.on('moveend', countInView);
document.querySelectorAll('[data-layer]').forEach(function(checkbox) {
    checkbox.addEventListener('change', function() {
        const layer = layers[this.dataset.layer];
        if (!layer) {
            return;
        }
        if (this.checked) {
            map.addLayer(layer);
        } else {
            map.removeLayer(layer);
        }
        countInView();
    });
});
map.on('click', function() {
    clearSelection();
});
