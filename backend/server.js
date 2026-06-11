const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const db = require('./configs/db');

dotenv.config();

class Server {
    constructor() {
        this.app = express();
        this.port = process.env.PORT || 8080;
        this.db = db;
        
        this.setupMiddleware();
        this.setupRoutes();
    }

    setupMiddleware() {
        this.app.use(cors());
        this.app.use(express.json());
        
        this.app.use((req, res, next) => {
            console.log(`${req.method} ${req.url}`);
            if (req.method === 'POST') {
                console.log('Body:', JSON.stringify(req.body, null, 2));
            }
            next();
        });
    }

    setupRoutes() {
        // Health check
        this.app.get('/api/health', (req, res) => {
            res.json({ 
                status: 'OK', 
                uptime: process.uptime()
            });
        });

        // 🔥 POST - ESP32 sends data here → SAVES TO DATABASE
        this.app.post('/api/sensor', async (req, res) => {
            try {
                const { PS_ID, SENSOR_ID, VALUE1, VALUE2, VALUE3 } = req.body;

                console.log('\n📊 Sensor Data Received:');
                console.log('   PS_ID:', PS_ID);
                console.log('   SENSOR_ID:', SENSOR_ID);
                console.log('   VALUE1:', VALUE1);

                // Save to MySQL database
                const sql = `INSERT INTO sensor_readings (ps_id, sensor_id, value1, value2, value3) 
                             VALUES (?, ?, ?, ?, ?)`;
                const result = await this.db.query(sql, [
                    PS_ID, SENSOR_ID, VALUE1, VALUE2 || 0, VALUE3 || 0
                ]);

                console.log('✅ Saved to database! ID:', result.insertId);

                res.status(201).json({
                    success: true,
                    message: 'Data saved to database',
                    id: result.insertId
                });

            } catch (error) {
                console.error('❌ Error:', error.message);
                res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        });

        // GET - View latest data from database
        this.app.get('/api/sensor/latest', async (req, res) => {
            try {
                const limit = parseInt(req.query.limit) || 10;
                const rows = await this.db.query(
                    'SELECT * FROM sensor_readings ORDER BY created_at DESC LIMIT ?',
                    [limit]
                );
                
                res.json({
                    success: true,
                    count: rows.length,
                    data: rows
                });
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        // GET - Count total records in database
        this.app.get('/api/sensor/count', async (req, res) => {
            try {
                const rows = await this.db.query(
                    'SELECT COUNT(*) as total FROM sensor_readings'
                );
                
                res.json({
                    success: true,
                    totalReadings: rows[0].total
                });
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        // 404 handler
        this.app.use((req, res) => {
            res.status(404).json({ 
                error: 'Route not found',
                path: req.originalUrl,
                availableRoutes: [
                    'GET  /api/health',
                    'POST /api/sensor',
                    'GET  /api/sensor/latest?limit=10',
                    'GET  /api/sensor/count'
                ]
            });
        });
    }

    async start() {
        try {
            await this.db.connect();
            
            this.app.listen(this.port, '0.0.0.0', () => {
                console.log('\n' + '='.repeat(50));
                console.log('🚀 Water Level Monitoring Server');
                console.log('='.repeat(50));
                console.log(`📡 Server:  http://localhost:${this.port}`);
                console.log(`📡 ESP32:   http://192.168.0.10:${this.port}/api/sensor`);
                console.log('='.repeat(50));
                console.log('📋 Endpoints:');
                console.log(`   Health:  http://localhost:${this.port}/api/health`);
                console.log(`   POST:    http://localhost:${this.port}/api/sensor`);
                console.log(`   View:    http://localhost:${this.port}/api/sensor/latest`);
                console.log(`   Count:   http://localhost:${this.port}/api/sensor/count`);
                console.log('='.repeat(50));
                console.log('💡 Waiting for ESP32 data...\n');
            });
        } catch (error) {
            console.error('❌ Failed to start server:', error.message);
            process.exit(1);
        }
    }
}

const server = new Server();
server.start();