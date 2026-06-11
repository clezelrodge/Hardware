import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface SensorReading {
  id: number;
  ps_id: string;
  sensor_id: string;
  value1: number;
  value2: number;
  value3: number;
  created_at: string;
}

export const sensorAPI = {
  getLatest: async (limit: number = 10): Promise<SensorReading[]> => {
    const response = await api.get('/sensor/latest', {
      params: { limit }
    });
    return response.data.data;
  },

  getCount: async (): Promise<number> => {
    const response = await api.get('/sensor/count');
    return response.data.totalReadings;
  },

  checkHealth: async () => {
    const response = await api.get('/health');
    return response.data;
  },
};