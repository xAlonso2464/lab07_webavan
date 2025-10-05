import userRepository from '../repositories/UserRepository.js';
import roleRepository from '../repositories/RoleRepository.js';
import bcrypt from 'bcrypt';


export default async function seedUsers() {
try {
const adminRole = await roleRepository.findByName('admin');
const userRole = await roleRepository.findByName('user');
const adminEmail = 'admin@example.com';
const existing = await userRepository.findByEmail(adminEmail);
if (!existing) {
const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS ?? '10', 10);
const hashed = await bcrypt.hash('Admin123#', saltRounds);
const admin = await userRepository.create({
email: adminEmail,
password: hashed,
name: 'Admin',
lastName: 'Default',
phoneNumber: '999999999',
birthdate: new Date('1990-01-01'),
roles: [adminRole._id, userRole._id]
});
console.log('Admin user seeded:', adminEmail);
}
} catch (err) {
console.error('Error seeding users', err);
}
}