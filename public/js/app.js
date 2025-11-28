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
let isAdmin = false;
const locations = [
  {title: "Fahrradweg Alboinstraße" , description: "Fahrradweg führt plötzlich in die engen Straße. Es gibt keine Markierungen oder Schilder, die den Übergang anzeigen.", category: 'Fahrrad', street: "Alboinstraße 12", ZIP: "12103", city: "Berlin", lat: 52.46883, lon: 13.37057, photo: "images/Alboinstr.png"},
  {title:'Bahnübergang Wannsee', street:'Reichsbahnstraße 1', ZIP:'14109', city: 'Berlin', category:'OEPNV', photo:'images/PXL_20251029_114728926.jpg', description:'Nicht barrierefrei, Umweg nötig', lat:52.42049, lon:13.17951},
  {title:'Fahrradweg Oberlandstraße', street:'Oberlandstraße 74', ZIP:'12099', city: 'Berlin', category:'Fahrrad', description:'Fahrradweg führt plötzlich in die engen Straße. Es gibt keine Markierungen oder Schilder, die den Übergang anzeigen.', lat:52.46375, lon:13.40595, photo: "images/Oberlandstr.png"}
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

// Foreach durch die sichtbaren Boxen
locationBoxes.forEach(function(element, index) {
  element.addEventListener('click', function() {
    johannesDiv.classList.remove('hidden');
    addScreen.classList.add('hidden');
    detailsScreen.classList.remove('hidden');
    const daten = locations[index];
    document.getElementById('updateTitelID').value = daten.title;
    document.getElementById('updateKategorieID').value = daten.category;
    document.getElementById('updateBeschreibungID').value = daten.description;
    document.getElementById('updateStrasseID').value = daten.street;
    document.getElementById('updatePlzID').value = daten.ZIP;
    document.getElementById('updateStadtID').value = daten.city;
    document.getElementById('latKoordinatenID').value = daten.lat;
    document.getElementById('lonKoordinatenID').value = daten.lon;
    document.getElementById('updateBildID2').src = daten.photo;
    const eingabeFelder = detailsScreen.querySelectorAll('input, textarea, select');
    eingabeFelder.forEach(function(feld) {
        if (isAdmin === true) {
            feld.disabled = false;
        } else {
            feld.disabled = true;
        }
    });
  });

});