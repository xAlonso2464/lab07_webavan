// src/services/AuthService.js
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

class AuthService {
  async signIn({ email, password }) {
    const user = await User.findOne({ email }).exec();
    if (!user) throw new Error('Usuario no encontrado');

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) throw new Error('Contraseña incorrecta');

    // Normaliza roles
    let roles = Array.isArray(user.roles) ? user.roles : [];
    roles = roles.map(r => (typeof r === 'string' ? r : r?.name)).filter(Boolean);
    if (roles.length === 0) roles = ['user'];

    const token = jwt.sign(
      {
        sub: user._id.toString(),
        email: user.email,    // 👈 respaldo por correo
        roles
      },
      process.env.JWT_SECRET || 'secretKey',
      { expiresIn: process.env.JWT_EXPIRES_IN || '3h' }
    );

    return { token, user: { _id: user._id, name: user.name, lastName: user.lastName, email: user.email, roles } };
  }
}

export default new AuthService();
