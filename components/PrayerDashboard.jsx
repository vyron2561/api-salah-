"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Bell, CalendarDays, Check, ChevronDown, ChevronLeft, Clock3, Home,
  MapPin, Moon, Navigation, Search, Sunrise, Sun, Sunset, Volume2, X
} from "lucide-react";

const PRAYERS = [
  { key: "fajr", name: "الفجر", Icon: Moon },
  { key: "sunrise", name: "الشروق", Icon: Sunrise },
  { key: "dhuhr", name: "الظهر", Icon: Sun },
  { key: "asr", name: "العصر", Icon: Sun },
  { key: "maghrib", name: "المغرب", Icon: Sunset },
  { key: "ishaa", name: "العشاء", Icon: Moon }
];

const HOME_IMAGE = "https://lh3.googleusercontent.com/aida/ALJJyrBEeX9CRyfoxOzdbUDG95zxi1o9y4_2dVd0UBs47Z1bldnXJVni99N6deYPF7h1SakyN3J3TipKh1ok5TvfpcH1iy2XkhO5jnGy_7saLreHOjQ4JfX1INQBhgDUa-MWW27Xn9nJ1y2-A2jdLeHcy9-ZwDvctqu1-X8SDaKmNkh1pL5jNKOqmeAC2yDfoVPX7Xm6EH50sB_-tfcm8W36ZKh2_c15rQxYjILVuuWJolYb7oHdKUyTdoTUaA";
const ADHAN_IMAGE = "https://lh3.googleusercontent.com/aida/ALJJyrCGFJrMDeibOV3WZ39c_ozsQwF41WGoNkNPE4MGM7Fqk0SbsdhHq6zNmmmUayaJev84Sp_PUkLGYe1GYdDlSrFRVAZOAujE_j0s1jF84meKPSe7uuNk9OGUSyL7DLmrohMNU6fegXgYlZ-tPQlH3OUweIG4LONOFeGnsAdz5o6hWoj_VBFwJkKqHv8ck1m4ZA_zaV0hky8QeZ95hwg4cMwVtYZDrkue42-pk1SR_jGHH4UqSutaCYEWzw";

const HADITHS = [
  { text: "عن أبي هريرة رضي الله عنه قال: جاء رجل إلى النبي صلى الله عليه وسلم فقال: إني مجهود، فأرسل إلى بعض نسائه فقالت: والذي بعثك بالحق ما عندي إلا ماء، ثم أرسل إلى أخرى فقالت مثل ذلك، حتى قلن كلهن مثل ذلك. فقال: من يضيف هذا الليلة رحمه الله؟", source: "متفق عليه (البخاري ومسلم)" },
  { text: "عن أبي هريرة رضي الله عنه أنه سمع رسول الله صلى الله عليه وسلم يقول: أرأيتم لو أن نهراً بباب أحدكم يغتسل منه كل يوم خمس مرات، هل يبقى من درنه شيء؟ قالوا: لا يبقى من درنه شيء. قال: فذلك مثل الصلوات الخمس، يمحو الله بهن الخطايا.", source: "متفق عليه (البخاري ومسلم)" },
  { text: "عن أبي مالك الحارث بن عاصم الأشعري رضي الله عنه قال: قال رسول الله صلى الله عليه وسلم: الطهور شطر الإيمان، والحمد لله تملأ الميزان، والصلاة نور، والصدقة برهان، والصبر ضياء، والقرآن حجة لك أو عليك.", source: "رواه مسلم" },
  { text: "عن أبي هريرة رضي الله عنه أن رسول الله صلى الله عليه وسلم قال: أقرب ما يكون العبد من ربه وهو ساجد، فأكثروا الدعاء.", source: "رواه مسلم" }
];

