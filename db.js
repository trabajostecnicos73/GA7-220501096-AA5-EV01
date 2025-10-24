// db.js: Maneja la conexión y la lógica de la base de datos

const mysql = require('mysql2/promise');

// **********************************************
// CONFIGURACIÓN DE CONEXIÓN A MySQL
// ¡AJUSTA ESTAS CREDENCIALES A TU BASE DE DATOS!
// **********************************************
const dbConfig = {
    host: 'localhost',      
    user: 'root',           
    password: 'PasswordMySQL', 
    database: 'smartparking' 
};

// Crea el pool de conexiones (más eficiente que crear una nueva por cada petición)
const pool = mysql.createPool(dbConfig);


// ----------------------------------------------------
// 1. FUNCIÓN PARA BUSCAR USUARIO POR CÉDULA
// ----------------------------------------------------
async function buscarUsuarioPorCedula(cedula) {
    // Usamos pool.execute, que toma una conexión del pool y la devuelve automáticamente
    const [rows] = await pool.execute(
        'SELECT cedula, contraseña FROM usuarios WHERE cedula = ?',
        [cedula]
    );
    return rows[0]; // Retorna el primer usuario encontrado (o undefined)
}


// ----------------------------------------------------
// 2. FUNCIÓN PARA REGISTRAR NUEVO USUARIO
// ----------------------------------------------------
async function registrarUsuario(data) {
    const { nombre, apellido, cedula, telefono, correo, contraseña } = data;
    
    // Consulta INSERT
    await pool.execute(
        'INSERT INTO usuarios (nombre, apellido, cedula, telefono, correo, contraseña) VALUES (?, ?, ?, ?, ?, ?)',
        [nombre, apellido, cedula, telefono, correo, contraseña]
    );
    return true; // Indicamos éxito
}


// ----------------------------------------------------
// EXPORTAMOS LAS FUNCIONES PARA USARLAS EN server.js
// ----------------------------------------------------
module.exports = {
    buscarUsuarioPorCedula,
    registrarUsuario
};