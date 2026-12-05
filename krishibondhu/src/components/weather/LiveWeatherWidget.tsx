import { useEffect, useMemo, useState } from 'react';
import { MapPin, RefreshCw, Wind, Droplets, Thermometer, CloudRain } from 'lucide-react';
import type { Language } from '../../types';
import {
  BANGLADESH_WEATHER_HUBS,
  DEFAULT_WEATHER_LOCATION,
  getWeatherReport,
  type WeatherLocation,
  type WeatherReport,
} from '../../services/weatherService';
import AnimatedWeatherIcon from './AnimatedWeatherIcon';
import WeatherSceneBackground from './WeatherSceneBackground';

const SELECTED_HUB_KEY = 'krishibondhu.weather.selected-hub.v1';

function getSavedHub(): WeatherLocation {
  try {
    const selectedId = window.localStorage.getItem(SELECTED_HUB_KEY);
    return BANGLADESH_WEATHER_HUBS.find((hub) => hub.id === selectedId) ?? DEFAULT_WEATHER_LOCATION;
  } catch {
    return DEFAULT_WEATHER_LOCATION;
  }
}

function weatherDescription(code: number, lang: Language): string {
  if (code === 0) return lang === 'bn' ? 'আকাশ পরিষ্কার' : 'Clear sky';
  if (code === 1) return lang === 'bn' ? 'প্রায় পরিষ্কার' : 'Mainly clear';
  if (code === 2) return lang === 'bn' ? 'আংশিক মেঘলা' : 'Partly cloudy';
  if (code === 3) return lang === 'bn' ? 'মেঘলা' : 'Overcast';
  if (code <= 48) return lang === 'bn' ? 'কুয়াশা' : 'Fog';
  if (code <= 57) return lang === 'bn' ? 'গুঁড়ি গুঁড়ি বৃষ্টি' : 'Drizzle';
  if (code <= 67 || code <= 82) return lang === 'bn' ? 'বৃষ্টি' : 'Rain showers';
  return lang === 'bn' ? 'বজ্রঝড়' : 'Thunderstorm';
}

function getAdvisory(report: WeatherReport, lang: Language): string {
  const { current, forecast } = report;
  const rainProbability = Math.max(...forecast.map((day) => day.precipitationProbability));
  if (current.weatherCode >= 95 || rainProbability >= 70) {
    return lang === 'bn'
      ? 'ভারী বৃষ্টি বা বজ্রঝড়ের সম্ভাবনা—নালা পরিষ্কার রাখুন, স্প্রে স্থগিত রাখুন এবং ফসলের জমি পর্যবেক্ষণ করুন।'
      : 'Heavy rain or storms are possible. Clear field drains, postpone spraying, and monitor crops.';
  }
  if (current.windSpeed >= 25) {
    return lang === 'bn'
      ? 'বাতাস জোরে বইতে পারে—স্প্রে করা এড়িয়ে চলুন এবং হালকা কাঠামো সুরক্ষিত রাখুন।'
      : 'Winds may be strong. Avoid spraying and secure lightweight farm structures.';
  }
  if (rainProbability < 20 && current.temperature >= 32) {
    return lang === 'bn'
      ? 'গরম ও শুষ্ক আবহাওয়া—মাটির আর্দ্রতা দেখুন এবং প্রয়োজন হলে সকালে সেচ দিন।'
      : 'Hot, dry conditions: check soil moisture and irrigate in the morning if needed.';
  }
  if (current.precipitation > 0 || rainProbability >= 40) {
    return lang === 'bn'
      ? 'বৃষ্টির সম্ভাবনা আছে—ভারী বৃষ্টির আগে সার বা স্প্রে প্রয়োগ এড়িয়ে চলুন।'
      : 'Rain is possible. Avoid fertilizer or spray application just before heavy showers.';
  }
  return lang === 'bn'
    ? 'আবহাওয়া তুলনামূলক অনুকূল—স্প্রে করার আগে বাতাস ও পাতার আর্দ্রতা যাচাই করুন।'
    : 'Conditions look fairly favorable. Check wind and leaf moisture before spraying.';
}

function formatDay(date: string, lang: Language): string {
  return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en', { weekday: 'short' }).format(new Date(`${date}T12:00:00`));
}

function SourceLabel({ lang }: { lang: Language }) {
  const label = lang === 'bn' ? 'স্থানীয় আবহাওয়া অনুমান' : 'LOCAL WEATHER ESTIMATE';
  return <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-extrabold tracking-wide text-emerald-700"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />{label}</span>;
}

