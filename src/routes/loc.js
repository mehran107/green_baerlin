import multer from 'multer';
import path from 'path';
import fs from 'fs';
// MULTER KONFIGURATION
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/images/'); 
  },
  filename: function (req, file, cb) {
    // Zeitstempel + Zufall + Endung (.jpg)
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });


import { Router } from "express";
import {
  findAllLocations,
  findLocationById,
  createLocation,
  updateLocation,
  deleteLocation
} from "../db/mongoCRUDs.js";


const locRouter = Router();

/* GET /loc
*/
locRouter.get("/", async (req, res) => {
  try {
    const locations = await findAllLocations();
    res.status(200).json(locations);
  } catch (err) {
    console.error(err);
    res.status(500).send("Could not fetch locations");
  }
});

/* GET /loc/:id
 */
locRouter.get("/:id", async (req, res) => {
  const location = await findLocationById(req.params.id);
  if (!location) return res.sendStatus(404);
  res.status(200).json(location);
});


/* POST /loc */
locRouter.post("/", upload.single('image'), async (req, res) => {
  try {
    const location = req.body;

    if (req.file) {
      location.photo = 'images/' + req.file.filename;
    } else {
      location.photo = '';
    }

    if (location.lat) location.lat = parseFloat(location.lat);
    if (location.lon) location.lon = parseFloat(location.lon);

    if (!location.title || !location.street || !location.city) {
      return res.status(400).send("Missing required fields");
    }

    const insertedId = await createLocation(location);

    res
      .status(201)
      .set("Location", `/loc/${insertedId}`)
      .json({ _id: insertedId });
  } catch (err) {
    console.error(err);
    res.status(400).send("Could not create location");
  }
});

/* PUT /loc/:id */
locRouter.put("/:id", upload.single('image'), async (req, res) => {
  try {
    const changes = req.body;
    
    console.log("--- UPDATE REQUEST ---");
    console.log("Soll löschen?", changes.deleteImage);
    console.log("Neues Bild dabei?", req.file ? "Ja" : "Nein");

    const oldLocation = await findLocationById(req.params.id);

    if (req.file) {
  
      if (oldLocation.photo) {
          try { fs.unlinkSync(path.join('public', oldLocation.photo)); } catch(e){}
      }
      changes.photo = 'images/' + req.file.filename;
    } 
    
   
    else if (changes.deleteImage === 'true') {
      console.log("Lösche altes Bild...");
      
      if (oldLocation.photo) {
          try { fs.unlinkSync(path.join('public', oldLocation.photo)); } catch(e){}
      }
      
      changes.photo = ""; 
    }

    delete changes.deleteImage;

    if (changes.lat) changes.lat = parseFloat(changes.lat);
    if (changes.lon) changes.lon = parseFloat(changes.lon);

    const modified = await updateLocation(req.params.id, changes);
    if (modified === 0) return res.sendStatus(404);
    res.sendStatus(204);

  } catch (err) {
    console.error(err);
    res.status(400).send("Could not update location");
  }
});

/* DELETE /loc/:id */
locRouter.delete("/:id", async (req, res) => {
  try {

    const location = await findLocationById(req.params.id);
    
    if (!location) return res.sendStatus(404);

    if (location.photo) {
        try {
            const dateiPfad = path.join(process.cwd(), 'public', location.photo);
            if (fs.existsSync(dateiPfad)) {
                fs.unlinkSync(dateiPfad);
                console.log("Bild gelöscht:", dateiPfad);
            }
        } catch (e) {
            console.error("Fehler beim Löschen des Bildes:", e);
        }
    }

    const deleted = await deleteLocation(req.params.id);
    res.sendStatus(204);

  } catch (err) {
    console.error(err);
    res.status(400).send("Could not delete location");
  }
});

export default locRouter;
