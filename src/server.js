import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import expressLayouts from 'express-ejs-layouts';
import apiUserRoutes from './routes/users.routes.js';


import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/users.routes.js';
import seedRoles from './utils/seedRoles.js';
import seedUsers from './utils/seedUsers.js';


dotenv.config();


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


const app = express();


app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// Views & static
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.use(expressLayouts);
app.set('layout', 'layout'); // 👈 ESTA LÍNEA ES CLAVE
app.use('/api/users', apiUserRoutes);


app.use('/public', express.static(path.join(__dirname, '..', 'public')));


// Frontend routes (EJS pages)
import viewRoutes from './routes/view.routes.js';
app.use('/', viewRoutes);


// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);


// health
app.get('/health', (req, res) => res.json({ ok: true }));


// 404 view last
app.use((req, res) => {
res.status(404).render('404');
});

app.get('/api/ping', (req, res) => {
  res.json({ ok: true, now: new Date().toISOString() });
});


// global error handler
app.use((err, req, res, next) => {
console.error(err);
if (req.originalUrl.startsWith('/api/')) {
res.status(err.status || 500).json({ message: err.message || 'Error interno del servidor' });
} else {
res.status(err.status || 500).render('error', { message: err.message || 'Error interno' });
}
});


app.use((err, req, res, next) => {
  console.error('🔥 ERROR global:', err && (err.stack || err));
  if (res.headersSent) return next(err);
  res.status(err.status || 500).json({
    message: 'Server error',
    error: err.message || 'Unexpected error',
  });
});

const PORT = process.env.PORT || 3000;


mongoose.connect(process.env.MONGODB_URI, { autoIndex: true })
.then(async () => {
console.log('Mongo connected');
await seedRoles();
await seedUsers();
app.listen(PORT, () => console.log(`Servidor corriendo en http://localhost:${PORT}`));
})
.catch(err => {
console.error('Error al conectar con Mongo:', err);
process.exit(1);
});