function moroccoDate() {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Casablanca", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const v = Object.fromEntries(p.map(x => [x.type, x.value]));
  return v.year + "-" + v.month + "-" + v.day;
}
function dateKey(item) {
  const value = item?.date?.formatedDate;
  if (!value) return null;
  const m = value.match(/^(\d{1,2})-([a-z]{3})-(\d{4})$/i);
  if (!m) return null;
  const months = { jan:"01",feb:"02",mar:"03",apr:"04",may:"05",jun:"06",jul:"07",aug:"08",sep:"09",oct:"10",nov:"11",dec:"12" };
  return months[m[2].toLowerCase()] ? m[3] + "-" + months[m[2].toLowerCase()] + "-" + m[1].padStart(2,"0") : null;
}
function countdownTo(target, now) {
  if (!target) return "00:00:00";
  const diff = Math.max(0, target.getTime() - now.getTime());
  return [Math.floor(diff/3600000), Math.floor(diff%3600000/60000), Math.floor(diff%60000/1000)].map(n => String(n).padStart(2,"0")).join(":");
}
function timeAt(date, time) {
  if (!date || !time || !/^\d{1,2}:\d{2}$/.test(time)) return null;
  const [y,m,d] = date.split("-").map(Number);
  const [h,min] = time.split(":").map(Number);
  return new Date(y,m-1,d,h,min,0,0);
}
function arabicDate(date) {
  const [y,m,d] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("ar-MA", { weekday:"long", day:"numeric", month:"long", year:"numeric", timeZone:"Africa/Casablanca" }).format(new Date(Date.UTC(y,m-1,d,12)));
}

