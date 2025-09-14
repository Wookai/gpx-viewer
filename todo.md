### **Project: GPX Motorcycle Route Viewer**

This checklist breaks down the development plan into actionable steps, with pointers to the relevant APIs and documentation for each stage.

### **Phase 1: Core GPX Viewer (MVP)**

* [x] **Setup Project Environment**
    * [x] Create project directory with `index.html`, `style.css`, `app.js`.
    * [x] Initialize a local web server (e.g., Node.js `http-server`).
    * [x] Create a Git repository.

* [x] **Integrate Google Maps**
    * [x] Generate an **API Key** from the [Google Cloud Console](https://console.cloud.google.com/google/maps-apis/credentials).
    * [x] Enable the **Maps JavaScript API**.
    * [x] Add the Google Maps script tag to `index.html`, including your API key and a `callback` function.

* [x] **Build the Basic UI**
    * [x] In `index.html`, create a `<div id="map">` for the map canvas.
    * [x] Add an `<input type="file" id="gpx-file" accept=".gpx">` for local file selection.
    * [x] Add basic CSS in `style.css` to make the map fill the screen.

* [x] **Implement Core JavaScript Logic (`app.js`)**
    * [x] Create the `initMap` callback function to initialize the map.
        * **API**: `new google.maps.Map()`
    * [x] Add an event listener to the file input to detect when a file is selected.
    * [x] Use the `FileReader` API to read the selected GPX file as a string.
        * **Tech**: [MDN FileReader API](https://developer.mozilla.org/en-US/docs/Web/API/FileReader)
    * [x] Create a function to parse the GPX XML string.
        * **Tech**: [MDN DOMParser API](https://developer.mozilla.org/en-US/docs/Web/API/DOMParser)
        * **Pointer**: Use `xmlDoc.getElementsByTagName('trkpt')` to get all track points and iterate through them to extract `lat` and `lon` attributes.
    * [x] Convert the list of track points into an array of `google.maps.LatLng` objects.
    * [x] Create and display the route on the map using a Polyline.
        * **API**: `new google.maps.Polyline()`
    * [x] Automatically zoom the map to fit the entire route.
        * **API**: `google.maps.LatLngBounds` and `map.fitBounds()`

---

### **Phase 2: Google Drive & Street View Integration**

* [x] **Implement Google Drive URL Loading**
    * [x] Add an `<input type="text">` for the URL and a `<button>` to `index.html`.
    * [x] Write a JavaScript function to transform a Google Drive share link into a direct download link.
        * **Logic**: Extract `FILE_ID` from `.../d/FILE_ID/...` and build `https://drive.google.com/uc?export=download&id=FILE_ID`.
    * [x] Use the `fetch` API to retrieve the GPX content from the transformed URL.
        * **Tech**: [MDN Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)
        * **Note**: You will likely encounter a CORS error. For this private tool, the easiest solution is to prepend a public CORS proxy URL to your fetch request.

* [x] **Integrate Street View**
    * [x] Add a `<div id="pano">` to `index.html` for the Street View display.
    * [x] In `initMap`, initialize the Street View service.
        * **API**: `new google.maps.StreetViewPanorama()`
    * [x] Create a draggable marker to act as the "pegman."
        * **API**: `new google.maps.Marker({ draggable: true })`
    * [x] Add a `dragend` event listener to the marker. When it's dropped, update the panorama's position.
        * **API**: `panorama.setPosition()`
    * [x] Add a `click` event listener to the **route polyline**. On click, move the pegman marker to the clicked coordinate (`e.latLng`) and update the panorama.

---

### **Phase 3: Planning Stops & Persistence**

* [ ] **Implement Stop Creation**
    * [ ] Add a `click` event listener to the main **map object**.
    * [ ] In the event handler, create a new `google.maps.Marker` at the clicked location. Use a distinct icon.
    * [ ] Create a `google.maps.InfoWindow` for each marker.
    * [ ] Set the InfoWindow's content to be an HTML string with `<input>` and `<textarea>` fields for a title and notes.

* [ ] **Save & Load Stops with `localStorage`**
    * [ ] Create functions to save and load stop data. The data structure should be an array of objects: `[{lat, lng, title, notes}, ...]`.
    * [ ] When a stop is added or its notes are updated, call the save function.
        * **Tech**: `localStorage.setItem('routeName', JSON.stringify(stopsArray))`
    * [ ] When a GPX file is loaded, immediately try to load stops from `localStorage` using the same key.
        * **Tech**: `JSON.parse(localStorage.getItem('routeName'))`
    * [ ] Iterate through the loaded data to recreate the markers and their InfoWindows.

* [ ] **Implement Import/Export for Sharing**
    * [ ] Add "Export Stops" and "Import Stops" buttons to `index.html`.
    * [ ] **Export**: On click, get the current stops array, `JSON.stringify` it, and create a downloadable `.json` file.
        * **Pointer**: Create a `Blob`, generate an object URL with `URL.createObjectURL()`, and set it as the `href` of a temporary `<a>` element with a `download` attribute.
    * [ ] **Import**: Add an `<input type="file" accept=".json">` and use the `FileReader` API (similar to the GPX import) to read the JSON file, parse it, and render the stops.

---

### **Deployment**

* [ ] **Push to GitHub**
    * [ ] Create a new public repository on GitHub.
    * [ ] Push your `index.html`, `style.css`, and `app.js` files.

* [ ] **Enable GitHub Pages**
    * [ ] In your repository's **Settings > Pages**, select the `main` branch as the source.
    * [ ] Your site will be live at `https://<username>.github.io/<repo-name>`.

* [ ] **Secure API Key**
    * [ ] Go back to your [Google Cloud Console credentials](https://console.cloud.google.com/google/maps-apis/credentials).
    * [ ] Edit your API key and add an **HTTP referrer restriction** to only allow your new GitHub Pages URL (e.g., `your-username.github.io/*`). This is a crucial security step.