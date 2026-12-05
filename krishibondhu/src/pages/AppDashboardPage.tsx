import { useMemo, useState } from 'react';
import {
  Activity, ArrowRight, ArrowUpRight, Bell, BookOpen, CalendarDays, Check,
  ChevronDown, ChevronRight, CircleHelp, Clock3, CloudRain, CloudSun, Droplets,
  HandCoins, Home, Leaf, MapPin, Menu, Search, ShieldCheck, Sprout, Sun,
  TrendingUp, UserRound, WalletCards, Wind, X,
} from 'lucide-react';
import { marketPrices } from '../data/mockData';
import './AppDashboardPage.css';

type AppSection = 'overview' | 'crops' | 'markets' | 'finance' | 'learning' | 'profile';
type Task = { id: string; label: string; time: string; done: boolean };
type Crop = { id: string; name: string; variety: string; stage: string; health: string; image: string; status: 'Healthy' | 'Watch' };

const imageBase = `${import.meta.env.BASE_URL}images/`;

const navItems: { id: AppSection; label: string; icon: typeof Home }[] = [
  { id: 'overview', label: 'Overview', icon: Home },
  { id: 'crops', label: 'My crops', icon: Sprout },
  { id: 'markets', label: 'Market prices', icon: TrendingUp },
  { id: 'finance', label: 'Finance', icon: WalletCards },
  { id: 'learning', label: 'Learn & grow', icon: BookOpen },
];

const bottomNavItems = [
  { id: 'overview', label: 'Home', icon: Home },
  { id: 'crops', label: 'Crops', icon: Sprout },
  { id: 'markets', label: 'Market', icon: TrendingUp },
  { id: 'finance', label: 'Finance', icon: WalletCards },
  { id: 'profile', label: 'Profile', icon: UserRound },
] as const;

const cropCards: Crop[] = [
  { id: 'boro', name: 'Boro rice', variety: 'BRRI dhan 29 · 2.0 acres', stage: 'Tillering stage', health: 'Healthy crop', image: `${imageBase}crop-card-boro.jpg`, status: 'Healthy' },
  { id: 'potato', name: 'Potato', variety: 'BARI Alu-7 · 0.8 acres', stage: 'Tuber development', health: 'Monitor leaves', image: `${imageBase}crop-card-potato.jpg`, status: 'Watch' },
  { id: 'vegetables', name: 'Seasonal vegetables', variety: 'Tomato & leafy greens · 0.7 acres', stage: 'Flowering stage', health: 'Healthy crop', image: `${imageBase}crop-card-vegetables.jpg`, status: 'Healthy' },
];

const initialTasks: Task[] = [
  { id: 'soil', label: 'Check soil moisture in the potato plot', time: 'Before 10:00 AM', done: false },
  { id: 'irrigation', label: 'Irrigate the north rice field', time: 'Today', done: false },
  { id: 'market', label: 'Review today’s Bogura market prices', time: 'Anytime', done: true },
];

const forecastToday = [
  { day: 'Now', icon: Sun, temperature: '29°', rain: '0%' },
  { day: '12 PM', icon: CloudSun, temperature: '31°', rain: '10%' },
  { day: '3 PM', icon: CloudRain, temperature: '28°', rain: '35%' },
  { day: '6 PM', icon: CloudSun, temperature: '26°', rain: '15%' },
];

const forecastWeek = [
  { day: 'Sat', icon: Sun, temperature: '29°', rain: '5%' },
  { day: 'Sun', icon: CloudSun, temperature: '30°', rain: '10%' },
  { day: 'Mon', icon: CloudRain, temperature: '27°', rain: '45%' },
  { day: 'Tue', icon: CloudSun, temperature: '28°', rain: '20%' },
  { day: 'Wed', icon: Sun, temperature: '31°', rain: '5%' },
];

const learningItems = [
  { id: 'leaves', title: 'Spot early signs of leaf blight', type: 'Crop care · 4 min', icon: Leaf, detail: 'Check lower leaves after rain. Remove infected leaves and avoid overhead irrigation late in the day.' },
  { id: 'soil', title: 'Build healthier soil with compost', type: 'Soil health · 6 min', icon: Sprout, detail: 'Add mature compost before planting and mix it into the topsoil to improve structure and moisture retention.' },
];

const formatTaka = (amount: number) => `৳${amount.toLocaleString('en-BD')}`;

function getTodayLabel() {
  return new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'short' }).format(new Date());
}

