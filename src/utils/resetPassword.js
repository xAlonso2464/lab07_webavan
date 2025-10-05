// src/utils/resetPassword.js
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';

dotenv.config();

async function run() {
  const email = 'alonso@gmail.com';
  const newPlainPassword = 'Tecsup2025$'; // la que vas a usar al loguear

  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/express-mongo-auth');

  const user = await User.findOne({ email }).exec();
  if (!user) {
    console.log('No existe el usuario con ese email');
    process.exit(1);
  }

  // Asigna la contraseña en plano; el pre('save') del modelo la hashea
  user.password = newPlainPassword;
  await user.save();

  console.log('Contraseña reseteada OK para:', email);
  await mongoose.disconnect();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
