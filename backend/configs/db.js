const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

class Database {
    constructor(){
        this.pool = null;
        this.host = process.env.DB_HOST;
        this.user = process.env.DB_USER;
        this.password = process.env.DB_PASSWORD;
        this.database = process.env.DB_NAME;
    }
    
    async connect(){
        try {
            this.pool = mysql.createPool({
                host: this.host,
                user: this.user,
                password: this.password,
                database: this.database,
                waitForConnections: true,
                connectionLimit: 10,
                queueLimit: 0
            });

            const connection = await this.pool.getConnection();
            console.log('Attempting to connect to the database........');
            console.log('==================================');
            console.log('Database connected successfully.');
            console.log('==================================');
            connection.release();

        }catch (error) {
            console.error('Error connecting to the database:', error);
            throw error;
        }
    }

    async query(sql, params = []) {
        if (!this.pool) {
            throw new Error('Database not connected. Call connect() first.');
        }
        const [rows] = await this.pool.execute(sql, params);
        return rows;
    }

    getPool() {
        return this.pool;
    }
}

const db = new Database();
module.exports = db;