export default function AppDashboardPage() {
  const [activeSection, setActiveSection] = useState<AppSection>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(2);
  const [tasks, setTasks] = useState(initialTasks);
  const [forecastRange, setForecastRange] = useState<'today' | 'week'>('today');
  const [priceMode, setPriceMode] = useState<'local' | 'direct'>('direct');
  const [marketSearch, setMarketSearch] = useState('');
  const [showAllPrices, setShowAllPrices] = useState(false);
  const [selectedCrop, setSelectedCrop] = useState(cropCards[0].id);
  const [showCropAdvice, setShowCropAdvice] = useState(false);
  const [showFinanceDetails, setShowFinanceDetails] = useState(false);
  const [expandedLearning, setExpandedLearning] = useState<string | null>(null);
  const [announcementVisible, setAnnouncementVisible] = useState(true);

  const completeCount = tasks.filter((task) => task.done).length;
  const forecast = forecastRange === 'today' ? forecastToday : forecastWeek;
  const selectedCropDetails = cropCards.find((crop) => crop.id === selectedCrop) ?? cropCards[0];
  const filteredPrices = useMemo(() => marketPrices.filter((item) => {
    const query = marketSearch.trim().toLowerCase();
    return !query || `${item.name} ${item.nameBn} ${item.region}`.toLowerCase().includes(query);
  }), [marketSearch]);
  const visiblePrices = showAllPrices ? filteredPrices : filteredPrices.slice(0, 4);

  const jumpTo = (section: AppSection | 'weather' | 'plan') => {
    const active = section === 'weather' || section === 'plan' ? 'overview' : section;
    setActiveSection(active);
    setMobileNavOpen(false);
    setProfileOpen(false);
    setNotificationsOpen(false);
    window.requestAnimationFrame(() => {
      if (section === 'overview' || section === 'profile') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        document.getElementById(section)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  const toggleTask = (id: string) => {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, done: !task.done } : task));
  };

  const markNotificationsRead = () => {
    setUnreadCount(0);
    setNotificationsOpen(false);
  };

  return (
    <div className="app-dashboard">
      <aside className={`app-sidebar${mobileNavOpen ? ' app-sidebar-open' : ''}`}>
        <a className="app-brand" href="/" aria-label="KrishiBondhu home">
          <span className="app-brand-mark"><Sprout size={22} strokeWidth={2.2} /></span>
          <span><strong>KrishiBondhu</strong><small>FARMER WORKSPACE</small></span>
        </a>

        <div className="app-sidebar-label">WORKSPACE</div>
        <nav className="app-sidebar-nav" aria-label="Application navigation">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" className={`app-nav-item${activeSection === id ? ' is-active' : ''}`} onClick={() => jumpTo(id)} aria-current={activeSection === id ? 'page' : undefined}>
              <Icon size={18} strokeWidth={activeSection === id ? 2.2 : 1.8} />
              <span>{label}</span>
              {id === 'markets' && <span className="app-nav-count">06</span>}
            </button>
          ))}
        </nav>

        <div className="app-sidebar-spacer" />
        <div className="app-sidebar-tip">
          <span className="app-tip-icon"><CircleHelp size={17} /></span>
          <div><strong>Need a hand?</strong><span>Browse practical farm guides</span></div>
          <button type="button" onClick={() => jumpTo('learning')} aria-label="Open farm guides"><ArrowUpRight size={16} /></button>
        </div>
        <div className="app-sidebar-profile">
          <span className="app-avatar">RF</span>
          <span className="app-profile-copy"><strong>Rafiq Hasan</strong><small>Farmer · Bogura</small></span>
          <ShieldCheck size={16} className="app-profile-shield" />
        </div>
      </aside>

      {mobileNavOpen && <button type="button" className="app-sidebar-scrim" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} />}

      <div className="app-workspace">
        <header className="app-topbar">
          <div className="app-topbar-leading">
            <button type="button" className="app-icon-button app-menu-toggle" aria-label="Open navigation" aria-expanded={mobileNavOpen} onClick={() => setMobileNavOpen((open) => !open)}>
              {mobileNavOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
            <div className="app-breadcrumb"><span>Farmer workspace</span><ChevronRight size={14} /><strong>{navItems.find((item) => item.id === activeSection)?.label ?? bottomNavItems.find((item) => item.id === activeSection)?.label ?? 'Overview'}</strong></div>
          </div>
          <div className="app-topbar-actions">
            <span className="app-date-label"><CalendarDays size={15} />{getTodayLabel()}</span>
            <div className="app-popover-anchor">
              <button type="button" className={`app-icon-button app-notification-button${notificationsOpen ? ' is-open' : ''}`} aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`} aria-expanded={notificationsOpen} onClick={() => { setNotificationsOpen((open) => !open); setProfileOpen(false); }}>
                <Bell size={18} />{unreadCount > 0 && <span className="app-notification-dot" />}
              </button>
              {notificationsOpen && <div className="app-popover app-notifications" role="dialog" aria-label="Notifications">
                <div className="app-popover-heading"><div><strong>Updates</strong><small>{unreadCount ? `${unreadCount} new updates` : 'You’re all caught up'}</small></div><button type="button" onClick={() => setNotificationsOpen(false)} aria-label="Close notifications"><X size={16} /></button></div>
                <div className="app-notice"><span className="app-notice-dot" /><span><strong>Rain expected this afternoon</strong><small>Plan irrigation around the forecast · 25 min ago</small></span></div>
                <div className="app-notice"><span className="app-notice-dot is-gold" /><span><strong>Potato prices are trending up</strong><small>Bogura market is up 8% this week · 2 hrs ago</small></span></div>
                <button type="button" className="app-popover-action" onClick={markNotificationsRead}>Mark all as read</button>
              </div>}
            </div>
            <div className="app-popover-anchor app-profile-anchor">
              <button type="button" className="app-top-profile" aria-expanded={profileOpen} onClick={() => { setProfileOpen((open) => !open); setNotificationsOpen(false); }}>
                <span className="app-avatar app-avatar-small">RF</span><span className="app-top-profile-name">Rafiq Hasan</span><ChevronDown size={14} />
              </button>
              {profileOpen && <div className="app-popover app-profile-popover" role="dialog" aria-label="Farmer profile">
                <strong>Rafiq Hasan</strong><span>Demo farmer profile</span><span className="app-profile-location"><MapPin size={13} />Bogura, Bangladesh</span>
                <button type="button" className="app-popover-action" onClick={() => setProfileOpen(false)}>Close profile summary</button>
              </div>}
            </div>
          </div>
        </header>

        <main className="app-content">
          <section className="app-welcome-card" id="overview" hidden={activeSection !== 'overview'}>
            <div className="app-welcome-copy">
              <div className="app-welcome-meta"><span className="app-live-dot" />YOUR FARM, AT A GLANCE<span className="app-meta-divider">·</span><span><MapPin size={13} />Bogura, Bangladesh</span></div>
              <h1>Good morning, Rafiq <Sprout className="app-greeting-sprout" size={20} aria-hidden="true" /></h1>
              <p>Small steps in the field make a stronger harvest. Here’s what matters on your farm today.</p>
              <div className="app-welcome-actions">
                <button type="button" className="app-button-primary" onClick={() => jumpTo('plan')}><CalendarDays size={16} />Today’s plan<ArrowRight size={15} /></button>
                <button type="button" className="app-button-quiet" onClick={() => jumpTo('crops')}>Explore crop guidance<ArrowUpRight size={15} /></button>
              </div>
            </div>
            <div className="app-welcome-summary">
              <span className="app-summary-icon"><CloudSun size={24} /></span>
              <span className="app-summary-label">FIELD CONDITIONS</span>
              <div className="app-summary-reading"><strong>29°</strong><span>Partly cloudy</span></div>
              <div className="app-summary-foot"><span><Droplets size={13} />68% humidity</span><span>Updated 9:15 AM</span></div>
            </div>
            <span className="app-welcome-orbit app-orbit-one" aria-hidden="true" />
            <span className="app-welcome-orbit app-orbit-two" aria-hidden="true" />
          </section>

          <section className="app-stat-grid" aria-label="Farm summary" hidden={activeSection !== 'overview'}>
            <article className="app-stat-card">
              <span className="app-stat-icon is-green"><Sprout size={18} /></span><span className="app-stat-label">Cultivated land</span>
              <strong>3.5 <small>acres</small></strong><span className="app-stat-foot">Across 4 active plots</span>
            </article>
            <article className="app-stat-card">
              <span className="app-stat-icon is-blue"><Activity size={18} /></span><span className="app-stat-label">Crop health</span>
              <strong>Good <small className="app-stat-trend">↗ 4 of 5</small></strong><span className="app-stat-foot">One plot needs attention</span>
            </article>
            <article className="app-stat-card">
              <span className="app-stat-icon is-gold"><CloudRain size={18} /></span><span className="app-stat-label">Rain this week</span>
              <strong>12 <small>mm</small></strong><span className="app-stat-foot">Light showers expected</span>
            </article>
            <article className="app-stat-card">
              <span className="app-stat-icon is-violet"><WalletCards size={18} /></span><span className="app-stat-label">Available credit</span>
              <strong>৳25,000</strong><span className="app-stat-foot">Ready for farm inputs</span>
            </article>
          </section>

          <div className="app-primary-grid" hidden={activeSection !== 'overview'}>
            <section className="app-panel app-weather-panel" id="weather" aria-labelledby="app-weather-title">
              <div className="app-panel-heading">
                <div><span className="app-eyebrow">LOCAL FARM FORECAST</span><h2 id="app-weather-title">Weather outlook</h2></div>
                <div className="app-segment-control" role="group" aria-label="Forecast range">
                  <button type="button" className={forecastRange === 'today' ? 'is-selected' : ''} aria-pressed={forecastRange === 'today'} onClick={() => setForecastRange('today')}>Today</button>
                  <button type="button" className={forecastRange === 'week' ? 'is-selected' : ''} aria-pressed={forecastRange === 'week'} onClick={() => setForecastRange('week')}>5 days</button>
                </div>
              </div>
              <div className="app-weather-current">
                <span className="app-weather-illustration"><Sun size={34} strokeWidth={1.6} /></span>
                <div><strong>29°</strong><span>Partly cloudy</span><small>Feels like 31° · Bogura</small></div>
                <div className="app-weather-metrics">
                  <span><Droplets size={15} /><small>Humidity</small><strong>68%</strong></span>
                  <span><Wind size={15} /><small>Wind</small><strong>8 km/h</strong></span>
                  <span><CloudRain size={15} /><small>Rain chance</small><strong>25%</strong></span>
                </div>
              </div>
              <div className={`app-forecast-row${forecastRange === 'week' ? ' is-week' : ''}`}>
                {forecast.map(({ day, icon: Icon, temperature, rain }) => <div className="app-forecast-item" key={day}>
                  <span>{day}</span><Icon size={17} /><strong>{temperature}</strong><small><Droplets size={11} />{rain}</small>
                </div>)}
              </div>
              <p className="app-weather-advisory"><span><ShieldCheck size={14} /></span>Good window for field work. Check leaf moisture before spraying.</p>
            </section>

            <section className="app-panel app-plan-panel" id="plan" aria-labelledby="app-plan-title">
              <div className="app-panel-heading">
                <div><span className="app-eyebrow">A FEW THINGS TO TEND</span><h2 id="app-plan-title">Today’s farm plan</h2></div>
                <span className="app-task-count">{completeCount}/{tasks.length} done</span>
              </div>
              <div className="app-task-progress"><span style={{ width: `${tasks.length ? (completeCount / tasks.length) * 100 : 0}%` }} /></div>
              <div className="app-task-list">
                {tasks.map((task) => <button key={task.id} type="button" className={`app-task-row${task.done ? ' is-done' : ''}`} aria-pressed={task.done} onClick={() => toggleTask(task.id)}>
                  <span className="app-task-check">{task.done && <Check size={13} strokeWidth={3} />}</span>
                  <span className="app-task-copy"><strong>{task.label}</strong><small><Clock3 size={12} />{task.time}</small></span>
                  <ChevronRight size={15} className="app-task-arrow" />
                </button>)}
              </div>
              <button type="button" className="app-panel-link" onClick={() => setTasks((current) => current.map((task) => ({ ...task, done: true })))}>Mark all complete<Check size={14} /></button>
            </section>
          </div>

          <div className={`app-secondary-grid${activeSection === 'crops' || activeSection === 'finance' ? ' is-single' : ''}`} hidden={activeSection !== 'crops' && activeSection !== 'finance'}>
            <section className="app-panel app-crop-panel" id="crops" aria-labelledby="app-crops-title" hidden={activeSection !== 'crops'}>
              <div className="app-panel-heading">
                <div><span className="app-eyebrow">GROWING WELL</span><h2 id="app-crops-title">Crop health & guidance</h2></div>
                <button type="button" className="app-icon-link" onClick={() => setShowCropAdvice((show) => !show)} aria-expanded={showCropAdvice}>{showCropAdvice ? 'Hide advice' : 'View advice'}<ArrowUpRight size={14} /></button>
              </div>
              <div className="app-crop-list">
                {cropCards.map((crop) => <button type="button" key={crop.id} className={`app-crop-card${selectedCrop === crop.id ? ' is-selected' : ''}`} onClick={() => { setSelectedCrop(crop.id); setShowCropAdvice(false); }} aria-pressed={selectedCrop === crop.id}>
                  <img src={crop.image} alt="" loading="lazy" decoding="async" />
                  <span className="app-crop-copy"><strong>{crop.name}</strong><small>{crop.variety}</small><span className={`app-crop-health${crop.status === 'Watch' ? ' is-watch' : ''}`}><i />{crop.health}</span></span>
                  <ChevronRight size={15} className="app-crop-chevron" />
                </button>)}
              </div>
              <div className="app-crop-detail"><span className="app-crop-stage"><Leaf size={14} />{selectedCropDetails.stage}</span><span>{selectedCropDetails.name} · next field check in 2 days</span></div>
              {showCropAdvice && <div className="app-guidance-note"><strong>Field note for {selectedCropDetails.name.toLowerCase()}</strong><span>Keep the root zone evenly moist. Inspect lower leaves for spots after rain, and use only locally approved crop-care products.</span></div>}
            </section>

            <section className="app-panel app-finance-panel" id="finance" aria-labelledby="app-finance-title" hidden={activeSection !== 'finance'}>
              <div className="app-panel-heading">
                <div><span className="app-eyebrow">PLAN YOUR NEXT INPUTS</span><h2 id="app-finance-title">Farm finance</h2></div>
                <span className="app-finance-mark"><HandCoins size={18} /></span>
              </div>
              <div className="app-credit-total"><span>Available input credit</span><strong>৳25,000</strong><small>of ৳35,000 seasonal limit</small></div>
              <div className="app-credit-bar" aria-label="29 percent of credit used"><span /></div>
              <div className="app-credit-legend"><span>৳10,000 used</span><span>৳25,000 available</span></div>
              <div className="app-finance-due"><span className="app-due-icon"><CalendarDays size={15} /></span><span><strong>Next review</strong><small>20 December 2026 · no payment due today</small></span><ChevronRight size={15} /></div>
              {showFinanceDetails && <div className="app-finance-details"><strong>Seasonal planning snapshot</strong><span>Use credit for certified seed, soil nutrients, or approved crop protection. This is a local demonstration estimate.</span></div>}
              <button type="button" className="app-finance-button" aria-expanded={showFinanceDetails} onClick={() => setShowFinanceDetails((show) => !show)}>{showFinanceDetails ? 'Hide details' : 'View finance details'}<ArrowRight size={15} /></button>
            </section>
          </div>

          <div className={`app-market-learning-grid${activeSection === 'markets' || activeSection === 'learning' ? ' is-single' : ''}`} hidden={activeSection !== 'markets' && activeSection !== 'learning'}>
            <section className="app-panel app-market-panel" id="markets" aria-labelledby="app-market-title" hidden={activeSection !== 'markets'}>
              <div className="app-panel-heading app-market-heading">
                <div><span className="app-eyebrow">BOGURA & NEARBY HUBS</span><h2 id="app-market-title">Market pulse</h2><p>Illustrative crop prices · BDT per kg</p></div>
                <div className="app-price-toggle" role="group" aria-label="Price comparison">
                  <button type="button" className={priceMode === 'local' ? 'is-selected' : ''} aria-pressed={priceMode === 'local'} onClick={() => setPriceMode('local')}>Local</button>
                  <button type="button" className={priceMode === 'direct' ? 'is-selected' : ''} aria-pressed={priceMode === 'direct'} onClick={() => setPriceMode('direct')}>Direct</button>
                </div>
              </div>
              <label className="app-market-search"><Search size={16} /><span className="sr-only">Search crops or markets</span><input value={marketSearch} onChange={(event) => setMarketSearch(event.target.value)} placeholder="Search crops or markets" /><kbd>⌘ K</kbd></label>
              <div className="app-market-table-wrap">
                <table className="app-market-table">
                  <thead><tr><th>Crop</th><th>Market</th><th>Price</th><th>Trend</th></tr></thead>
                  <tbody>
                    {visiblePrices.map((item) => <tr key={item.id}>
                      <td><span className={`app-crop-symbol symbol-${item.id}`}><Sprout size={14} /></span><strong>{item.name}</strong></td>
                      <td>{item.region}</td>
                      <td><strong className={priceMode === 'direct' ? 'is-direct-price' : ''}>{formatTaka(priceMode === 'local' ? item.local : item.direct)}</strong><small> / kg</small></td>
                      <td><span className="app-price-trend"><TrendingUp size={13} />{item.delta}%</span></td>
                    </tr>)}
                    {!visiblePrices.length && <tr><td colSpan={4} className="app-market-empty">No crops match “{marketSearch}”. Try another search.</td></tr>}
                  </tbody>
                </table>
              </div>
              <div className="app-market-footer"><span>Last updated 9:00 AM · Demo prices, not a live feed</span>{filteredPrices.length > 4 && <button type="button" onClick={() => setShowAllPrices((show) => !show)}>{showAllPrices ? 'Show less' : 'See all prices'}<ArrowRight size={14} /></button>}</div>
            </section>

            <section className="app-panel app-learning-panel" id="learning" aria-labelledby="app-learning-title" hidden={activeSection !== 'learning'}>
              <div className="app-panel-heading">
                <div><span className="app-eyebrow">PRACTICAL KNOW-HOW</span><h2 id="app-learning-title">Learn & grow</h2></div>
                <span className="app-learn-mark"><BookOpen size={17} /></span>
              </div>
              {announcementVisible && <div className="app-announcement"><span className="app-announcement-icon"><CloudRain size={15} /></span><span><strong>Field update</strong><small>Light rain may arrive after 3 PM. Check drainage.</small></span><button type="button" aria-label="Dismiss field update" onClick={() => setAnnouncementVisible(false)}><X size={14} /></button></div>}
              <div className="app-learning-list">
                {learningItems.map(({ id, title, type, icon: Icon, detail }) => <article className={`app-learning-item${expandedLearning === id ? ' is-expanded' : ''}`} key={id}>
                  <button type="button" onClick={() => setExpandedLearning((current) => current === id ? null : id)} aria-expanded={expandedLearning === id}>
                    <span className="app-learning-icon"><Icon size={16} /></span><span className="app-learning-copy"><strong>{title}</strong><small>{type}</small></span><ChevronDown size={15} />
                  </button>
                  {expandedLearning === id && <p>{detail}</p>}
                </article>)}
              </div>
              <button type="button" className="app-panel-link" onClick={() => setExpandedLearning((current) => current === 'leaves' ? 'soil' : 'leaves')}>Browse farmer guides<ArrowRight size={14} /></button>
            </section>
          </div>

          <section className="app-panel app-profile-page" id="profile" aria-labelledby="app-profile-title" hidden={activeSection !== 'profile'}>
            <div className="app-panel-heading">
              <div><span className="app-eyebrow">YOUR FARM ACCOUNT</span><h2 id="app-profile-title">Farmer profile</h2></div>
              <span className="app-profile-status"><ShieldCheck size={14} />Demo profile</span>
            </div>
            <div className="app-profile-identity">
              <span className="app-avatar">RF</span>
              <span><strong>Rafiq Hasan</strong><small>Farmer</small></span>
            </div>
            <div className="app-profile-facts">
              <article><span>Farm location</span><strong><MapPin size={15} />Bogura, Bangladesh</strong></article>
              <article><span>Cultivated land</span><strong>3.5 acres</strong></article>
              <article><span>Active plots</span><strong>4 plots</strong></article>
            </div>
          </section>

          <footer className="app-footer">
            <span><Sprout size={15} />KrishiBondhu <span>·</span> Farmer-first, always</span>
            <span><ShieldCheck size={14} />A local frontend demonstration · No live market or financial data</span>
          </footer>
        </main>
      </div>

      <nav className="app-bottom-nav" aria-label="Quick navigation">
        {bottomNavItems.map(({ id, label, icon: Icon }) => {
          const isActive = id === 'crops'
            ? activeSection === 'crops' || activeSection === 'learning'
            : activeSection === id;
          return <button
            key={id}
            type="button"
            className={isActive ? 'is-active' : ''}
            onClick={() => jumpTo(id)}
            aria-label={label}
            aria-current={isActive ? 'page' : undefined}
          >
            <span className="app-bottom-nav-icon"><Icon size={18} strokeWidth={2} /></span>
            <span className="app-bottom-nav-label" aria-hidden={!isActive}>{label}</span>
          </button>;
        })}
      </nav>
    </div>
  );
}
