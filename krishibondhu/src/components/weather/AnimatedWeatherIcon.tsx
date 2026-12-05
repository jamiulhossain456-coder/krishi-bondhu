type WeatherKind = 'sunny' | 'cloudy' | 'fog' | 'rain' | 'storm';

function getWeatherKind(code: number): WeatherKind {
  if (code === 0) return 'sunny';
  if (code >= 45 && code <= 48) return 'fog';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if (code >= 95 && code <= 99) return 'storm';
  return 'cloudy';
}

function weatherLabel(code: number, isDay: boolean): string {
  if (code === 0) return isDay ? 'Clear sky' : 'Clear night';
  if (code <= 3) return code === 1 ? 'Mainly clear' : code === 2 ? 'Partly cloudy' : 'Overcast';
  if (code <= 48) return 'Fog';
  if (code <= 57) return 'Drizzle';
  if (code <= 67 || code <= 82) return 'Rain showers';
  return 'Thunderstorm';
}

export default function AnimatedWeatherIcon({
  code,
  isDay = true,
  size = 72,
  className = '',
}: {
  code: number;
  isDay?: boolean;
  size?: number;
  className?: string;
}) {
  const kind = getWeatherKind(code);
  const darkCloud = kind === 'storm';
  return (
    <svg
      role="img"
      aria-label={weatherLabel(code, isDay)}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      className={`weather-icon shrink-0 ${className}`}
    >
      {(kind === 'sunny' || kind === 'cloudy') && (
        <g className="weather-sun">
          {isDay ? (
            <>
              <g className="weather-sun-rays" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round">
                <path d="M50 8v8M50 84v8M8 50h8M84 50h8M20.3 20.3l5.7 5.7M74 74l5.7 5.7M79.7 20.3 74 26M26 74l-5.7 5.7" />
              </g>
              <circle className="weather-sun-core" cx="50" cy="50" r="20" fill="#fbbf24" />
            </>
          ) : (
            <path d="M67 17a31 31 0 1 0 16 53A34 34 0 0 1 67 17Z" fill="#fcd34d" />
          )}
        </g>
      )}
      {kind === 'fog' ? (
        <>
          <path d="M23 51a17 17 0 0 1 32-8 15 15 0 0 1 23 13H25a12 12 0 0 1-2-5Z" fill="#cbd5e1" />
          <g className="weather-fog-lines" stroke="#64748b" strokeWidth="4" strokeLinecap="round">
            <path d="M17 69h28M51 69h30M24 81h24M57 81h19" />
          </g>
        </>
      ) : kind === 'rain' || kind === 'storm' ? (
        <>
          <path d="M23 54a18 18 0 0 1 33-10 16 16 0 0 1 24 14H25a13 13 0 0 1-2-4Z" fill={darkCloud ? '#475569' : '#94a3b8'} />
          <g stroke={darkCloud ? '#cbd5e1' : '#0284c7'} strokeWidth="4" strokeLinecap="round">
            <path className="weather-rain-drop drop-one" d="m36 68-4 9" />
            <path className="weather-rain-drop drop-two" d="m51 68-4 9" />
            <path className="weather-rain-drop drop-three" d="m66 68-4 9" />
          </g>
          {kind === 'storm' && <path className="weather-lightning" d="m55 68-10 16h9l-3 11 15-19h-10l5-8Z" fill="#facc15" />}
        </>
      ) : (
        <>
          <path className="weather-cloud cloud-back" d="M35 42a15 15 0 0 1 29-5 13 13 0 0 1 19 12H39a11 11 0 0 1-4-7Z" fill={darkCloud ? '#64748b' : '#cbd5e1'} />
          <path className="weather-cloud cloud-front" d="M16 62a18 18 0 0 1 34-9 16 16 0 0 1 25 13H19a13 13 0 0 1-3-4Z" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />
        </>
      )}
    </svg>
  );
}
