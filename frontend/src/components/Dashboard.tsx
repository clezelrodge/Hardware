import { useEffect, useState, useCallback, useRef } from 'react';
import Highcharts from 'highcharts';
import { HighchartsReact } from 'highcharts-react-official';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { SensorReading } from '../services/api';

export default function Dashboard() {
  const [readings, setReadings] = useState<SensorReading[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const allReadingsRef = useRef<SensorReading[]>([]);
  const MAX_DATA_POINTS = 60; 

  const annotations: Highcharts.AnnotationsOptions[] = [
    {
      labelOptions: {
        shape: 'connector',
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        borderColor: '#06b6d4',
        borderWidth: 1,
        padding: 8,
        style: {
          fontSize: '11px',
          color: '#374151'
        }
      },
      labels: [
                {
          point: {
            xAxis: 0,
            yAxis: 0,
            // eslint-disable-next-line react-hooks/purity
            x: Date.now() - 45000, 
            y: 65
          },
          text: 'Tank Refilled',
          x: -80,
          y: -40
        },
        {
          point: {
            xAxis: 0,
            yAxis: 0,
            // eslint-disable-next-line react-hooks/purity
            x: Date.now() - 15000, 
            y: 55
          },
          text: 'Alert Threshold',
          x: -70,
          y: 50
        }
      ]
    }
  ];

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // --- MOCK DATA ---
      const now = Date.now();
      const newReading: SensorReading = {
        id: Date.now(),
        ps_id: "PS-001",
        sensor_id: "ESP32-MAIN",
        value1: 50 + Math.sin(now / 1000) * 20 + Math.cos(now / 500) * 10 + (Math.random() * 5 - 2.5),
        value2: 25 + Math.sin(now / 800) * 8,
        value3: 15 + Math.cos(now / 600) * 5,
        created_at: new Date(now).toISOString(),
      };
      
      allReadingsRef.current = [...allReadingsRef.current, newReading];
      if (allReadingsRef.current.length > MAX_DATA_POINTS) {
        allReadingsRef.current.shift();
      }
      
      setReadings(allReadingsRef.current);
      setTotalCount(prev => prev + 1);
      // -----------------

    } catch {
      setError('Failed to fetch data. Is the backend running on port 8080?');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
    const interval = setInterval(fetchData, 1000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const latestReading = readings[readings.length - 1];

  // Prepare chart data
  const chartData = readings.map((reading) => [
    new Date(reading.created_at).getTime(),
    Number(reading.value1)
  ]);

  // Highcharts configuration
  const chartOptions: Highcharts.Options = {
    chart: {
      type: 'area',
      zooming: {
        type: 'x'
      },
      panning: {
        enabled: true,
        type: 'x'
      },
      panKey: 'shift',
      scrollablePlotArea: {
        minWidth: 800,
        scrollPositionX: 1
      },
      backgroundColor: 'transparent'
    },
    
    title: {
      text: 'Real-Time Water Level Monitor',
      align: 'left',
      style: {
        fontSize: '18px',
        fontWeight: 'bold',
        color: '#1f2937'
      }
    },
    
    subtitle: {
      text: 'Live sensor data with event annotations',
      align: 'left',
      style: {
        fontSize: '12px',
        color: '#6b7280'
      }
    },

    credits: {
      enabled: false
    },

    annotations: annotations,

    xAxis: {
      type: 'datetime',
      labels: {
        format: '{value:%H:%M:%S}',
        style: {
          fontSize: '11px',
          color: '#9ca3af'
        }
      },
      gridLineColor: '#e5e7eb',
      gridLineWidth: 1
    },

    yAxis: {
      title: {
        text: 'Water Level (cm)',
        style: {
          color: '#6b7280',
          fontSize: '11px'
        }
      },
      labels: {
        format: '{value} cm',
        style: {
          fontSize: '11px',
          color: '#9ca3af'
        }
      },
      gridLineColor: '#e5e7eb',
      gridLineWidth: 1,
      startOnTick: true,
      endOnTick: false
    },

    tooltip: {
      pointFormat: '<span style="color:#06b6d4">{point.y:.2f} cm</span>',
      shared: true,
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#e5e7eb',
      borderRadius: 8,
      shadow: true
    },

    legend: {
      enabled: false
    },

    plotOptions: {
      area: {
        marker: {
          enabled: false,
          symbol: 'circle',
          radius: 2,
          states: {
            hover: {
              enabled: true
            }
          }
        },
        lineWidth: 2,
        states: {
          hover: {
            lineWidth: 3
          }
        },
        threshold: null
      }
    },

    series: [{
      type: 'area',
      name: 'Water Level',
      data: chartData,
      color: '#06b6d4',
      fillColor: {
        linearGradient: {
          x1: 0,
          y1: 0,
          x2: 0,
          y2: 1
        },
        stops: [
          [0, 'rgba(6, 182, 212, 0.4)'],
          [1, 'rgba(6, 182, 212, 0.05)']
        ]
      }
    }] as Highcharts.SeriesOptionsType[]
  };

  const values = readings.map(r => Number(r.value1));

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <span className="relative flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500"></span>
              </span>
              Water Level Monitor
            </h1>
            <p className="text-gray-500 mt-1">
              Professional stock-style chart with annotations
            </p>
          </div>
          <Button onClick={fetchData} disabled={loading} variant="outline">
            {loading ? 'Syncing...' : 'Refresh'}
          </Button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            ⚠️ {error}
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-gray-500">Total Readings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalCount.toLocaleString()}</div>
            </CardContent>
          </Card>

          <Card className="border-cyan-200 bg-cyan-50/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-cyan-700">Current Level</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-cyan-600 font-mono">
                {latestReading ? Number(latestReading.value1).toFixed(1) : '0.0'} 
                <span className="text-sm font-normal text-cyan-600/70 ml-1">cm</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-gray-500">Min</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-700 font-mono">
                {values.length > 0 ? Math.min(...values).toFixed(1) : '0.0'}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-gray-500">Max</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-700 font-mono">
                {values.length > 0 ? Math.max(...values).toFixed(1) : '0.0'}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Highcharts Stock-Style Chart */}
        <Card className="mb-6 border-gray-200 shadow-lg">

          <CardContent>
            <div className="h-[400px] w-full">
              {/* 3. Ensure we pass the options correctly */}
              <HighchartsReact
                highcharts={Highcharts}
                options={chartOptions}
              />
            </div>
            <div className="mt-4 flex justify-between items-center text-xs text-gray-500 font-mono">
              <span>UPDATE RATE: 1Hz</span>
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 bg-cyan-500 rounded-sm"></span>
                WATER LEVEL
              </span>
              <span>ZOOM: Shift + Drag | PAN: Shift + Click</span>
            </div>
          </CardContent>
        </Card>

        {/* Data Table */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Readings</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Water Level</TableHead>
                  <TableHead>Sensor 2</TableHead>
                  <TableHead>Sensor 3</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {readings.slice(-10).reverse().map((reading) => (
                  <TableRow key={reading.id}>
                    <TableCell className="font-mono text-sm">
                      {new Date(reading.created_at).toLocaleTimeString()}
                    </TableCell>
                    <TableCell className="font-bold text-cyan-600 font-mono">
                      {Number(reading.value1).toFixed(2)} cm
                    </TableCell>
                    <TableCell className="text-gray-600 font-mono">
                      {Number(reading.value2).toFixed(1)}
                    </TableCell>
                    <TableCell className="text-gray-600 font-mono">
                      {Number(reading.value3).toFixed(1)}
                    </TableCell>
                  </TableRow>
                ))}
                {readings.length === 0 && !loading && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-gray-500 py-8">
                      Waiting for sensor data...
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}