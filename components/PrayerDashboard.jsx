"use client";

import { useEffect, useMemo, useState } from "react";
import {
    CalendarDays,
    MapPin,
    Moon,
    Sun,
    Sunrise,
    Sunset,
    Clock3,
    ChevronDown,
    ChevronLeft,
    Compass,
    Home,
    Building2,
    CalendarRange,
    LoaderCircle,
    RefreshCw,
    Search,
    ShieldCheck,
    Sparkles
} from "lucide-react";

const PRAYERS = [
    { key: "fajr", name: "الفجر", icon: Moon },
    { key: "sunrise", name: "الشروق", icon: Sunrise },
    { key: "dhuhr", name: "الظهر", icon: Sun },
    { key: "asr", name: "العصر", icon: Sun },
    { key: "maghrib", name: "المغرب", icon: Sunset },
    { key: "ishaa", name: "العشاء", icon: Moon }
];

const DEFAULT_CITY = 117;
const TABS = [
    { id: "home", label: "الرئيسية", icon: Home },
    { id: "calendar", label: "التقويم", icon: CalendarDays },
    { id: "cities", label: "المدينة", icon: MapPin }
];

function getMoroccoDate() {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Africa/Casablanca",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
    return values.year + "-" + values.month + "-" + values.day;
}

function dateKeyFromTiming(item) {
    const value = item?.date?.formatedDate;
    if (!value) return null;

    const match = value.match(/^(\d{1,2})-([a-z]{3})-(\d{4})$/i);
    if (!match) return null;

    const months = {
        jan: "01", feb: "02", mar: "03", apr: "04",
        may: "05", jun: "06", jul: "07", aug: "08",
        sep: "09", oct: "10", nov: "11", dec: "12"
    };

    const month = months[match[2].toLowerCase()];
    return month
        ? match[3] + "-" + month + "-" + match[1].padStart(2, "0")
        : null;
}

function formatArabicDate(dateString) {
    if (!dateString) return "";
    const [year, month, day] = dateString.split("-").map(Number);
    return new Intl.DateTimeFormat("ar-MA", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Africa/Casablanca"
    }).format(new Date(Date.UTC(year, month - 1, day, 12)));
}

function getPrayerDateTime(date, time) {
    if (!date || !time || !/^\d{1,2}:\d{2}$/.test(time)) return null;
    const [year, month, day] = date.split("-").map(Number);
    const [hour, minute] = time.split(":").map(Number);
    return new Date(year, month - 1, day, hour, minute, 0, 0);
}

function getCountdown(target) {
    if (!target) return "00:00:00";
    const diff = Math.max(0, target.getTime() - Date.now());
    const hours = Math.floor(diff / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);

    return [
        String(hours).padStart(2, "0"),
        String(minutes).padStart(2, "0"),
        String(seconds).padStart(2, "0")
    ].join(":");
}

