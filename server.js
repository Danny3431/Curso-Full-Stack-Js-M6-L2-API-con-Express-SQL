// Carga las variables de entorno desde el archivo .env (usuario, contraseña, nombre de base, etc.)
require('dotenv').config({ override: true });
// Framework para crear el servidor web y definir rutas (endpoints)
const express = require('express');
// Cliente de PostgreSQL para conectarse y hacer consultas a la base de datos
const { Pool } = require('pg');
// Módulo de Node.js para manejar rutas de archivos del sistema
const path = require('path');

// Crea la aplicación Express
const app = express();
// Puerto donde escuchará el servidor; usa el del .env o 3000 por defecto
const puerto = process.env.PORT || 3000;

// Sirve los archivos estáticos de la carpeta public (HTML, CSS, JS del frontend)
app.use(express.static(path.join(__dirname, 'public')));
// Permite leer datos enviados desde formularios HTML
app.use(express.urlencoded({ extended: true }));

// Configuración de conexión a PostgreSQL usando las variables del archivo .env
const dbConfig = {
  host: process.env.DB_HOST || process.env.PGHOST || 'localhost',
  port: Number(process.env.DB_PORT || process.env.PGPORT) || 5432,
  user: process.env.DB_USER || process.env.PGUSER,
  password: process.env.DB_PASSWORD || process.env.PGPASSWORD,
  database: process.env.DB_NAME || process.env.PGDATABASE
};

if (!dbConfig.user || !dbConfig.password || !dbConfig.database) {
  console.error('Faltan variables de entorno DB_USER, DB_PASSWORD o DB_NAME. Revisa tu archivo .env');
  process.exit(1);
}

// Pool de conexiones: permite reutilizar conexiones a la base de datos de forma eficiente
const pool = new Pool(dbConfig);

// Variable que indica si la base de datos ya está lista para recibir consultas
let dbReady = false;

async function inicializarBaseDeDatos() {
  try {
    await pool.query('SELECT 1');
    console.log('Conexión a PostgreSQL establecida');

    await pool.query(`
      CREATE TABLE IF NOT EXISTS conductores (
        nombre VARCHAR(255),
        edad INTEGER
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS automoviles (
        marca VARCHAR(255),
        patente VARCHAR(255),
        nombre_conductor VARCHAR(255)
      );
    `);

    const datosBase = [
      ['Don Pepe', 55],
      ['Pedro', 25],
      ['Maria', 33],
      ['Francisco', 19],
      ['Camilo', 29],
      ['Andres', 35],
      ['Mario', 48],
      ['Felipe', 33]
    ];

    for (const [nombre, edad] of datosBase) {
      const existente = await pool.query('SELECT 1 FROM conductores WHERE nombre = $1', [nombre]);
      if (existente.rows.length === 0) {
        await pool.query('INSERT INTO conductores (nombre, edad) VALUES ($1, $2)', [nombre, edad]);
      }
    }

    const autosBase = [
      ['Ford', 'HXJH55', 'Felipe'],
      ['Toyota', 'HLSA26', 'Pedro'],
      ['Mercedes', 'JFTS47', 'Maria'],
      ['Chevrolet', 'RTPP97', 'Francisco'],
      ['Nissan', 'SDTR51', 'Don Pepe'],
      ['Mazda', 'RDCS19', 'Francisco'],
      ['Kia', 'KDTZ28', 'Don Pepe'],
      ['Jeep', 'FFDF88', 'Paulina'],
      ['Suzuki', 'DRTS41', 'Heriberto'],
      ['Honda', 'BXVZ67', 'Manuel']
    ];

    for (const [marca, patente, nombreConductor] of autosBase) {
      const existente = await pool.query('SELECT 1 FROM automoviles WHERE patente = $1', [patente]);
      if (existente.rows.length === 0) {
        await pool.query('INSERT INTO automoviles (marca, patente, nombre_conductor) VALUES ($1, $2, $3)', [marca, patente, nombreConductor]);
      }
    }

    dbReady = true;
    console.log('Base lista');
  } catch (error) {
    console.error('No se pudo conectar a PostgreSQL. Verifica que el servicio esté activo y que las credenciales sean correctas.');
    console.error(error.message);
  }
}

inicializarBaseDeDatos();

