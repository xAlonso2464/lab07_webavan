import userRepository from '../repositories/UserRepository.js';
import bcrypt from 'bcrypt';


class UserService {
async getAll() {
return userRepository.getAll();
}


async getById(id) {
const user = await userRepository.findById(id);
if (!user) {
const err = new Error('Usuario no encontrado');
err.status = 404;
throw err;
}
return user;
}


async updateMe(id, payload) {
// If password is present, hash it
const update = { ...payload };
if (update.password) {
const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS ?? '10', 10);
update.password = await bcrypt.hash(update.password, saltRounds);
}
// Prevent roles update from here
delete update.roles;
const updated = await userRepository.updateById(id, update);
if (!updated) {
const err = new Error('No se pudo actualizar el usuario');
err.status = 400;
throw err;
}
return updated;
}
}


export default new UserService();