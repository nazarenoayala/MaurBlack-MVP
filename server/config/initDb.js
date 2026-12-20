const fs = require('fs');
const path = require('path');
const db = require('./db');

//Crea las tablas nuevas (blog) si todavia no existen, asi no hace falta tocar la DB a mano
const initDb = async () => {
    try {
        const sql = fs.readFileSync(path.join(__dirname, '..', 'migrations', '001_blog.sql'), 'utf8');
        const statements = sql
            .split(';')
            .map(s => s.split('\n').filter(line => !line.trim().startsWith('--')).join('\n').trim())
            .filter(Boolean);
        for (const statement of statements) {
            await db.query(statement);
        }
        console.log('Tablas de blog verificadas');
    } catch (error) {
        console.error('Error creando tablas de blog:', error.message);
    }
};

module.exports = initDb;