app.get('/', async (req, res) => {
  if (!dbReady) {
    return res.status(503).send('La base de datos aún no está lista');
  }

  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Endpoint: GET /conductores
// Retorna la lista completa de conductores ordenados por nombre
app.get('/conductores', async (req, res) => {
  try {
    const resultado = await pool.query('SELECT * FROM conductores ORDER BY nombre');
    res.json(resultado.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Función reutilizable que retorna todos los automóviles ordenados por patente
// Se registra con tres rutas distintas para aceptar la URL con o sin tilde
async function obtenerAutomoviles(req, res) {
  try {
    const resultado = await pool.query('SELECT * FROM automoviles ORDER BY patente');
    res.json(resultado.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// Endpoint: GET /automoviles (también acepta /automóviles)
app.get('/automoviles', obtenerAutomoviles);
app.get('/automóviles', obtenerAutomoviles);
app.get('/autom%C3%B3viles', obtenerAutomoviles);

// Endpoint: GET /conductoressinauto?edad=<numero>
// Retorna conductores que son menores a la edad indicada y no tienen auto registrado
app.get('/conductoressinauto', async (req, res) => {
  const edad = Number(req.query.edad);

  if (!Number.isFinite(edad)) {
    return res.status(400).json({ error: 'Debe enviar una edad válida' });
  }

  try {
    const resultado = await pool.query(`
      SELECT c.nombre, c.edad
      FROM conductores c
      WHERE c.edad < $1
        AND NOT EXISTS (
          SELECT 1
          FROM automoviles a
          WHERE LOWER(BTRIM(a.nombre_conductor)) = LOWER(BTRIM(c.nombre))
        )
      ORDER BY c.nombre
    `, [edad]);
    res.json(resultado.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Endpoint: GET /solitos
// Retorna dos listas:
// 1. Conductores que no aparecen en la tabla automóviles
// 2. Automóviles cuyo nombre_conductor no existe en la tabla conductores
app.get('/solitos', async (req, res) => {
  try {
    const conductoresSinAuto = await pool.query(`
      SELECT c.nombre, c.edad
      FROM conductores c
      WHERE NOT EXISTS (
        SELECT 1
        FROM automoviles a
        WHERE LOWER(BTRIM(a.nombre_conductor)) = LOWER(BTRIM(c.nombre))
      )
      ORDER BY c.nombre
    `);

    const autosSinConductor = await pool.query(`
      SELECT a.marca, a.patente, a.nombre_conductor
      FROM automoviles a
      WHERE a.nombre_conductor IS NULL
        OR BTRIM(a.nombre_conductor) = ''
        OR NOT EXISTS (
          SELECT 1
          FROM conductores c
          WHERE LOWER(BTRIM(c.nombre)) = LOWER(BTRIM(a.nombre_conductor))
        )
      ORDER BY a.patente
    `);

    res.json({
      conductoresSinAuto: conductoresSinAuto.rows,
      autosSinConductor: autosSinConductor.rows
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Endpoint: GET /auto?patente=<string>  o  GET /auto?iniciopatente=<letra>
// Con patente exacta: retorna el auto y los datos de su conductor (si existe)
// Con iniciopatente: retorna todos los autos cuya patente comienza con esa letra/letras
app.get('/auto', async (req, res) => {
  const { patente, iniciopatente } = req.query;

  try {
    let resultado;

    if (patente) {
      resultado = await pool.query(`
        SELECT a.*, c.nombre AS conductor_nombre, c.edad AS conductor_edad
        FROM automoviles a
        LEFT JOIN conductores c ON a.nombre_conductor = c.nombre
        WHERE a.patente = $1
      `, [patente]);
    } else if (iniciopatente) {
      resultado = await pool.query(`
        SELECT a.*, c.nombre AS conductor_nombre, c.edad AS conductor_edad
        FROM automoviles a
        LEFT JOIN conductores c ON a.nombre_conductor = c.nombre
        WHERE a.patente ILIKE $1
        ORDER BY a.patente
      `, [`${iniciopatente}%`]);
    } else {
      return res.status(400).json({ error: 'Debe enviar patente o iniciopatente' });
    }

    if (resultado.rows.length === 0) {
      return res.status(404).json({ error: 'No se encontró el automóvil' });
    }

    res.json(resultado.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(puerto, () => {
  console.log(`Servidor ejecutándose en http://localhost:${puerto}`);
});