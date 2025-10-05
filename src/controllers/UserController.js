import userService from '../services/UserService.js';
import userRepository from '../repositories/UserRepository.js';


class UserController {
async getAll(req, res, next) {
try {
const users = await userService.getAll();
res.status(200).json(users);
} catch (err) {
next(err);
}
}


  async getMe(req, res) {
    try {
      console.log('[getMe] start. user id:', req.user?._id?.toString());
      const u = req.user;
      if (!u) {
        console.log('[getMe] no req.user');
        return res.status(401).json({ message: 'No autenticado' });
      }

      const payload = {
        _id: u._id,
        name: u.name,
        lastName: u.lastName,
        email: u.email,
        phoneNumber: u.phoneNumber,
        birthdate: u.birthdate,
        address: u.address,
        url_profile: u.url_profile,
        roles: req.userRoles || []
      };

      console.log('[getMe] ok. sending JSON');
      return res.status(200).json(payload);
    } catch (err) {
      console.error('[getMe] ERROR:', err);
      // responde SIEMPRE
      return res.status(500).json({ message: 'Error al obtener usuario' });
    }
  }




async getById(req, res, next) {
try {
const user = await userRepository.findById(req.params.id);
if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
res.status(200).json(user);
} catch (err) {
next(err);
}
}


async updateMe(req, res, next) {
try {
const payload = req.body;
const updated = await userService.updateMe(req.userId, payload);
res.status(200).json(updated);
} catch (err) {
next(err);
}
}
}


export default new UserController();