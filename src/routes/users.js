import { Router } from 'express';
import { findAllUsers, findOneUser } from '../db/mongoCRUDs.js';

let usersRouter = Router();

// GET /users - Liste aller User
usersRouter.get('/', async (req, res) => {
  try {
    const users = await findAllUsers();
    if (users) {
      res.status(200).json(users);
    } else {
      res.status(404).send('Users not found!');
    }
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// POST /login - Login validieren
usersRouter.post('/', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).send('Username and password required');
  }
  try {
    const user = await findOneUser(username, password);
    if (user) {
      res.status(200).json(user); // Passwort ist bereits entfernt in findOneUser
    } else {
      res.status(401).send('Bad Login Credentials');
    }
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

export default usersRouter;