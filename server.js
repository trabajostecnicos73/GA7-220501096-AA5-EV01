// server.js: Maneja las rutas y la lógica de negocio

const express = require('express');
const db = require('./db'); 
const cors = require('cors'); // Importamos la librería CORS

const app = express();
const PORT = 3000;

// **********************************************
// CONFIGURACIÓN CORS
// **********************************************
// Configuración estricta de CORS. Debes cambiar el 'origin' 
// al puerto donde corre tu aplicación de frontend (ej: 8080, 3001, 5173).
const corsOptions = {
    // Si tu frontend corre en http://localhost:5173 (ej. Vite/React), usa esto:
    origin: 'http://localhost:5173', 
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
    optionsSuccessStatus: 204
};

// Aplicamos la configuración de CORS a todas las rutas
app.use(cors(corsOptions)); 

// Middleware para leer JSON
app.use(express.json());


// **********************************************
// ENDPOINT DE AUTENTICACIÓN (REGISTRO / INICIO DE SESIÓN)
// **********************************************
app.post('/api/auth', async (req, res) => {
    // 1. Extraer todos los datos del body
    const { cedula, contraseña, nombre, apellido, telefono, correo } = req.body;

    // 2. Validación básica de datos
    if (!cedula || !contraseña) {
        return res.status(400).json({ 
            error: "Error en la autenticación.",
            detalle: "La cédula y la contraseña son requeridas."
        });
    }

    try {
        // 3. Buscar el usuario usando la función del módulo db.js
        const usuarioEncontrado = await db.buscarUsuarioPorCedula(cedula);

        // **********************************************
        // LÓGICA DE REGISTRO
        // **********************************************
        if (!usuarioEncontrado) {
            
            // Requerimos todos los campos para el registro
            if (!nombre || !apellido || !telefono || !correo) {
                 return res.status(400).json({ 
                    error: "Error en el registro.",
                    detalle: "Faltan datos personales para completar el registro."
                });
            }

            // Registrar el usuario usando la función del módulo db.js
            // NOTA: Recuerda que db.js debe tener la lógica de inserción actualizada
            await db.registrarUsuario({ nombre, apellido, cedula, telefono, correo, contraseña });

            console.log(`Usuario registrado en smartparking: ${cedula}`);
            
            return res.status(201).json({ 
                mensaje: "Autenticación satisfactoria (Usuario registrado con éxito en SmartParking)." 
            });
        }

        // **********************************************
        // LÓGICA DE INICIO DE SESIÓN
        // **********************************************
        
        // El usuario SÍ existe: verificamos la contraseña
        if (usuarioEncontrado.contraseña === contraseña) {
            console.log(`Inicio de sesión exitoso para: ${cedula}`);
            return res.status(200).json({ 
                mensaje: "Autenticación satisfactoria." 
            });
        } else {
            // Contraseña incorrecta
            console.log(`Fallo de autenticación para: ${cedula} (Contraseña incorrecta)`);
            return res.status(401).json({ 
                error: "Error en la autenticación.",
                detalle: "Contraseña incorrecta."
            });
        }

    } catch (error) {
        // El manejo de errores incluye ahora errores de conexión o duplicidad (manejo en db.js)
        console.error('Error en el proceso:', error);
        
        // Error de duplicidad de entrada (cedula o correo ya existen)
        if (error.code === 'ER_DUP_ENTRY') {
             return res.status(409).json({ 
                error: "Error de registro.",
                detalle: "La cédula o el correo ya están registrados en el sistema." 
            });
        }

        return res.status(500).json({ 
            error: "Error interno del servidor.",
            detalle: "Fallo en la base de datos o en la conexión." 
        });
    }
});


// **********************************************
// INICIO DEL SERVIDOR
// **********************************************
app.listen(PORT, () => {
    console.log(`Servicio Web de Autenticación SmartParking corriendo en http://localhost:${PORT}`);
    console.log(`Estructura limpia con db.js y server.js. CORS activo.`);
});
