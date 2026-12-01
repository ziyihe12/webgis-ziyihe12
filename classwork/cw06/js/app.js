const WMS = "https://rules-permitted-philip-accommodation.trycloudflare.com/geoserver/asu_webgis/wms";
const WFS = "https://rules-permitted-philip-accommodation.trycloudflare.com/geoserver/asu_webgis/wfs";
const WCS = "https://rules-permitted-philip-accommodation.trycloudflare.com/geoserver/asu_webgis/wcs";

let stack = "asu_webgis:shade_finder";
const COV = "asu_webgis__phoenix_metro_dem_3dep_30m";

async function wmsCapabilities() {
    const response = await fetch(
        WMS + "?service=WMS&version=1.1.1&request=GetCapabilities"
    );

    const text = await response.text();
    const xml = new DOMParser().parseFromString(text, "text/xml");

    const names = xml.querySelectorAll("Layer > Name");

    names.forEach(node => console.log(node.textContent));
}

wmsCapabilities();

const map = L.map("map").setView([33.4242, -111.9281], 13);

const wmsLayer = L.tileLayer.wms(WMS, {
    layers: stack,
    styles: "",
    format: "image/png",
    transparent: true,
    version: "1.1.1"
}).addTo(map);

map.on("click", async function (e) {
    const size = map.getSize();

    const params = new URLSearchParams({
        service: "WMS",
        version: "1.1.1",
        request: "GetFeatureInfo",
        layers: stack,
        query_layers: stack,
        styles: "",
        srs: "EPSG:4326",
        bbox: map.getBounds().toBBoxString(),
        width: size.x,
        height: size.y,
        x: Math.round(e.containerPoint.x),
        y: Math.round(e.containerPoint.y),
        format: "image/png",
        info_format: "application/json",
        feature_count: 5,
        buffer: 10
    });

    const response = await fetch(WMS + "?" + params);
    const data = await response.json();

    const content = document.createElement("div");

    data.features.reverse().forEach(feature => {
        const title = document.createElement("strong");
        title.textContent = feature.id;
        content.appendChild(title);

        const table = document.createElement("table");

        Object.entries(feature.properties).forEach(([key, value]) => {
            const row = table.insertRow();
            row.insertCell().textContent = key;
            row.insertCell().textContent = value ?? "";
        });

        content.appendChild(table);
        content.appendChild(document.createElement("hr"));
    });

    L.popup({ maxHeight: 350 })
        .setLatLng(e.latlng)
        .setContent(data.features.length ? content : "No features found")
        .openOn(map);
});

async function describeLayer() {
    const response = await fetch(
        WMS + "?service=WMS&version=1.1.1&request=DescribeLayer&layers=" + stack
    );

    const text = await response.text();
    const xml = new DOMParser().parseFromString(text, "text/xml");

    const layers = xml.getElementsByTagName("LayerDescription");

    Array.from(layers).forEach(layer => {
        const query = layer.getElementsByTagName("Query")[0];

        console.log(
            layer.getAttribute("name"),
            layer.getAttribute("owsType"),
            query?.getAttribute("typeName"),
            layer.getAttribute("owsURL")
        );
    });
}

describeLayer();

const legend = L.control({
    position: "bottomright"
});

legend.onAdd = function () {
    const div = L.DomUtil.create("div");

    div.style.background = "white";

    const img = document.createElement("img");

    img.src = WMS
        + "?service=WMS"
        + "&version=1.1.1"
        + "&request=GetLegendGraphic"
        + "&format=image/png"
        + "&layer=" + stack;

    div.appendChild(img);

    return div;
};

legend.addTo(map);

async function wfsCapabilities() {
    const response = await fetch(
        WFS + "?service=WFS&version=2.0.0&request=GetCapabilities"
    );

    const text = await response.text();
    const xml = new DOMParser().parseFromString(text, "text/xml");

    const types = xml.getElementsByTagNameNS("*", "FeatureType");

    Array.from(types).forEach(type => {
        const name = type.getElementsByTagNameNS("*", "Name")[0];
        const crs = type.getElementsByTagNameNS("*", "DefaultCRS")[0];

        console.log(name.textContent, crs.textContent);
    });

    const operations = xml.getElementsByTagNameNS("*", "Operation");

    Array.from(operations).forEach(operation => {
        console.log(operation.getAttribute("name"));
    });
}

wfsCapabilities();

async function describeFeatureType() {
    const response = await fetch(
        WFS + "?service=WFS&version=2.0.0"
        + "&request=DescribeFeatureType"
        + "&typeNames=asu_webgis:cooling_centers"
    );

    const text = await response.text();
    const xml = new DOMParser().parseFromString(text, "text/xml");

    const fields = xml.getElementsByTagNameNS("*", "element");

    Array.from(fields).forEach(field => {
        console.log(
            field.getAttribute("name"),
            field.getAttribute("type"),
            field.getAttribute("nillable") === "true"
                ? "optional"
                : "required"
        );
    });
}

describeFeatureType();

const filter = encodeURIComponent("kind = 'Cooling Center'");

const featureURL = WFS
    + "?service=WFS"
    + "&version=2.0.0"
    + "&request=GetFeature"
    + "&typeNames=asu_webgis:cooling_centers"
    + "&srsName=EPSG:4326"
    + "&cql_filter=" + filter;

