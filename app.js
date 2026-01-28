// Importación de librerías necesarias
const express = require('express');
const app = express();
const PORT = 3000;

const mysql = require('mysql2/promise');
const cors = require('cors');
const session = require('express-session');

// Configuración de middlewares

// Permite recibir datos en formato JSON
app.use(express.json());

// Permite peticiones desde cualquier origen
app.use(cors({
  origin: true,
  credentials: true
}));

// Configuración de sesiones
app.use(session({
  secret: 'secreto_seguro',
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false }
}));

// conexión a la base de datos MySQL
const connection = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'login'
});

app.get('/', (req, res) => {
  res.send('Servicio web activo');
});

// registro de usuario
app.post('/registro', async (req, res) => {
  const { nombre, email, password } = req.body;

  try {
    await connection.query(
      'INSERT INTO usuarios (nombre, email, password) VALUES (?, ?, ?)',
      [nombre, email, password]
    );
    res.status(201).send('Usuario registrado correctamente');
  } catch (error) {
    res.status(500).send('Error al registrar usuario');
  }
});

// sesión de usuario
app.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const [resultados] = await connection.query(
      'SELECT * FROM usuarios WHERE email = ? AND password = ?',
      [email, password]
    );

    if (resultados.length > 0) {
      req.session.usuario = resultados[0].email;
      res.status(200).send('Autenticación satisfactoria');
    } else {
      res.status(401).send('Error en la autenticación');
    }
  } catch (error) {
    res.status(500).send('Error del servidor');
  }
});

// validación de sesión
app.get('/validar', (req, res) => {
  if (req.session.usuario) {
    res.status(200).send('Sesión válida');
  } else {
    res.status(401).send('Sesión no válida');
  }
});

// salida de sesión
app.get('/logout', (req, res) => {
  req.session.destroy();
  res.send('Sesión cerrada');
});

// servidor escuchando en el puerto definido
app.listen(PORT, () => {
  console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});
