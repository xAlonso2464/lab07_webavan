// src/routes/users.routes.js
import express from 'express';
import UserController from '../controllers/UserController.js';
import authenticate from '../middlewares/authenticate.js';
import authorize from '../middlewares/authorize.js';

const router = express.Router();

// Solo admin: lista todos
router.get('/', authenticate, authorize(['admin']), UserController.getAll);

// Perfil propio
router.get('/me', authenticate, UserController.getMe);

// Editar perfil propio
router.put('/me', authenticate, UserController.updateMe);

// Solo admin: detalle por ID
router.get('/:id', authenticate, authorize(['admin']), UserController.getById);

export default router;
