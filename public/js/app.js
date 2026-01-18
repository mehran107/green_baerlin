const loginForm = document.getElementById('login');
const loginScreen = document.querySelector('.loginScreen');
const mainScreen = document.getElementById('mainScreen');
const johannesDiv = document.querySelector('.johannesDiv');
const welcomeMessage = document.getElementById('welcomeMessage');
const logoutButton = document.querySelector('.buttonLogout');
const addLocationButton = document.querySelector('.buttonAdd');
const addScreen = document.querySelector('.addScreen');
const detailsScreen = document.querySelector('.detailsScreen');
const cancelAddButton = document.getElementById('cancelAddButton');
const cancelUpdateButton = document.getElementById('cancelUpdateButton');
const updateButton = document.getElementById('updateButton');
const deleteUpdateButton = document.getElementById('delteUpdateButton');
const locationBoxes = document.querySelectorAll('.location-box');
const addSaveButton = document.getElementById('addSaveButton');


let isAdmin = false;
let currentIndex = -1;

let locations=[]

//lade locations aus backend
async function loadLocations() {
  const res = await fetch('/loc');
  const data = await res.json();

  locations = data;

  const list = document.getElementById("locationsContainer");
  list.innerHTML = "";


  locations.forEach(loc => {
    const box = document.createElement("div");
    box.className = "location-box";
    box.innerHTML = `<span class="summary-text"><strong>${loc.title}</strong></span>`;
    list.appendChild(box);
  });
}

  loginForm.addEventListener('submit', async function(event) {
  event.preventDefault();

  const username = document.getElementById('userID').value;
  const password = document.getElementById('passID').value;

  try {
    const res = await fetch('/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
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

    isAdmin = user.role === 'admin';

    loginScreen.classList.add('hidden');
    mainScreen.classList.remove('hidden');
    johannesDiv.classList.add('hidden');

    welcomeMessage.textContent = `Hallo ${user.name}!`;

    if (isAdmin) {
      addLocationButton.classList.remove('hidden');
      updateButton.classList.remove('hidden');
      deleteUpdateButton.classList.remove('hidden');
    } else {
      addLocationButton.classList.add('hidden');
      updateButton.classList.add('hidden');
      deleteUpdateButton.classList.add('hidden');
    }

    await loadLocations(); // ⬅ Locations aus DB laden

  } catch (err) {
    alert("Server nicht erreichbar");
  }
});


  logoutButton.addEventListener('click', function(event) {
    event.preventDefault();
    loginScreen.classList.remove('hidden');
    mainScreen.classList.add('hidden');
    johannesDiv.classList.add('hidden');
    document.getElementById('userID').value = '';
    document.getElementById('passID').value = '';
  }
  );
  addLocationButton.addEventListener('click', function(event) {
    event.preventDefault();
    johannesDiv.classList.remove('hidden');
    addScreen.classList.remove('hidden');
    detailsScreen.classList.add('hidden');
  });
  cancelAddButton.addEventListener('click', function(event) {
    event.preventDefault();
    johannesDiv.classList.add('hidden');
  });

  cancelUpdateButton.addEventListener('click', function(event) {
    event.preventDefault();
    johannesDiv.classList.add('hidden');
  });


// Event-Listener für Location-Box-Klicks
document.querySelector(".locations-list").addEventListener("click", function(event) {
    const clickedBox = event.target.closest(".location-box");
    if (!clickedBox) return;

    currentIndex = Array.from(document.querySelectorAll(".location-box")).indexOf(clickedBox);
    if (currentIndex === -1) return;

    // Details-Screen öffnen
    johannesDiv.classList.remove('hidden');
    addScreen.classList.add('hidden');
    detailsScreen.classList.remove('hidden');

    const daten = locations[currentIndex];

    document.getElementById('updateTitelID').value = daten.title;
    document.getElementById('updateKategorieID').value = daten.category;
    document.getElementById('updateBeschreibungID').value = daten.description;
    document.getElementById('updateStrasseID').value = daten.street;
    document.getElementById('updatePlzID').value = daten.ZIP;
    document.getElementById('updateStadtID').value = daten.city;
    document.getElementById('latKoordinatenID').value = daten.lat;
    document.getElementById('lonKoordinatenID').value = daten.lon;
    document.getElementById('updateBildID2').src = daten.photo;

    // Felder sperren für Normalo
    const eingabeFelder = detailsScreen.querySelectorAll("input, textarea, select");
    eingabeFelder.forEach(feld => feld.disabled = !isAdmin);
});

//AddFormular

addSaveButton.addEventListener('click', async function(event) {
    event.preventDefault();

    // required Felder auslesen
    const titel = document.getElementById('addTitelID').value;
    const strasse = document.getElementById('addTextID').value;
    const hausnummer = document.getElementById('addHausnummerID').value;
    const plz = document.getElementById('addPlzID').value;
    const stadt = document.getElementById('addStadtID').value;
    const kategorie = document.getElementById('addKategorieID').value;
    const beschreibung = document.getElementById('addBeschreibungID').value;

    // Formularvalidierung
    if (!titel || !strasse || !hausnummer || !plz || !stadt) {
        alert("Bitte alle Pflichtfelder ausfüllen!");
        return;
    }

    // Adresse für Nominatim
    const adresse = `${strasse} ${hausnummer} ${plz} ${stadt}`;
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(adresse)}&format=json`;

    try {
        const response = await fetch(url);
        if (response.ok) {
            const data = await response.json();

            if (data.length === 0) {
                alert("Keine Geokoordinaten gefunden. Bitte Adresse prüfen.");
                return; // Add-Screen bleibt offen
            }

            const lat = parseFloat(data[0].lat);
            const lon = parseFloat(data[0].lon);

            // Neues Location-Objekt erzeugen
            const newLocation = {
                title: titel,
                description: beschreibung,
                category: kategorie,
                street: `${strasse} ${hausnummer}`,
                ZIP: plz,
                city: stadt,
                lat: lat,
                lon: lon,
                photo: "" 
            };

            // Hinzufügen zu Location-Array
            await fetch('/loc', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' ,'x-role': 'admin'},
              body: JSON.stringify(newLocation)
            });

            await loadLocations();


          

            // Screen schließen
            johannesDiv.classList.add('hidden');

            alert("Standort erfolgreich hinzugefügt!");

        } else {
            alert("Fehler bei der Verbindung zum Geo-Service.");
        }
    } catch (err) {
        alert("Serverfehler: " + err.message);
    }

  
});

updateButton.addEventListener("click", async function (event) {
    event.preventDefault();

    // Werte aus Formular auslesen
    const titel = document.getElementById('updateTitelID').value;
    const beschreibung = document.getElementById('updateBeschreibungID').value;
    const kategorie = document.getElementById('updateKategorieID').value;
    const strasse = document.getElementById('updateStrasseID').value;
    const plz = document.getElementById('updatePlzID').value;
    const stadt = document.getElementById('updateStadtID').value;

    const adresse = `${strasse} ${plz} ${stadt}`;
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(adresse)}&format=json`;

    let lat = locations[currentIndex].lat;
    let lon = locations[currentIndex].lon;

    // Nur neue Koordinaten, wenn Adresse geändert wurde
    try{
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

    // Standort aktualisieren
    const id = locations[currentIndex]._id;

    await fetch(`/loc/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json','x-role': 'admin' },
      body: JSON.stringify({
        title: titel,
        description: beschreibung,
        category: kategorie,
        street: strasse,
        ZIP: plz,
        city: stadt,
        lat,
        lon
      })
    });

    await loadLocations();
    johannesDiv.classList.add("hidden");
    alert("Standort aktualisiert!");

});

//Delete

deleteUpdateButton.addEventListener("click", async function() {
    if (!confirm("Standort wirklich löschen?")) return;

    // Aus Array löschen
    const id = locations[currentIndex]._id;

    await fetch(`/loc/${id}`, {
      method: 'DELETE', headers:{'x-role': 'admin'}
    });

    await loadLocations();
    johannesDiv.classList.add("hidden");

});