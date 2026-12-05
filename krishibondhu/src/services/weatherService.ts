export interface WeatherLocation {
  id: string;
  label: string;
  latitude: number;
  longitude: number;
}

export interface CurrentWeather {
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  isDay: boolean;
  precipitation: number;
  weatherCode: number;
  windSpeed: number;
}

export interface DailyWeather {
  date: string;
  weatherCode: number;
  maxTemperature: number;
  minTemperature: number;
  precipitationProbability: number;
}

export interface WeatherReport {
  location: WeatherLocation;
  current: CurrentWeather;
  forecast: DailyWeather[];
  generatedAt: string;
  source: 'local';
}

const HUBS: WeatherLocation[] = [
  { id: 'dhaka', label: 'Dhaka', latitude: 23.8103, longitude: 90.4125 },
  { id: 'rajshahi', label: 'Rajshahi', latitude: 24.3745, longitude: 88.6042 },
  { id: 'rangpur', label: 'Rangpur', latitude: 25.7439, longitude: 89.2752 },
  { id: 'mymensingh', label: 'Mymensingh', latitude: 24.7471, longitude: 90.4203 },
  { id: 'sylhet', label: 'Sylhet', latitude: 24.8949, longitude: 91.8687 },
  { id: 'khulna', label: 'Khulna', latitude: 22.8456, longitude: 89.5403 },
  { id: 'barishal', label: 'Barishal', latitude: 22.701, longitude: 90.3535 },
  { id: 'chattogram', label: 'Chattogram', latitude: 22.3569, longitude: 91.7832 },
];

export const DEFAULT_WEATHER_LOCATION = HUBS[0];
export const BANGLADESH_WEATHER_HUBS = HUBS;

const WEATHER_CODES = {
  monsoon: [2, 3, 51, 61, 80],
  hot: [0, 1, 2, 3, 61],
  cool: [0, 1, 2, 3, 45],
} as const;

function locationSeed(location: WeatherLocation): number {
  return Array.from(location.id).reduce((total, character) => total + character.charCodeAt(0), 0);
}

function dayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  return Math.floor((date.getTime() - start.getTime()) / 86_400_000);
}

function makeLocalWeatherReport(location: WeatherLocation): WeatherReport {
  const now = new Date();
  const month = now.getMonth();
  const rainySeason = month >= 5 && month <= 9;
  const hotSeason = month >= 2 && month <= 5;
  const baseTemperature = hotSeason ? 31 : rainySeason ? 29 : 25;
  const codes = rainySeason ? WEATHER_CODES.monsoon : hotSeason ? WEATHER_CODES.hot : WEATHER_CODES.cool;
  const seed = locationSeed(location);
  const locationAdjustment = Math.round((23.8 - location.latitude) * 0.5) + (seed % 3) - 1;
  const hourBucket = Math.floor(now.getHours() / 3);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  const forecast = Array.from({ length: 5 }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + index, 12);
    const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const codeIndex = (seed + dayOfYear(date) + index * 3) % codes.length;
    const weatherCode = codes[codeIndex];
    const hasRain = weatherCode >= 51 && weatherCode <= 82;
    const temperatureVariation = (seed + index * 2) % 3;
    return {
      date: dateKey,
      weatherCode,
      maxTemperature: baseTemperature + locationAdjustment + (hasRain ? 1 : 3) + temperatureVariation,
      minTemperature: baseTemperature + locationAdjustment - 5 + temperatureVariation,
      precipitationProbability: hasRain ? 45 + ((seed + index * 13) % 45) : 5 + ((seed + index * 7) % 25),
    };
  });
  const weatherCode = codes[(seed + dayOfYear(now) + hourBucket) % codes.length];
  const hasRain = weatherCode >= 51 && weatherCode <= 82;
  const humidity = hasRain ? 76 + (seed % 15) : 48 + (seed % 24);
  const isDay = now.getHours() >= 6 && now.getHours() < 18;
  const temperature = baseTemperature + locationAdjustment + (isDay ? 1 : -2);
  const windSpeed = 5 + ((seed + hourBucket * 2) % 16);

  return {
    location,
    current: {
      temperature,
      apparentTemperature: temperature + (humidity >= 75 ? 2 : 1),
      humidity,
      isDay,
      precipitation: hasRain ? 0.2 + (seed % 4) / 10 : 0,
      weatherCode,
      windSpeed,
    },
    forecast,
    generatedAt: now.toISOString(),
    source: 'local',
  };
}

export async function getWeatherReport(
  location: WeatherLocation,
  options: { signal?: AbortSignal } = {}
): Promise<WeatherReport> {
  if (options.signal?.aborted) {
    throw new DOMException('The operation was aborted.', 'AbortError');
  }
  return makeLocalWeatherReport(location);
}
