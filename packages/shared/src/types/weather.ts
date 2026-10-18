export interface IWeatherCurrent {
  locationName: string;
  district: string;
  state: string;
  temperatureC: number;
  condition: string;
  conditionCode: string;
  humidityPercentage: number;
  windSpeedKmh: number;
  rainProbabilityPercentage: number;
  rainfallMm: number;
  soilTemperatureC?: number;
  soilMoistureStatus?: 'Adequate' | 'Deficit' | 'Excess';
  agroAdvisory: {
    spraySafety: 'Favorable' | 'Risky (High Winds)' | 'Avoid (Rain Forecast)';
    irrigationRecommendation: string;
    fieldWorkStatus: 'Favorable' | 'Postpone';
    summary: string;
  };
  forecastTimestamp: string;
}

export interface IWeatherDayForecast {
  date: string;
  dayOfWeek: string;
  maxTempC: number;
  minTempC: number;
  condition: string;
  rainfallProb: number;
  rainfallMm: number;
  advisoryNote: string;
}

export interface ICropReminder {
  _id: string;
  cropName: string;
  stage: string;
  title: string;
  description: string;
  dueDate: string;
  priority: 'low' | 'medium' | 'high';
  isCompleted: boolean;
  category: 'irrigation' | 'fertilizer' | 'pest_watch' | 'harvest' | 'weeding';
}
