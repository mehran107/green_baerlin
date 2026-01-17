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

//checke nach adminRchten
function checkAdminRole(req, res, next) {
  // Beispiel: Rolle wird als Header mitgeschickt (nur minimaler Patch)
  const role = req.headers['x-role'];
  if (role !== 'admin') {
    return res.status(403).send('Forbidden: Admins only');
  }
  next();
}
/*  POST /loc
*/
locRouter.post("/",checkAdminRole, async (req, res) => {
  try {
    const location = req.body;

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

/* PUT /loc/:id
   */
locRouter.put("/:id",checkAdminRole, async (req, res) => {
  try {
    const modified = await updateLocation(req.params.id, req.body);
    if (modified === 0) return res.sendStatus(404);
    res.sendStatus(204);
  } catch (err) {
    console.error(err);
    res.status(400).send("Could not update location");
  }
});

/* DELETE /loc/:id
    */
locRouter.delete("/:id",checkAdminRole ,async (req, res) => {
  try {
    const deleted = await deleteLocation(req.params.id);
    if (deleted === 0) return res.sendStatus(404);
    res.sendStatus(204);
  } catch (err) {
    console.error(err);
    res.status(400).send("Could not delete location");
  }
});

export default locRouter;
