// Archivo principal: arranca el servidor web
require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path');

const app = express();
app.use(express.json());                                   // leer JSON del navegador
app.use(session({ secret: process.env.SESSION_SECRET, resave: false, saveUninitialized: false }));
app.use(express.static(path.join(__dirname, 'publico')));  // páginas HTML, CSS y JS
app.use('/api', require('./rutas'));                       // todas las rutas de datos

// Si algo falla sin controlar, respondemos un error simple
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Error del servidor' });
});

app.listen(process.env.PORT || 3000, () => console.log('Servidor en http://localhost:' + (process.env.PORT || 3000)));
