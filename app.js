let map;
let panorama;
let pegman;
let currentPolyline;

function initMap() {
  map = new google.maps.Map(document.getElementById("map"), {
    center: { lat: 47.0, lng: 2.0 },
    zoom: 6,
  });

  panorama = new google.maps.StreetViewPanorama(
    document.getElementById("pano"),
    {
      position: { lat: 47.0, lng: 2.0 },
      pov: {
        heading: 34,
        pitch: 10,
      },
    }
  );
  map.setStreetView(panorama);

  const gpxFileInput = document.getElementById("gpx-file");
  gpxFileInput.addEventListener("change", handleFileSelect, false);

  const loadUrlButton = document.getElementById("load-url");
  loadUrlButton.addEventListener("click", handleUrlLoad, false);
}

function handleFileSelect(event) {
  const file = event.target.files[0];
  if (!file) {
    return;
  }

  const reader = new FileReader();
  reader.onload = function (e) {
    const gpxContent = e.target.result;
    parseGPX(gpxContent);
  };
  reader.readAsText(file);
}

function parseGPX(gpxContent) {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(gpxContent, "text/xml");
  const trackpoints = xmlDoc.getElementsByTagName("trkpt");

  if (trackpoints.length === 0) {
    alert("No trackpoints found in GPX file.");
    return;
  }

  const routeCoordinates = [];
  for (let i = 0; i < trackpoints.length; i++) {
    const lat = parseFloat(trackpoints[i].getAttribute("lat"));
    const lon = parseFloat(trackpoints[i].getAttribute("lon"));
    routeCoordinates.push({ lat: lat, lng: lon });
  }

  drawPolyline(routeCoordinates);
}

function drawPolyline(routeCoordinates) {
  if (currentPolyline) {
    currentPolyline.setMap(null);
  }
  if (pegman) {
    pegman.setMap(null);
  }

  currentPolyline = new google.maps.Polyline({
    path: routeCoordinates,
    geodesic: true,
    strokeColor: "#FF0000",
    strokeOpacity: 1.0,
    strokeWeight: 3,
  });

  currentPolyline.setMap(map);

  currentPolyline.addListener("click", function (e) {
    movePegman(e.latLng);
  });

  const bounds = new google.maps.LatLngBounds();
  for (let i = 0; i < routeCoordinates.length; i++) {
    bounds.extend(routeCoordinates[i]);
  }
  map.fitBounds(bounds);

  pegman = new google.maps.Marker({
    position: routeCoordinates[0],
    map: map,
    draggable: true,
    title: "Drag me!",
  });

  pegman.addListener("dragend", function () {
    movePegman(pegman.getPosition());
  });

  movePegman(routeCoordinates[0]);
}

function movePegman(position) {
  pegman.setPosition(position);
  panorama.setPosition(position);
}

function handleUrlLoad() {
  const url = document.getElementById("gpx-url").value;
  if (!url) {
    alert("Please enter a URL");
    return;
  }

  const fileId = getFileIdFromUrl(url);
  if (!fileId) {
    alert("Invalid Google Drive URL");
    return;
  }

  const downloadUrl = `https://drive.google.com/uc?export=download&id=${fileId}`;

  // Using a CORS proxy to bypass CORS issues
  const proxyUrl = "https://cors-anywhere.herokuapp.com/";

  fetch(proxyUrl + downloadUrl)
    .then((response) => response.text())
    .then((gpxContent) => {
      parseGPX(gpxContent);
    })
    .catch((error) => {
      console.error("Error fetching GPX file:", error);
      alert("Could not load GPX file from URL.");
    });
}

function getFileIdFromUrl(url) {
  const regex = /d\/(.+?)\//;
  const match = url.match(regex);
  return match ? match[1] : null;
}