export default function PrayerDashboard() {
    const [cities, setCities] = useState([]);
    const [cityId, setCityId] = useState(DEFAULT_CITY);
    const [prayerData, setPrayerData] = useState(null);
    const [selectedDate, setSelectedDate] = useState(getMoroccoDate);
    const [countdown, setCountdown] = useState("00:00:00");
    const [activeTab, setActiveTab] = useState("home");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [citySearch, setCitySearch] = useState("");

    useEffect(() => {
        let cancelled = false;

        async function loadCities() {
            try {
                const response = await fetch("/api/v1/available-cities", { cache: "no-store" });
                if (!response.ok) throw new Error("تعذر تحميل قائمة المدن.");
                const result = await response.json();
                if (cancelled) return;

                const list = result.cities || [];
                setCities(list);

                const agadir = list.find(city => (city.ar || "").includes("أكادير"));
                const initialCity = list.some(city => city.id === DEFAULT_CITY)
                    ? DEFAULT_CITY
                    : agadir?.id ?? list[0]?.id ?? DEFAULT_CITY;

                setCityId(initialCity);
            } catch (err) {
                if (!cancelled) setError(err.message || "تعذر الاتصال بالخادم.");
            }
        }

        loadCities();
        return () => { cancelled = true; };
    }, []);

    useEffect(() => {
        if (!cityId) return;
        let cancelled = false;

        async function loadPrayerTimes() {
            setLoading(true);
            setError("");

            try {
                const response = await fetch(
                    "/api/v1/prayer-times?cityId=" + encodeURIComponent(cityId),
                    { cache: "no-store" }
                );

                if (!response.ok) {
                    const body = await response.json().catch(() => ({}));
                    throw new Error(body.message || "تعذر تحميل مواقيت الصلاة.");
                }

                const result = await response.json();
                if (!cancelled) setPrayerData(result);
            } catch (err) {
                if (!cancelled) setError(err.message || "حدث خطأ غير متوقع.");
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        loadPrayerTimes();
        return () => { cancelled = true; };
    }, [cityId]);

    const timings = prayerData?.data?.timings || [];
    const coverage = prayerData?.coverage;
    const todayDate = getMoroccoDate();

    const selectedTiming = useMemo(
        () => timings.find(item => dateKeyFromTiming(item) === selectedDate) || null,
        [timings, selectedDate]
    );

    const hasTodayData = timings.some(item => dateKeyFromTiming(item) === todayDate);
    const availableDate = selectedTiming ? dateKeyFromTiming(selectedTiming) : null;

    const prayerEntries = useMemo(() => {
        if (!selectedTiming?.prayers) return [];
        return PRAYERS.map(prayer => ({
            ...prayer,
            time: selectedTiming.prayers[prayer.key] || null
        }));
    }, [selectedTiming]);

    const nextPrayer = useMemo(() => {
        if (!prayerEntries.length || !availableDate || selectedDate !== todayDate) return null;

        const now = new Date();
        return prayerEntries
            .filter(item => item.key !== "sunrise")
            .map(item => ({
                ...item,
                at: getPrayerDateTime(availableDate, item.time)
            }))
            .filter(item => item.at && !Number.isNaN(item.at.getTime()) && item.at > now)
            .sort((a, b) => a.at - b.at)[0] || null;
    }, [prayerEntries, availableDate, selectedDate, todayDate]);

    useEffect(() => {
        const update = () => setCountdown(getCountdown(nextPrayer?.at));
        update();
        const timer = setInterval(update, 1000);
        return () => clearInterval(timer);
    }, [nextPrayer]);

    const cityName = prayerData?.data?.city?.ar
        || cities.find(city => city.id === cityId)?.ar
        || "المغرب";

    const filteredCities = cities.filter(city => {
        const name = city.ar || city.arabicCityName || "";
        return name.includes(citySearch.trim());
    });

    async function refresh() {
        if (!cityId) return;
        setLoading(true);
        setError("");

        try {
            const response = await fetch(
                "/api/v1/prayer-times?cityId=" + encodeURIComponent(cityId),
                { cache: "no-store" }
            );
            if (!response.ok) throw new Error("تعذر تحديث المواقيت حالياً.");
            setPrayerData(await response.json());
        } catch (err) {
            setError(err.message || "تعذر تحديث البيانات.");
        } finally {
            setLoading(false);
        }
    }

    function chooseCity(id) {
        setCityId(id);
        setSelectedDate(getMoroccoDate());
        setCitySearch("");
        setActiveTab("home");
    }

    const hijriDate = selectedTiming?.date?.hijri;
    const hijriLabel = hijriDate?.day
        ? hijriDate.day + " " + (hijriDate.month || "") + " " + (hijriDate.year || "") + " هـ"
        : "التاريخ الهجري غير متوفر";

    return (
        <main className="app-shell">
            <header className="topbar">
                <div className="topbar-inner">
                    <a className="brand" href="/" aria-label="صلاتي - الرئيسية">
                        <span className="brand-mark"><Moon size={22} strokeWidth={1.8} /></span>
                        <span className="brand-copy">
                            <strong>صلاتي</strong>
                            <small>رفيق يومك إلى الصلاة</small>
                        </span>
                    </a>

                    <nav className="desktop-nav" aria-label="التنقل الرئيسي">
                        {TABS.map(tab => {
                            const Icon = tab.icon;
                            return (
                                <button
                                    key={tab.id}
                                    className={activeTab === tab.id ? "nav-link active" : "nav-link"}
                                    onClick={() => setActiveTab(tab.id)}
                                >
                                    <Icon size={16} />
                                    {tab.label}
                                </button>
                            );
                        })}
                    </nav>

                    <button className="location-pill" onClick={() => setActiveTab("cities")}>
                        <span className="location-icon"><MapPin size={16} /></span>
                        <span className="location-copy">
                            <small>مواقيت الصلاة في</small>
                            <strong>{cityName}</strong>
                        </span>
                        <ChevronDown size={15} />
                    </button>
                </div>
            </header>

            <div className="content">
                {error && (
                    <div className="error-box" role="alert">
                        <span>{error}</span>
                        <button onClick={refresh}><RefreshCw size={15} /> إعادة المحاولة</button>
                    </div>
                )}

                {activeTab === "home" && (
                    <>
                        <section className="welcome-row">
                            <div>
                                <span className="eyebrow"><Sparkles size={14} /> يومك أجمل بالقرب من الصلاة</span>
                                <h1>حافظ على صلاتك، <span>تطمئن روحك.</span></h1>
                                <p>تابع مواقيت الصلاة في مدينتك بكل وضوح وطمأنينة.</p>
                            </div>
                            <div className="date-badge">
                                <CalendarDays size={18} />
                                <span>{formatArabicDate(todayDate)}</span>
                            </div>
                        </section>

                        {!hasTodayData && !loading && (
                            <div className="coverage-warning" role="status">
                                <span className="coverage-icon"><CalendarRange size={19} /></span>
                                <div>
                                    <strong>ننتظر نشر مواقيت الشهر الحالي</strong>
                                    <p>
                                        {coverage
                                            ? "آخر بيانات رسمية متوفرة: " + coverage.month + "/" + coverage.year + "."
                                            : "لا تتوفر بيانات رسمية لهذا التاريخ حالياً."}
                                        {" "}لن نعرض مواقيت شهر سابق على أنها مواقيت اليوم.
                                    </p>
                                </div>
                            </div>
                        )}

                        <section className="dashboard-grid">
                            <div className="hero-card">
                                <div className="hero-orbit hero-orbit-one" />
                                <div className="hero-orbit hero-orbit-two" />
                                <div className="hero-content">
                                    <div className="hero-top">
                                        <span className="live-label"><i /> الصلاة القادمة</span>
                                        <span className="hero-date">{selectedDate === todayDate ? "اليوم" : formatArabicDate(selectedDate)}</span>
                                    </div>

                                    {loading && !prayerData ? (
                                        <div className="hero-state">
                                            <LoaderCircle className="spin" size={26} />
                                            <span>جارٍ تحميل المواقيت...</span>
                                        </div>
                                    ) : selectedDate !== todayDate && selectedTiming ? (
                                        <div className="hero-state">
                                            <CalendarDays size={28} />
                                            <div>
                                                <strong>مواقيت التاريخ المختار</strong>
                                                <span>اختر اليوم من التقويم لمتابعة الصلاة القادمة.</span>
                                            </div>
                                        </div>
                                    ) : !hasTodayData ? (
                                        <div className="hero-state">
                                            <CalendarRange size={29} />
                                            <div>
                                                <strong>المواقيت لم تُنشر بعد</strong>
                                                <span>ستظهر هنا تلقائياً عند توفر البيانات الرسمية.</span>
                                            </div>
                                        </div>
                                    ) : nextPrayer ? (
                                        <>
                                            <div className="next-prayer-name">
                                                <span>{nextPrayer.name}</span>
                                                <strong>{nextPrayer.time}</strong>
                                            </div>
                                            <div className="countdown-caption">الوقت المتبقي على الأذان</div>
                                            <div className="countdown" dir="ltr">{countdown}</div>
                                        </>
                                    ) : (
                                        <div className="hero-state">
                                            <Moon size={28} />
                                            <div>
                                                <strong>أتممت صلوات اليوم</strong>
                                                <span>نسأل الله القبول، نلتقي مع صلاة الفجر.</span>
                                            </div>
                                        </div>
                                    )}

                                    <div className="hero-bottom">
                                        <span><Clock3 size={15} /> حسب توقيت المغرب</span>
                                        <span>{coverage ? "آخر تحديث: " + coverage.month + "/" + coverage.year : "المصدر الرسمي"}</span>
                                    </div>
                                </div>
                                <div className="hero-moon"><Moon size={118} strokeWidth={0.7} /></div>
                            </div>

                            <aside className="daily-card">
                                <div className="daily-card-top">
                                    <span className="daily-icon"><CalendarDays size={19} /></span>
                                    <span className="verified-badge"><ShieldCheck size={14} /> مصدر موثوق</span>
                                </div>
                                <span className="daily-label">التاريخ الهجري</span>
                                <strong className="hijri-date">{hijriLabel}</strong>
                                <div className="daily-divider" />
                                <div className="daily-meta">
                                    <span>المدينة</span>
                                    <strong>{cityName}</strong>
                                </div>
                                <div className="daily-meta">
                                    <span>مصدر المواقيت</span>
                                    <strong>وزارة الأوقاف</strong>
                                </div>
                                <button className="change-city-link" onClick={() => setActiveTab("cities")}>
                                    تغيير المدينة <ChevronLeft size={16} />
                                </button>
                            </aside>
                        </section>

                        <section className="section-heading">
                            <div>
                                <span className="eyebrow">مواعيد اليوم</span>
                                <h2>مواقيت الصلاة</h2>
                            </div>
                            <button className="text-button" onClick={() => setActiveTab("calendar")}>
                                التقويم الكامل <ChevronLeft size={16} />
                            </button>
                        </section>

                        <section className="prayer-grid">
                            {PRAYERS.map(prayer => {
                                const Icon = prayer.icon;
                                const entry = prayerEntries.find(item => item.key === prayer.key);
                                const isNext = prayer.key === nextPrayer?.key;
                                return (
                                    <article
                                        className={"prayer-card" + (isNext ? " is-next" : "") + (!entry?.time ? " is-unavailable" : "")}
                                        key={prayer.key}
                                    >
                                        <div className="prayer-card-top">
                                            <span className="prayer-icon"><Icon size={20} strokeWidth={1.8} /></span>
                                            {isNext && <span className="next-tag">القادمة</span>}
                                        </div>
                                        <span className="prayer-name">{prayer.name}</span>
                                        <strong className="prayer-time">{entry?.time || "— —"}</strong>
                                        {!entry?.time && <span className="prayer-unavailable">بانتظار البيانات</span>}
                                    </article>
                                );
                            })}
                        </section>

                        <section className="date-strip">
                            <span className="date-strip-icon"><CalendarRange size={21} /></span>
                            <div>
                                <strong>{selectedTiming?.date?.readable || "بيانات التاريخ الحالي"}</strong>
                                <span>{hijriLabel}</span>
                            </div>
                            <button onClick={() => setActiveTab("calendar")} aria-label="فتح التقويم">
                                <ChevronLeft size={19} />
                            </button>
                        </section>
                    </>
                )}

                {activeTab === "calendar" && (
                    <section className="inner-page">
                        <span className="eyebrow"><CalendarDays size={14} /> تنظيم يومك</span>
                        <h1>تقويم الصلاة</h1>
                        <p className="page-description">اختر يوماً من البيانات الرسمية المتاحة لعرض مواقيت الصلاة.</p>
                        <div className="calendar-layout">
                            <div className="calendar-panel">
                                <div className="panel-heading">
                                    <span className="panel-icon"><CalendarRange size={19} /></span>
                                    <div><strong>اختر التاريخ</strong><small>الأيام المتوفرة في المصدر الرسمي</small></div>
                                </div>
                                <select
                                    id="day-picker"
                                    value={timings.some(item => dateKeyFromTiming(item) === selectedDate) ? selectedDate : ""}
                                    onChange={event => setSelectedDate(event.target.value)}
                                >
                                    <option value="" disabled>اختر يوماً متاحاً</option>
                                    {timings.map(item => {
                                        const key = dateKeyFromTiming(item);
                                        return key ? <option key={key} value={key}>{item.date.readable}</option> : null;
                                    })}
                                </select>
                                <div className="calendar-help">
                                    <ShieldCheck size={16} />
                                    <span>نعرض الأيام التي تتوفر لها بيانات رسمية فقط.</span>
                                </div>
                            </div>

                            <div className="calendar-panel calendar-results">
                                <div className="panel-heading">
                                    <span className="panel-icon"><Clock3 size={19} /></span>
                                    <div>
                                        <strong>مواقيت اليوم المختار</strong>
                                        <small>{selectedTiming?.date?.readable || "لم يتم اختيار يوم متاح"}</small>
                                    </div>
                                </div>
                                {prayerEntries.length ? (
                                    <div className="calendar-prayers">
                                        {prayerEntries.map(item => (
                                            <div className="calendar-prayer" key={item.key}>
                                                <span>{item.name}</span>
                                                <strong>{item.time || "غير متاح"}</strong>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="calendar-empty">
                                        <CalendarRange size={27} />
                                        <span>اختر يوماً من القائمة لعرض المواقيت.</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>
                )}

                {activeTab === "cities" && (
                    <section className="inner-page">
                        <span className="eyebrow"><MapPin size={14} /> مواقيت حسب موقعك</span>
                        <h1>اختر مدينتك</h1>
                        <p className="page-description">نعرض لك المواقيت المحلية للمدينة التي تختارها.</p>
                        <div className="city-panel">
                            <div className="search-box">
                                <Search size={18} />
                                <input
                                    value={citySearch}
                                    onChange={event => setCitySearch(event.target.value)}
                                    placeholder="ابحث عن مدينة..."
                                    aria-label="البحث عن مدينة"
                                />
                            </div>
                            <div className="city-list">
                                {filteredCities.map(city => (
                                    <button
                                        key={city.id}
                                        className={"city-option" + (city.id === cityId ? " selected" : "")}
                                        onClick={() => chooseCity(city.id)}
                                    >
                                        <span className="city-option-icon"><Building2 size={17} /></span>
                                        <span className="city-option-name">{city.ar || city.arabicCityName}</span>
                                        {city.id === cityId
                                            ? <span className="selected-city"><ShieldCheck size={15} /> الحالية</span>
                                            : <ChevronLeft size={16} className="city-chevron" />}
                                    </button>
                                ))}
                                {!filteredCities.length && <p className="empty-state">لم يتم العثور على مدينة بهذا الاسم.</p>}
                            </div>
                        </div>
                    </section>
                )}

                <footer className="source-note">
                    <Compass size={15} />
                    <span>مواقيت الصلاة وفق البيانات المنشورة من وزارة الأوقاف والشؤون الإسلامية بالمغرب</span>
                </footer>
            </div>

            <nav className="mobile-nav" aria-label="التنقل الرئيسي">
                {TABS.map(tab => {
                    const Icon = tab.icon;
                    return (
                        <button
                            key={tab.id}
                            className={activeTab === tab.id ? "active" : ""}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            <Icon size={20} />
                            <span>{tab.label}</span>
                        </button>
                    );
                })}
            </nav>
        </main>
    );
}