export default function LiveWeatherWidget({ lang, variant = 'full' }: { lang: Language; variant?: 'full' | 'compact' }) {
  const [selectedId, setSelectedId] = useState(() => getSavedHub().id);
  const [nearMe, setNearMe] = useState<WeatherLocation | null>(null);
  const [report, setReport] = useState<WeatherReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [requestNumber, setRequestNumber] = useState(0);
  const [locationMessage, setLocationMessage] = useState('');
  const hub = useMemo(
    () => BANGLADESH_WEATHER_HUBS.find((item) => item.id === selectedId) ?? getSavedHub(),
    [selectedId]
  );
  const location = selectedId === 'near-me' && nearMe ? nearMe : hub;
  const sceneCode = report?.current.weatherCode ?? 2;
  const sceneIsDay = report?.current.isDay ?? true;
  const darkScene = ((sceneCode === 0 || sceneCode === 1) && !sceneIsDay)
    || ((sceneCode >= 51 && sceneCode <= 67) || (sceneCode >= 80 && sceneCode <= 82))
    || (sceneCode >= 95 && sceneCode <= 99);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setReport(null);
    getWeatherReport(location, { signal: controller.signal })
      .then((result) => {
        if (!controller.signal.aborted) {
          setReport(result);
          setLocationMessage('');
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setLocationMessage(error instanceof Error ? error.message : 'Weather data could not be loaded.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, [location, requestNumber]);

  const selectHub = (id: string) => {
    setLocationMessage('');
    if (id === 'near-me') {
      if (!navigator.geolocation) {
        setLocationMessage(lang === 'bn' ? 'এই ব্রাউজারে GPS সুবিধা নেই।' : 'Geolocation is not available in this browser.');
        return;
      }
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          setNearMe({
            id: `near-me-${coords.latitude.toFixed(3)}-${coords.longitude.toFixed(3)}`,
            label: lang === 'bn' ? 'আপনার কাছাকাছি' : 'Near Me',
            latitude: coords.latitude,
            longitude: coords.longitude,
          });
          setSelectedId('near-me');
        },
        () => setLocationMessage(lang === 'bn' ? 'অবস্থান পাওয়া যায়নি। অনুমতি দিন বা একটি কৃষি হাব বাছুন।' : 'Location unavailable. Allow location access or select an agricultural hub.'),
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 15 * 60 * 1000 }
      );
      return;
    }
    const nextHub = BANGLADESH_WEATHER_HUBS.find((item) => item.id === id);
    if (!nextHub) return;
    setSelectedId(nextHub.id);
    setNearMe(null);
    try {
      window.localStorage.setItem(SELECTED_HUB_KEY, nextHub.id);
    } catch {
      setLocationMessage(lang === 'bn' ? 'হাব নির্বাচন এই ব্রাউজারে সংরক্ষণ করা যায়নি।' : 'The selected hub could not be saved in this browser.');
    }
  };

  const refresh = () => {
    setRequestNumber((value) => value + 1);
  };

  const select = (
    <select
      aria-label={lang === 'bn' ? 'আবহাওয়ার অবস্থান বাছুন' : 'Select weather location'}
      value={selectedId}
      onChange={(event) => selectHub(event.target.value)}
      className="min-w-0 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-bold text-slate-700 outline-none transition focus:border-emerald-400"
    >
      <option value="near-me">{lang === 'bn' ? 'আপনার কাছাকাছি' : 'Near Me (GPS)'}</option>
      {BANGLADESH_WEATHER_HUBS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
    </select>
  );

  if (variant === 'compact') {
    return (
      <div className="flex min-w-0 items-center gap-2 rounded-2xl border border-emerald-100 bg-white px-3 py-2 shadow-sm">
        <AnimatedWeatherIcon code={report?.current.weatherCode ?? 2} isDay={report?.current.isDay ?? true} size={34} />
        <div className="min-w-0">
          <div className="flex items-center gap-1.5"><span className="text-lg font-extrabold tabular-nums text-slate-900">{report ? `${Math.round(report.current.temperature)}°` : '—'}</span><span className="truncate text-xs font-semibold text-slate-500">{location.label}</span></div>
          <p className="truncate text-[10px] font-medium text-slate-400">{report ? weatherDescription(report.current.weatherCode, lang) : (lang === 'bn' ? 'লোড হচ্ছে…' : 'Loading…')}</p>
        </div>
        {select}
        <button type="button" onClick={refresh} disabled={loading} aria-label={lang === 'bn' ? 'আবহাওয়া রিফ্রেশ করুন' : 'Refresh weather'} className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-50"><RefreshCw size={15} className={loading ? 'animate-spin' : ''} /></button>
      </div>
    );
  }

  return (
    <section className={`relative isolate min-w-0 overflow-hidden rounded-3xl border p-4 shadow-soft transition-colors duration-700 sm:p-5 ${darkScene ? 'border-slate-700/40' : 'border-emerald-100'}`} aria-label={lang === 'bn' ? 'কৃষি আবহাওয়ার স্থানীয় অনুমান' : 'Local agricultural weather estimate'}>
      <WeatherSceneBackground code={sceneCode} isDay={sceneIsDay} />
      <div className="relative z-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className={`inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide ${darkScene ? 'text-white' : 'text-emerald-900'}`}><MapPin size={14} />{lang === 'bn' ? 'কৃষি আবহাওয়া' : 'Agri-weather'}</span>
          {report && <SourceLabel lang={lang} />}
          {loading && <span className={`text-[10px] font-semibold ${darkScene ? 'text-white/75' : 'text-slate-500'}`}>{lang === 'bn' ? 'আপডেট হচ্ছে…' : 'Updating…'}</span>}
        </div>
        <div className="flex items-center gap-2">
          {select}
          <button type="button" onClick={refresh} disabled={loading} aria-label={lang === 'bn' ? 'আবহাওয়া রিফ্রেশ করুন' : 'Refresh weather'} className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-emerald-100 bg-white text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-50">
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {locationMessage && <p role="status" className="mt-2 rounded-lg bg-white/90 px-2 py-1 text-xs font-semibold text-amber-800">{locationMessage}</p>}

      <div className="mt-3 grid min-h-[164px] gap-3 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] sm:items-center">
        {report ? (
          <>
            <div className="flex min-w-0 items-center gap-3">
              <AnimatedWeatherIcon code={report.current.weatherCode} isDay={report.current.isDay} size={76} />
              <div className="min-w-0 rounded-2xl border border-white/70 bg-white/85 px-3 py-2 shadow-sm">
                <div className="flex items-start gap-1"><span className="text-4xl font-extrabold leading-none tabular-nums tracking-tight text-slate-900">{Math.round(report.current.temperature)}</span><span className="mt-0.5 text-lg font-bold text-slate-500">°C</span></div>
                <p className="mt-1 truncate text-sm font-bold text-emerald-900">{weatherDescription(report.current.weatherCode, lang)}</p>
                <p className="mt-1 text-xs text-slate-500">{location.label} <span className="mx-1">·</span>{lang === 'bn' ? 'অনুভূত' : 'Feels like'} {Math.round(report.current.apparentTemperature)}°C</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <WeatherMetric icon={<Droplets size={14} />} label={lang === 'bn' ? 'আর্দ্রতা' : 'Humidity'} value={`${Math.round(report.current.humidity)}%`} />
              <WeatherMetric icon={<Wind size={14} />} label={lang === 'bn' ? 'বাতাস' : 'Wind'} value={`${Math.round(report.current.windSpeed)} km/h`} />
              <WeatherMetric icon={<CloudRain size={14} />} label={lang === 'bn' ? 'বৃষ্টি' : 'Rain chance'} value={`${report.forecast[0]?.precipitationProbability ?? 0}%`} />
            </div>
          </>
        ) : (
          <div className={`col-span-full flex items-center justify-center gap-3 text-sm font-semibold ${darkScene ? 'text-white/80' : 'text-slate-500'}`}>
            <Thermometer size={19} className={loading ? 'animate-pulse' : ''} />
            {loading ? (lang === 'bn' ? 'আবহাওয়ার অনুমান তৈরি হচ্ছে…' : 'Preparing weather estimate…') : (lang === 'bn' ? 'আবহাওয়ার অনুমান পাওয়া যায়নি। আবার চেষ্টা করুন।' : 'Weather estimate unavailable. Try again.')}
          </div>
        )}
      </div>

      {report && (
        <>
          <div className="mt-3 grid grid-cols-5 gap-1.5 border-t border-white/50 pt-3 sm:gap-2">
            {report.forecast.map((day) => (
              <div key={day.date} className="flex min-w-0 flex-col items-center rounded-2xl bg-white/80 px-1 py-2 text-center">
                <span className="text-[10px] font-bold text-slate-500">{formatDay(day.date, lang)}</span>
                <AnimatedWeatherIcon code={day.weatherCode} size={32} className="my-0.5" />
                <span className="text-[11px] font-extrabold tabular-nums text-slate-800">{Math.round(day.maxTemperature)}° <span className="font-semibold text-slate-400">{Math.round(day.minTemperature)}°</span></span>
                <span className="mt-0.5 text-[9px] font-semibold text-sky-700">{day.precipitationProbability}%</span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-start gap-2 rounded-2xl border border-lime-100 bg-lime-50/80 px-3 py-2.5 text-xs leading-5 text-emerald-900">
            <span className="mt-0.5 shrink-0 text-emerald-700"><Thermometer size={15} /></span>
            <p><span className="font-extrabold">{lang === 'bn' ? 'কৃষি পরামর্শ: ' : 'Farming advisory: '}</span>{getAdvisory(report, lang)}</p>
          </div>
        </>
      )}
      </div>
    </section>
  );
}

function WeatherMetric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-2xl bg-emerald-50/80 px-2 py-2.5 text-center">
      <div className="flex items-center justify-center gap-1 text-emerald-700">{icon}<span className="truncate text-[9px] font-bold text-slate-500 sm:text-[10px]">{label}</span></div>
      <div className="mt-1 truncate text-xs font-extrabold tabular-nums text-slate-800">{value}</div>
    </div>
  );
}
