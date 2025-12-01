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

const locations = [
  {title: "Fahrradweg Alboinstraße" , description: "Fahrradweg führt plötzlich in die engen Straße. Es gibt keine Markierungen oder Schilder, die den Übergang anzeigen.", category: 'Fahrradweg', street: "Alboinstraße 12", ZIP: "12103", city: "Berlin", lat: 52.46883, lon: 13.37057, photo: "images/Alboinstr.png"},
  {title:'Bahnübergang Wannsee', street:'Reichsbahnstraße 1', ZIP:'14109', city: 'Berlin', category:'OEPNV', photo:'images/PXL_20251029_114728926.jpg', description:'"Bahnübergang zu einem Gleis nicht barrierefrei erreichbar. Um das Gleis zu erreichen muss man den Bahnhof via Tunnel verlassen, um ihn herumgehen und eine rote Überführung via Treppen nutzen. Für Rollstullfahrer, Rentner oder Reisende mit Koffern sehr schlecht."', lat:52.42049, lon:13.17951},
  {title:'Fahrradweg Oberlandstraße', street:'Oberlandstraße 74', ZIP:'12099', city: 'Berlin', category:'Fahrradweg', description:'Fahrradweg führt plötzlich in die engen Straße. Es gibt keine Markierungen oder Schilder, die den Übergang anzeigen.', lat:52.46375, lon:13.40595, photo: "images/Oberlandstr.png"}
]

  loginForm.addEventListener('submit', function(event) {
    event.preventDefault(); // Verhindert das Neuladen der Seite
    console.log("Login-Button wurde gedrückt!");
    const username = document.getElementById('userID').value;
    const password = document.getElementById('passID').value;
    if (username === 'admina' && password === 'password') {
      isAdmin = true;
      loginScreen.classList.add('hidden');
      mainScreen.classList.remove('hidden');
      johannesDiv.classList.add('hidden');
      addLocationButton.classList.remove('hidden');
      updateButton.classList.remove('hidden');
      deleteUpdateButton.classList.remove('hidden');
      welcomeMessage.textContent = 'Hallo Mina!';
    } else if (username === 'normalo' && password === 'password') {
      isAdmin = false;
      loginScreen.classList.add('hidden');
      mainScreen.classList.remove('hidden');
      johannesDiv.classList.add('hidden');
      addLocationButton.classList.add('hidden');
      updateButton.classList.add('hidden');
      deleteUpdateButton.classList.add('hidden');
      welcomeMessage.textContent = 'Hallo Normalo!';
    } else {
      alert("Bitte gültigen Nutzernamen und Passwort eingeben!")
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
            locations.push(newLocation);

            // UI aktualisieren
            const neu = document.createElement("div");
            neu.className = "location-box";
            neu.innerHTML = `<span class="summary-text"><strong>${titel}</strong></span>`;
            document.querySelector(".locations-list").appendChild(neu);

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
    locations[currentIndex] = {
        ...locations[currentIndex],
        title: titel,
        description: beschreibung,
        category: kategorie,
        street: strasse,
        ZIP: plz,
        city: stadt,
        lat: lat,
        lon: lon
    };

    // Liste im UI auch aktualisieren
    document.querySelectorAll(".location-box")[currentIndex].innerHTML =
        `<span class="summary-text"><strong>${titel}</strong></span>`;

    johannesDiv.classList.add("hidden");
    alert("Standort aktualisiert!");
});

//Delete

deleteUpdateButton.addEventListener("click", function() {
    if (!confirm("Standort wirklich löschen?")) return;

    // Aus Array löschen
    locations.splice(currentIndex, 1);

    // Aus UI löschen
    document.querySelectorAll(".location-box")[currentIndex].remove();

    johannesDiv.classList.add("hidden");
});