export default function PrayerDashboard() {
  const [cities, setCities] = useState([]);
  const [cityId, setCityId] = useState(117);
  const [prayerData, setPrayerData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [now, setNow] = useState(() => new Date());
  const [screen, setScreen] = useState("home");
  const [focusedPrayer, setFocusedPrayer] = useState(null);
  const [cityOpen, setCityOpen] = useState(false);
  const [citySearch, setCitySearch] = useState("");
  const [hadithOpen, setHadithOpen] = useState(false);
  const [hadithIndex, setHadithIndex] = useState(0);
  const [completed, setCompleted] = useState({});

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/v1/available-cities", { cache: "no-store" })
      .then(r => { if (!r.ok) throw new Error("تعذر تحميل المدن"); return r.json(); })
      .then(data => {
        if (cancelled) return;
        const list = data.cities || [];
        setCities(list);
        if (!list.some(c => c.id === cityId)) {
          const agadir = list.find(c => (c.ar || "").includes("أكادير"));
          setCityId(agadir?.id ?? list[0]?.id ?? 117);
        }
      })
      .catch(e => { if (!cancelled) setError(e.message); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!cityId) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    fetch("/api/v1/prayer-times?cityId=" + encodeURIComponent(cityId), { cache: "no-store" })
      .then(async r => {
        if (!r.ok) { const body = await r.json().catch(() => ({})); throw new Error(body.message || "تعذر تحميل مواقيت الصلاة"); }
        return r.json();
      })
      .then(data => { if (!cancelled) setPrayerData(data); })
      .catch(e => { if (!cancelled) setError(e.message || "حدث خطأ غير متوقع"); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [cityId]);

  const timings = prayerData?.data?.timings || [];
  const today = moroccoDate();
  const todayTiming = useMemo(() => timings.find(t => dateKey(t) === today) || null, [timings, today]);
  const prayerEntries = useMemo(() => PRAYERS.map(p => ({ ...p, time: todayTiming?.prayers?.[p.key] || null })), [todayTiming]);
  const nextPrayer = useMemo(() => {
    return prayerEntries.filter(p => p.key !== "sunrise").map(p => ({ ...p, at: timeAt(today, p.time) })).filter(p => p.at && p.at > now).sort((a,b) => a.at-b.at)[0] || null;
  }, [prayerEntries, today, now]);
  const cityName = prayerData?.data?.city?.ar || cities.find(c => c.id === cityId)?.ar || "المغرب";
  const hijri = todayTiming?.date?.hijri;
  const hijriLabel = hijri?.day ? hijri.day + " " + (hijri.month || "") + " " + (hijri.year || "") + " هـ" : "التاريخ الهجري غير متوفر";
  const targetPrayer = focusedPrayer || nextPrayer || prayerEntries.find(p => p.key === "fajr");
  const filteredCities = cities.filter(c => (c.ar || c.arabicCityName || "").includes(citySearch.trim()));

  function openScreen(name, prayer = targetPrayer) {
    setFocusedPrayer(prayer);
    setScreen(name);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function selectCity(id) {
    setCityId(id);
    setCityOpen(false);
    setCitySearch("");
    setScreen("home");
  }
  function refresh() {
    if (cityId) {
      setLoading(true);
      fetch("/api/v1/prayer-times?cityId=" + encodeURIComponent(cityId), { cache: "no-store" })
        .then(r => { if (!r.ok) throw new Error("تعذر تحديث المواقيت"); return r.json(); })
        .then(setPrayerData).catch(e => setError(e.message)).finally(() => setLoading(false));
    }
  }

  if (screen === "adhan") {
    return (
      <main className="reference-screen adhan-screen">
        <div className="adhan-art" style={{ backgroundImage: "url('" + ADHAN_IMAGE + "')" }} />
        <header className="screen-header">
          <div className="screen-kicker"><Volume2 size={17}/> الأذان</div>
          <h1>صلاة {targetPrayer?.name || "الصلاة القادمة"}</h1>
          <p>{cityName}</p>
        </header>
        <div className="adhan-rings" aria-hidden="true"><span/><span/><span/><div className="adhan-symbol"><Volume2 size={35}/></div></div>
        <footer className="screen-actions">
          <button className="gold-button" onClick={() => setScreen("reminder")}>الانتقال إلى التذكير</button>
          <button className="quiet-button" onClick={() => setScreen("home")}>إغلاق</button>
        </footer>
      </main>
    );
  }

  if (screen === "reminder") {
    return (
      <main className="reference-screen reminder-screen">
        <header className="reminder-photo" style={{ backgroundImage: "url('" + HOME_IMAGE + "')" }} />
        <section className="reminder-content">
          <div className="reminder-emblem"><Moon size={26}/></div>
          <h1>حان وقت الصلاة</h1>
          <p className="reminder-message">الصلاة صلة بينك وبين الله، فلا تجعل الدنيا تشغلك عنها</p>
          <div className="prayer-status"><span>صلاة {targetPrayer?.name || "الصلاة"}</span><i/> <span>{targetPrayer?.time || "--:--"}</span></div>
          {completed[targetPrayer?.key] && <div className="completed-note"><Check size={17}/> تقبل الله صلاتك — تم تسجيل الصلاة</div>}
        </section>
        <footer className="reminder-actions">
          <button className="confirm-button" onClick={() => setCompleted(v => ({ ...v, [targetPrayer?.key]: true }))}>أقسم بالله العلي العظيم حتى صليت</button>
          <button className="quiet-button" onClick={() => setScreen("home")}>العودة إلى المواقيت</button>
        </footer>
      </main>
    );
  }

  return (
    <main className="reference-app">
      <header className="site-header">
        <a className="site-brand" href="/" onClick={e => { e.preventDefault(); setScreen("home"); }}>
          <span className="brand-icon"><Moon size={20}/></span>
          <span><strong>صلاتك</strong><small>مواقيت الصلاة</small></span>
        </a>
        <nav className="screen-nav" aria-label="التنقل">
          <button className="active" onClick={() => setScreen("home")}><Home size={16}/> المواقيت</button>
          <button onClick={() => openScreen("adhan")}><Volume2 size={16}/> الأذان</button>
          <button onClick={() => openScreen("reminder")}><Bell size={16}/> التذكير</button>
        </nav>
        <button className="city-trigger" onClick={() => setCityOpen(true)}><MapPin size={17}/><span>{cityName}</span><ChevronDown size={14}/></button>
      </header>

      {error && <div className="api-error" role="alert">{error}<button onClick={refresh}>إعادة المحاولة</button></div>}

      <section className="home-hero" style={{ backgroundImage: "linear-gradient(180deg,rgba(16,19,26,.38),rgba(16,19,26,.88) 60%,#10131a),url('" + HOME_IMAGE + "')" }}>
        <button className="hero-location" onClick={() => setCityOpen(true)}><MapPin size={16}/>{cityName}</button>
        <div className="next-prayer-block">
          <span className="hero-overline">الصلاة القادمة</span>
          <h1>{loading ? "..." : nextPrayer?.name || "الفجر"}</h1>
          <div className="hero-countdown" dir="ltr">{loading ? "--:--:--" : nextPrayer ? countdownTo(nextPrayer.at, now) : "00:00:00"}</div>
          <span className="countdown-label">الوقت المتبقي للأذان</span>
        </div>
        <div className="hero-bottom-line"><span><Clock3 size={14}/> {arabicDate(today)}</span><span>حسب توقيت المغرب</span></div>
      </section>

      <div className="home-content">
        <section className="prayer-section">
          <div className="section-title"><div><span>جدول اليوم</span><h2>مواقيت الصلاة</h2></div><span className="date-chip"><CalendarDays size={15}/>{arabicDate(today)}</span></div>
          <div className="prayer-list">
            {prayerEntries.map((p, index) => {
              const Icon = p.Icon;
              const isNext = p.key === nextPrayer?.key;
              return <button key={p.key} className={"prayer-row" + (isNext ? " current" : "")} onClick={() => openScreen("adhan", p)}>
                <span className="prayer-row-name"><span className="prayer-row-icon"><Icon size={19}/></span><strong>{p.name}</strong>{isNext && <em>القادمة</em>}</span>
                <span className="prayer-row-time">{p.time || "غير متوفر"}</span>
              </button>;
            })}
            {!todayTiming && !loading && <p className="no-data">لا تتوفر مواقيت منشورة لهذا اليوم في المصدر الرسمي.</p>}
          </div>
        </section>

        <section className="hadith-card" onClick={() => setHadithOpen(true)} role="button" tabIndex={0} onKeyDown={e => { if (e.key === "Enter") setHadithOpen(true); }}>
          <div className="hadith-heading"><span className="hadith-icon"><Moon size={18}/></span><div><span>نورٌ من السنة</span><h3>حديث اليوم</h3></div><ChevronLeft size={18}/></div>
          <p>{HADITHS[hadithIndex].text}</p>
          <footer><span>{HADITHS[hadithIndex].source}</span><button onClick={e => { e.stopPropagation(); setHadithIndex(i => (i+1)%HADITHS.length); }}>حديث آخر</button></footer>
        </section>
      </div>

      <footer className="site-footer"><span>مواقيت الصلاة حسب البيانات المنشورة من وزارة الأوقاف والشؤون الإسلامية</span><button onClick={() => openScreen("adhan")}>معاينة شاشة الأذان</button></footer>

      {cityOpen && <div className="modal-backdrop" onClick={() => setCityOpen(false)}>
        <section className="city-modal" role="dialog" aria-modal="true" aria-label="اختيار المدينة" onClick={e => e.stopPropagation()}>
          <header><div><span>الموقع</span><h2>اختر مدينتك</h2></div><button className="modal-close" onClick={() => setCityOpen(false)} aria-label="إغلاق"><X size={20}/></button></header>
          <label className="city-search"><Search size={17}/><input value={citySearch} onChange={e => setCitySearch(e.target.value)} placeholder="ابحث عن مدينة مغربية..."/></label>
          <div className="city-options">{filteredCities.map(city => <button key={city.id} className={city.id === cityId ? "selected" : ""} onClick={() => selectCity(city.id)}><MapPin size={16}/><span>{city.ar || city.arabicCityName}</span>{city.id === cityId && <Check size={16}/>}</button>)}</div>
        </section>
      </div>}

      {hadithOpen && <div className="modal-backdrop" onClick={() => setHadithOpen(false)}><section className="hadith-modal" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setHadithOpen(false)}><X size={20}/></button><span>حديث اليوم</span><p>{HADITHS[hadithIndex].text}</p><small>{HADITHS[hadithIndex].source}</small><div><button onClick={() => setHadithIndex(i => (i+HADITHS.length-1)%HADITHS.length)}>السابق</button><button onClick={() => setHadithIndex(i => (i+1)%HADITHS.length)}>التالي</button></div></section></div>}
    </main>
  );
}
