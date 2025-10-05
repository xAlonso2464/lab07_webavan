import User from '../models/User.js';


class UserRepository {
async create(userData) {
const user = new User(userData);
return user.save();
}
async findByEmail(email) {
return User.findOne({ email }).populate('roles').exec();
}
async findById(id) {
return User.findById(id).select('-password').populate('roles').exec();
}
async getAll() {
return User.find().select('-password').populate('roles').exec();
}
async updateById(id, update) {
return User.findByIdAndUpdate(id, update, { new: true }).select('-password').populate('roles').exec();
}
}


export default new UserRepository();