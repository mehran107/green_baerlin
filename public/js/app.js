let map;
let marker;
let deleteImageRequested = false;
const loginForm = document.getElementById("login");
const loginScreen = document.querySelector(".loginScreen");
const mainScreen = document.getElementById("mainScreen");
const johannesDiv = document.querySelector(".johannesDiv");
const welcomeMessage = document.getElementById("welcomeMessage");
const logoutButton = document.querySelector(".buttonLogout");
const addLocationButton = document.querySelector(".buttonAdd");
const addScreen = document.querySelector(".addScreen");
const detailsScreen = document.querySelector(".detailsScreen");
const cancelAddButton = document.getElementById("cancelAddButton");
const cancelUpdateButton = document.getElementById("cancelUpdateButton");
const updateButton = document.getElementById("updateButton");
const deleteUpdateButton = document.getElementById("delteUpdateButton");
const locationBoxes = document.querySelectorAll(".location-box");
const addSaveButton = document.getElementById("addSaveButton");

let isAdmin = false;
let currentIndex = -1;

let locations = [];

//lade locations aus backend
async function loadLocations() {
  const res = await fetch("/loc");
  const data = await res.json();
  const list = document.getElementById("locationsContainer");
  list.innerHTML = "";
  marker.clearLayers();
  data.forEach((loc) => {
    const m = L.marker([loc.lat, loc.lon]).addTo(marker);
    

    const box = document.createElement("div");
    box.className = "location-box";
    box.innerHTML = `<span class="summary-text"><strong>${loc.title}</strong></span>`;
    box.addEventListener("mouseenter", () => {
      (m.getElement().classList.add("marker-highlight"),
        map.panTo([loc.lat, loc.lon]));
    });
    box.addEventListener("mouseleave", () =>
      m.getElement().classList.remove("marker-highlight"),
    );
    list.appendChild(box);
  });
  locations = data;
}

loginForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const username = document.getElementById("userID").value;
  const password = document.getElementById("passID").value;

  try {
    const res = await fetch("/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (res.status === 401) {
      alert("Login fehlgeschlagen");
      return;
    }

    if (!res.ok) {
      alert("Serverfehler");
      return;
    }

    const user = await res.json();

    isAdmin = user.role === "admin";

    loginScreen.classList.add("hidden");
    mainScreen.classList.remove("hidden");
    initMap();
    johannesDiv.classList.add("hidden");

    welcomeMessage.textContent = `Hallo ${user.name}!`;

    if (isAdmin) {
      addLocationButton.classList.remove("hidden");
      updateButton.classList.remove("hidden");
      deleteUpdateButton.classList.remove("hidden");
    } else {
      addLocationButton.classList.add("hidden");
      updateButton.classList.add("hidden");
      deleteUpdateButton.classList.add("hidden");
      btnDeleteImage.classList.add("hidden");
    }

    await loadLocations();
  } catch (err) {
    alert("Server nicht erreichbar");
  }
});

function initMap() {
  if (map) {
    map.remove();
    map = null;
  }
  // Karte in das DIV mit der ID "map" zeichnen
  // Berlin Koordinaten [52.52, 13.405]
  map = L.map("map").setView([52.52, 13.405], 12);
  marker = L.layerGroup().addTo(map);

  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution:
      '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);
}

logoutButton.addEventListener("click", function (event) {
  event.preventDefault();
  loginScreen.classList.remove("hidden");
  mainScreen.classList.add("hidden");
  johannesDiv.classList.add("hidden");
  document.getElementById("userID").value = "";
  document.getElementById("passID").value = "";
});
addLocationButton.addEventListener("click", function (event) {
  event.preventDefault();
  johannesDiv.classList.remove("hidden");
  addScreen.classList.remove("hidden");
  detailsScreen.classList.add("hidden");
});
cancelAddButton.addEventListener("click", function (event) {
  event.preventDefault();
  johannesDiv.classList.add("hidden");
});

cancelUpdateButton.addEventListener("click", function (event) {
  event.preventDefault();
  johannesDiv.classList.add("hidden");
});

// Event-Listener für Location-Box-Klicks
document
  .querySelector(".locations-list")
  .addEventListener("click", function (event) {
    const clickedBox = event.target.closest(".location-box");
    if (!clickedBox) return;

    currentIndex = Array.from(
      document.querySelectorAll(".location-box"),
    ).indexOf(clickedBox);
    if (currentIndex === -1) return;

    johannesDiv.classList.remove("hidden");
    addScreen.classList.add("hidden");
    detailsScreen.classList.remove("hidden");

    const daten = locations[currentIndex];

    document.getElementById("updateTitelID").value = daten.title;
    document.getElementById("updateKategorieID").value = daten.category;
    document.getElementById("updateBeschreibungID").value = daten.description;
    document.getElementById("updateStrasseID").value = daten.street;
    document.getElementById("updatePlzID").value = daten.ZIP;
    document.getElementById("updateStadtID").value = daten.city;
    document.getElementById("latKoordinatenID").value = daten.lat;
    document.getElementById("lonKoordinatenID").value = daten.lon;
    document.getElementById("updateBildID2").src = daten.photo; // Felder sperren für Normalo
  
    const img = document.getElementById("updateBildID2");
    const btnDelImg = document.getElementById("btnDeleteImage");
    const fileInput = document.getElementById("updateBildID");
    
    // Resetten für den neuen Aufruf
    deleteImageRequested = false; 
    fileInput.value = "";

    if (daten.photo) {
        img.src = daten.photo;
        img.style.display = "block";
        btnDelImg.style.display = "inline-block";
    } else {
        img.src = "";
        img.style.display = "none";
        btnDelImg.style.display = "none";
    }
    const eingabeFelder = detailsScreen.querySelectorAll(
      "input, textarea, select",
    );
    eingabeFelder.forEach((feld) => (feld.disabled = !isAdmin));
  });



