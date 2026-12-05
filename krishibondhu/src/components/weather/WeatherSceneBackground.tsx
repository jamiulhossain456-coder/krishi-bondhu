type WeatherScene = 'clear-day' | 'clear-night' | 'cloudy' | 'fog' | 'rain' | 'storm';

function getScene(code: number, isDay: boolean): WeatherScene {
  if (code === 0 || code === 1) return isDay ? 'clear-day' : 'clear-night';
  if (code === 2 || code === 3) return 'cloudy';
  if (code === 45 || code === 48) return 'fog';
  if (code >= 95 && code <= 99) return 'storm';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  return isDay ? 'clear-day' : 'clear-night';
}

const RAIN_STREAKS = Array.from({ length: 14 }, (_, index) => index);

export default function WeatherSceneBackground({ code, isDay }: { code: number; isDay: boolean }) {
  const scene = getScene(code, isDay);
  const theme = {
    'clear-day': 'from-emerald-100 via-amber-50 to-lime-100',
    'clear-night': 'from-emerald-950 via-slate-900 to-indigo-950',
    cloudy: 'from-[#d9eee7] via-[#c6ddd7] to-[#e6eddf]',
    fog: 'from-slate-200 via-teal-100 to-slate-300',
    rain: 'from-teal-800 via-slate-700 to-emerald-950',
    storm: 'from-slate-950 via-emerald-950 to-slate-800',
  }[scene];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[inherit] bg-gradient-to-br ${theme} transition-all duration-700`}
    >
      {scene === 'clear-day' && (
        <>
          <div className="weather-scene-sunbeams" />
          <div className="weather-scene-sun-glow" />
          <div className="weather-scene-particles"><i /><i /><i /><i /><i /><i /></div>
        </>
      )}
      {scene === 'clear-night' && (
        <>
          <div className="weather-scene-moon-glow" />
          <svg className="weather-scene-stars" viewBox="0 0 600 260" preserveAspectRatio="none">
            <circle cx="8%" cy="24%" r="1.5" />
            <circle cx="19%" cy="62%" r="1" />
            <circle cx="32%" cy="18%" r="1.5" />
            <circle cx="46%" cy="48%" r="1" />
            <circle cx="57%" cy="15%" r="1.5" />
            <circle cx="71%" cy="38%" r="1" />
            <circle cx="84%" cy="17%" r="1.5" />
            <circle cx="93%" cy="58%" r="1" />
            <circle cx="28%" cy="83%" r="1" />
            <circle cx="66%" cy="76%" r="1.5" />
            <circle cx="88%" cy="86%" r="1" />
          </svg>
          <div className="weather-scene-moon" />
        </>
      )}
      {scene === 'cloudy' && (
        <div className="weather-scene-clouds">
          <i className="cloud-layer cloud-layer-one" />
          <i className="cloud-layer cloud-layer-two" />
          <i className="cloud-layer cloud-layer-three" />
        </div>
      )}
      {scene === 'fog' && (
        <div className="weather-scene-mist">
          <i className="mist-band mist-band-one" />
          <i className="mist-band mist-band-two" />
          <i className="mist-band mist-band-three" />
          <i className="mist-band mist-band-four" />
        </div>
      )}
      {(scene === 'rain' || scene === 'storm') && (
        <div className="weather-scene-rain">
          {RAIN_STREAKS.map((streak) => <i key={streak} />)}
        </div>
      )}
      {scene === 'storm' && <div className="weather-scene-lightning" />}
      {(scene === 'clear-night' || scene === 'storm') && <div className="weather-scene-edge-glow" />}
    </div>
  );
}