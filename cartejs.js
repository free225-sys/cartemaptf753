// Configuration des fonds de carte
const planLayer = L.tileLayer('https://tiles.stadiamaps.com/styles/alidade_smooth/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; Stadia Maps, &copy; OSM'
});

const satelliteLayer = L.tileLayer('https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}', {
    attribution: '&copy; Google'
});

const map = L.map('map', {
    center: [5.328, -4.262],
    zoom: 17,
    layers: [planLayer], 
    preferCanvas: true   
});

let geojsonLayer;
let currentMode = 'plan';

// Mots-clés pour identifier les zones spéciales (Espaces verts, Équipements, etc.)
const SPECIAL_KEYWORDS = ["EV", "VERT", "CULTE", "SCOLAIRE", "ASSAINISSEMENT", "SPORT", "SANTE", "RUISSEAU"];

function getStyle(feature) {
    const numero = String(feature.properties.numero_lot || "").toUpperCase();
    
    if (numero.includes("EV") || numero.includes("VERT") || numero.includes("RUISSEAU")) {
        return { fillColor: '#2ecc71', color: '#ffffff', weight: 1, fillOpacity: 0.5 };
    }
    if (SPECIAL_KEYWORDS.some(k => numero.includes(k))) {
        return { fillColor: '#34495e', color: '#ffffff', weight: 1, fillOpacity: 0.6 };
    }
    // Lots résidentiels standard
    return { fillColor: '#95a5a6', color: '#ffffff', weight: 1, fillOpacity: 0.4 };
}

fetch('cartemap.geojson')
    .then(res => res.json())
    .then(data => {
        geojsonLayer = L.geoJSON(data, {
            style: getStyle,
            onEachFeature: function(feature, layer) {
                const p = feature.properties;
                const numero = String(p.numero_lot || "Inconnu").toUpperCase();
                const ilot = p.ilot || "N/A";
                
                // Détecter si c'est une zone spéciale
                const isSpecial = SPECIAL_KEYWORDS.some(k => numero.includes(k));

                // --- CONSTRUCTION DE LA POPUP ---
                let popupHtml = `<div class="luxury-popup">`;
                if (isSpecial) {
                    // Affichage sans libellé "Lot" ou "Îlot"
                    popupHtml += `
                        <div style="text-align:center; margin-bottom:10px;">
                            <span style="font-size:18px; font-weight:700; color:#1e8449;">${numero}</span><br>
                            <span style="font-size:14px; color:#555;">Îlot : ${ilot}</span>
                        </div>`;
                } else {
                    popupHtml += `
                        <small>ÎLOT ${ilot}</small>
                        <h3>LOT ${p.numero_lot}</h3>`;
                }
                
                popupHtml += `
                    <hr>
                    <table style="width:100%; font-size:12px;">
                        <tr><td>Surface:</td><td align="right"><b>${p.superficie || 'N/A'}</b></td></tr>
                        <tr><td>Statut:</td><td align="right"><b style="color:${isSpecial ? '#c5a358' : '#e74c3c'}">${isSpecial ? 'RÉSERVÉ' : 'VENDU'}</b></td></tr>
                    </table>
                </div>`;
                
                layer.bindPopup(popupHtml);
                
                // --- TOOLTIP (Étiquette au survol) ---
                // Si spécial : "49 | ESPACE VERT", sinon "Îlot 32 | Lot 323"
                const tooltipLabel = isSpecial 
                    ? `${ilot} | ${numero}` 
                    : `Îlot ${ilot} | Lot ${p.numero_lot}`;
                
                layer.bindTooltip(tooltipLabel, { sticky: true, className: 'custom-tooltip' });
            }
        }).addTo(map);

        map.fitBounds(geojsonLayer.getBounds());
    });

document.getElementById('toggle-layer').addEventListener('click', function() {
    if (currentMode === 'plan') {
        map.removeLayer(planLayer);
        map.addLayer(satelliteLayer);
        this.textContent = "VUE PLAN";
        currentMode = 'satellite';
    } else {
        map.removeLayer(satelliteLayer);
        map.addLayer(planLayer);
        this.textContent = "VUE SATELLITE";
        currentMode = 'plan';
    }
});