addSaveButton.addEventListener("click", async function (event) {
  event.preventDefault();

  const titel = document.getElementById("addTitelID").value;
  const strasse = document.getElementById("addTextID").value;
  const hausnummer = document.getElementById("addHausnummerID").value;
  const plz = document.getElementById("addPlzID").value;
  const stadt = document.getElementById("addStadtID").value;
  const kategorie = document.getElementById("addKategorieID").value;
  const beschreibung = document.getElementById("addBeschreibungID").value;
  const bildInput = document.getElementById("addBildID");
  if (!titel || !strasse || !hausnummer || !plz || !stadt) {
    alert("Bitte alle Pflichtfelder ausfüllen!");
    return;
  } // Adresse für Nominatim

  const adresse = `${strasse} ${hausnummer} ${plz} ${stadt}`;
  const url = `https://nominatim.openstreetmap.org/search?street=${encodeURIComponent(strasse + " " + hausnummer)}&city=${encodeURIComponent(stadt)}&postalcode=${encodeURIComponent(plz)}&format=json`;

  try {
    const response = await fetch(url);
    if (response.ok) {
      const data = await response.json();

      if (data.length === 0) {
        alert("Keine Geokoordinaten gefunden. Bitte Adresse prüfen.");
        return;
      }

      const lat = parseFloat(data[0].lat);
      const lon = parseFloat(data[0].lon);

      
      const formData = new FormData();
      formData.append("title", titel);
      formData.append("description", beschreibung);
      formData.append("category", kategorie);
      formData.append("street", `${strasse} ${hausnummer}`);
      formData.append("ZIP", plz);
      formData.append("city", stadt);
      formData.append("lat", lat);
      formData.append("lon", lon);

      
      if (bildInput.files[0]) {
        formData.append("image", bildInput.files[0]);
      }

    

      await fetch("/loc", {
        method: "POST",
        headers: { "x-role": "admin" },
        body: formData,
      });

      await loadLocations();

      johannesDiv.classList.add("hidden");

      alert("Standort erfolgreich hinzugefügt!");
      document.querySelector('form').reset();
    } else {
      alert("Fehler bei der Verbindung zum Geo-Service.");
    }
  } catch (err) {
    alert("Serverfehler: " + err.message);
  }
});

updateButton.addEventListener("click", async function (event) {
  event.preventDefault();

  const titel = document.getElementById("updateTitelID").value;
  const beschreibung = document.getElementById("updateBeschreibungID").value;
  const kategorie = document.getElementById("updateKategorieID").value;
  const strasse = document.getElementById("updateStrasseID").value;
  const plz = document.getElementById("updatePlzID").value;
  const stadt = document.getElementById("updateStadtID").value;
  const bildInput = document.getElementById("updateBildID");

  const adresse = `${strasse} ${plz} ${stadt}`;
  const url = `https://nominatim.openstreetmap.org/search?street=${encodeURIComponent(strasse)}&city=${encodeURIComponent(stadt)}&postalcode=${encodeURIComponent(plz)}&format=json`;

  let lat = locations[currentIndex].lat;
  let lon = locations[currentIndex].lon;
  const formData = new FormData();
  formData.append("title", titel);
  formData.append("description", beschreibung);
  formData.append("category", kategorie);
  formData.append("street", strasse);
  formData.append("ZIP", plz);
  formData.append("city", stadt);
  formData.append("lat", lat);
  formData.append("lon", lon);
  formData.append("deleteImage", deleteImageRequested);

  if (bildInput.files[0]) {
    formData.append("image", bildInput.files[0]);
  }

  try {
    const response = await fetch(url);
    if (response.ok) {
      const data = await response.json();
      if (data.length > 0) {
        lat = parseFloat(data[0].lat);
        lon = parseFloat(data[0].lon);
      } else {
        alert("Adresse ungültig – keine Koordinaten gefunden.");
        return;
      }
    }
  } catch (err) {
    alert("Fehler beim Abrufen der Koordinaten: " + err.message);
    return;
  }

  const id = locations[currentIndex]._id;

  await fetch(`/loc/${id}`, {
    method: "PUT",
    headers: { "x-role": "admin" },
    body: formData,
  });

  await loadLocations();
  johannesDiv.classList.add("hidden");
  alert("Standort aktualisiert!");
});


deleteUpdateButton.addEventListener("click", async function () {
  if (!confirm("Standort wirklich löschen?")) return;

  const id = locations[currentIndex]._id;

  await fetch(`/loc/${id}`, {
    method: "DELETE",
    headers: { "x-role": "admin" },
  });

  await loadLocations();
  johannesDiv.classList.add("hidden");
});


document.getElementById("btnDeleteImage").addEventListener("click", function() {
    
    deleteImageRequested = true;

    document.getElementById("updateBildID2").style.display = "none";
    this.style.display = "none";

    document.getElementById("updateBildID").value = "";
});