const express = require('express');

class SensorRoutes {
    constructor() {
        this.router = express.Router();
        this.initializeRoutes();
    }

    initializeRoutes() {
        // POST - ESP32 sends sensor data
        this.router.post('/sensor', this.createReading.bind(this));
        
        // GET - Optional: View latest data
        this.router.get('/sensor/latest', this.getLatestReadings.bind(this));
    }

    async createReading(req, res) {
        try {
            const { PS_ID, SENSOR_ID, VALUE1, VALUE2, VALUE3 } = req.body;
            
            const sql = `INSERT INTO sensor_readings (ps_id, sensor_id, value1, value2, value3) 
                         VALUES (?, ?, ?, ?, ?)`;
            const result = await req.db.query(sql, [
                PS_ID, SENSOR_ID, VALUE1, VALUE2 || 0, VALUE3 || 0
            ]);
            
            console.log(`✅ Saved: PS=${PS_ID}, Sensor=${SENSOR_ID}, Value=${VALUE1}`);
            
            res.status(201).json({ 
                success: true, 
                id: result.insertId 
            });
            
        } catch (error) {
            console.error('❌ Error:', error.message);
            res.status(500).json({ 
                success: false, 
                error: error.message 
            });
        }
    }

    async getLatestReadings(req, res) {
        try {
            const limit = parseInt(req.query.limit) || 10;
            const rows = await req.db.query(
                'SELECT * FROM sensor_readings ORDER BY created_at DESC LIMIT ?',
                [limit]
            );
            
            res.json({ 
                success: true, 
                count: rows.length,
                data: rows 
            });
            
        } catch (error) {
            res.status(500).json({ 
                success: false, 
                error: error.message 
            });
        }
    }

    getRouter() {
        return this.router;
    }
}

module.exports = new SensorRoutes();