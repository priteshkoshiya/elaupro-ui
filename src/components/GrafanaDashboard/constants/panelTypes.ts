import {
  BarChart3,
  LineChart,
  PieChart,
  GaugeCircle,
  BarChart,
  Table
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { getDashboardConfigsAPI } from '../../../api/dashboards-api';

export const useAllConfigs = () => {
  const [aggregationFunctions, setAggregationFunctions] = useState([]);
  const [panelTypes, setPanelTypes] = useState([]);
  const [fromTimeOptions, setfromTimeOptions] = useState([]);
  const [toTimeOptions, setToTimeOptions] = useState([]);
  const [aggregationTime, setAggregationTime] = useState([]);

  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAllConfigs = async () => {
      try {
        const response = await getDashboardConfigsAPI();

        const data = response.data;

        const processedPanelTypes = data.panelTypes.map(panel => {
          const iconMapping = {
            'gaugeCircle': GaugeCircle,
            'barChart': BarChart,
            'lineChart': LineChart,
            'barChart3': BarChart3,
            'pieChart': PieChart, 
            'table': Table,

          };
          return {
            ...panel,
            icon: iconMapping[panel.icon] || BarChart
          };
        });

        setPanelTypes(processedPanelTypes);
        setfromTimeOptions(data.timeRangeFrom);
        setToTimeOptions(data.timeRangeTo);
        setAggregationFunctions(data.aggregationFunctions);
        setAggregationTime(data.aggregationTime);

      } catch (err) {
        setError(err.message);
        console.error('Error fetching dashboard configs:', err);
      }
    };

    fetchAllConfigs();
  }, []);

  return { aggregationFunctions, aggregationTime, panelTypes, fromTimeOptions, toTimeOptions, error };
};
