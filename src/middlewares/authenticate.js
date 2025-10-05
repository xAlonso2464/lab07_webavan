// src/middlewares/authenticate.js
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

function isHexObjectId(str) {
  return typeof str === 'string' && /^[0-9a-fA-F]{24}$/.test(str);
}

export default async function authenticate(req, res, next) {
  try {
    const h = req.headers.authorization;
    if (!h || !h.startsWith('Bearer ')) {
      console.log('[auth] sin Authorization Bearer');
      return res.status(401).json({ message: 'Token no proporcionado' });
    }

    const token = h.split(' ')[1];
    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET || 'secretKey');
    } catch (e) {
      console.log('[auth] verify fail:', e.name, e.message);
      return res.status(401).json({ message: 'Token inválido o expirado' });
    }

    console.log('[auth] payload:', { sub: payload.sub, email: payload.email, roles: payload.roles });

    let user = null;

    // 1) buscar por sub si parece ObjectId
    if (isHexObjectId(payload.sub)) {
      user = await User.findById(payload.sub).exec();
      console.log('[auth] findById(sub) ->', !!user);
    } else if (payload.sub) {
      console.log('[auth] sub no parece ObjectId:', payload.sub);
    }

    // 2) respaldo por email
    if (!user && payload.email) {
      user = await User.findOne({ email: payload.email }).exec();
      console.log('[auth] findOne(email) ->', !!user);
    }

    if (!user) {
      console.log('[auth] usuario no encontrado. sub:', payload.sub, 'email:', payload.email);
      // 401 para que el front te lleve a /signIn y renueve token
      return res.status(401).json({ message: 'Usuario no encontrado' });
    }

    req.user = user;
    req.userRoles = Array.isArray(payload.roles) ? payload.roles.filter(Boolean) : [];
    next();
  } catch (e) {
    console.log('[auth] error inesperado:', e);
    return res.status(401).json({ message: 'Token inválido o expirado' });
  }
}