const coolingLayer = L.geoJSON(null, {
    pointToLayer: function (feature, latlng) {
        return L.circleMarker(latlng);
    },

    onEachFeature: function (feature, layer) {
        const div = document.createElement("div");

        div.textContent =
            feature.properties.name + " - " + feature.properties.city;

        layer.bindPopup(div);
    }
}).addTo(map);

async function getFeatures() {
    const response = await fetch(
        featureURL + "&outputFormat=application/json"
    );

    const data = await response.json();

    console.log("numberMatched:", data.numberMatched);

    coolingLayer.clearLayers();
    coolingLayer.addData(data);
}

getFeatures();

wmsLayer.setParams({
    layers: "asu_webgis:cities,asu_webgis:rail_lines"
});

wmsLayer.setOpacity(0.5);

async function transaction(xml, user, pass) {
    const headers = {
        "Content-Type": "text/xml"
    };

    if (user) {
        headers.Authorization = "Basic " + btoa(user + ":" + pass);
    }

    const response = await fetch(WFS, {
        method: "POST",
        headers: headers,
        body: xml
    });

    const result = await response.text();

    console.log(result);
}

async function insertCoolingCenter() {
    const user = prompt("GeoServer username:");
    if (!user) return;

    const pass = prompt("GeoServer password:");
    if (!pass) return;

    const xml = `
        <wfs:Transaction
            service="WFS"
            version="1.1.0"
            xmlns:wfs="http://www.opengis.net/wfs"
            xmlns:gml="http://www.opengis.net/gml"
            xmlns:ogc="http://www.opengis.net/ogc"
            xmlns:asu_webgis="http://sgsup.asu.edu/webgis">

            <wfs:Insert>
                <asu_webgis:cooling_centers>
                    <asu_webgis:name>Test Cooling Center</asu_webgis:name>
                    <asu_webgis:kind>Cooling Center</asu_webgis:kind>

                    <asu_webgis:geom>
                        <gml:Point srsName="EPSG:4326">
                            <gml:pos>-111.9281 33.4242</gml:pos>
                        </gml:Point>
                    </asu_webgis:geom>

                </asu_webgis:cooling_centers>
            </wfs:Insert>

        </wfs:Transaction>
    `;

    await transaction(xml, user, pass);
    await getFeatures();
}

document.getElementById("dl").onclick = async function () {
    const response = await fetch(
        featureURL
        + "&outputFormat=SHAPE-ZIP"
        + "&format_options=filename:cooling_centers.zip"
    );

    const blob = await response.blob();

    const a = document.createElement("a");

    a.href = URL.createObjectURL(blob);
    a.download = "cooling_centers.zip";
    a.click();

    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};

async function wcsCapabilities() {
    const response = await fetch(
        WCS + "?service=WCS&version=2.0.1&request=GetCapabilities"
    );

    const text = await response.text();
    const xml = new DOMParser().parseFromString(text, "text/xml");

    const ids = xml.getElementsByTagNameNS("*", "CoverageId");

    Array.from(ids).forEach(id => {
        console.log("CoverageId:", id.textContent);
    });

    const formats = xml.getElementsByTagNameNS("*", "formatSupported");

    Array.from(formats).forEach(format => {
        console.log("Format:", format.textContent);
    });
}

wcsCapabilities();

async function describeCoverage() {
    const response = await fetch(
        WCS + "?service=WCS&version=2.0.1"
        + "&request=DescribeCoverage"
        + "&coverageId=" + COV
    );

    const text = await response.text();
    const xml = new DOMParser().parseFromString(text, "text/xml");

    const envelope = xml.getElementsByTagNameNS("*", "Envelope")[0];

    console.log("srsName:", envelope?.getAttribute("srsName"));
    console.log("axisLabels:", envelope?.getAttribute("axisLabels"));

    console.log("lowerCorner:",
        xml.getElementsByTagNameNS("*", "lowerCorner")[0]?.textContent
    );

    console.log("upperCorner:",
        xml.getElementsByTagNameNS("*", "upperCorner")[0]?.textContent
    );

    console.log("Grid high:",
        xml.getElementsByTagNameNS("*", "high")[0]?.textContent
    );

    console.log("Field name:",
        xml.getElementsByTagNameNS("*", "field")[0]?.getAttribute("name")
    );

    console.log("nilValue:",
        xml.getElementsByTagNameNS("*", "nilValue")[0]?.textContent
    );
}

describeCoverage();

document.getElementById("dem").onclick = function () {
    const bounds = map.getBounds();

    const sw = L.CRS.EPSG3857.project(bounds.getSouthWest());
    const ne = L.CRS.EPSG3857.project(bounds.getNorthEast());

    const address = WCS
        + "?service=WCS"
        + "&version=2.0.1"
        + "&request=GetCoverage"
        + "&coverageId=" + COV
        + "&subset=X(" + sw.x + "," + ne.x + ")"
        + "&subset=Y(" + sw.y + "," + ne.y + ")"
        + "&scaleFactor=0.25"
        + "&format=image/tiff";

    console.log(address);

    window.location.href = address;
};