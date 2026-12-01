"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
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
    RefreshCw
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

function getMoroccoDate() {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Africa/Casablanca",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const values = Object.fromEntries(parts.map(p => [p.type, p.value]));
    return `${values.year}-${values.month}-${values.day}`;
}

function formatTime(value) {
    if (!value) return "--:--";
    return value;
}

function getPrayerDateTime(date, time) {
    if (!date || !time) return null;
    const [year, month, day] = date.split("-").map(Number);
    const [hour, minute] = time.split(":").map(Number);

    const result = new Date();
    result.setFullYear(year, month - 1, day);
    result.setHours(hour, minute, 0, 0);
    return result;
}

function getCountdown(target) {
    if (!target) return "—";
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
    if (!month) return null;

    return `${match[3]}-${month}-${match[1].padStart(2, "0")}`;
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

export default function PrayerDashboard() {
    const [cities, setCities] = useState([]);
    const [cityId, setCityId] = useState(DEFAULT_CITY);
    const [prayerData, setPrayerData] = useState(null);
    const [selectedDate, setSelectedDate] = useState(getMoroccoDate);
    const [countdown, setCountdown] = useState("—");
    const [activeTab, setActiveTab] = useState("home");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [citySearch, setCitySearch] = useState("");

    const loadCities = useCallback(async () => {
        const response = await fetch("/api/v1/available-cities", {
            cache: "no-store"
        });
        if (!response.ok) throw new Error("تعذر تحميل قائمة المدن.");
        const result = await response.json();
        setCities(result.cities || []);

        if (!(result.cities || []).some(city => city.id === cityId)) {
            const agadir = result.cities?.find(city =>
                (city.ar || "").includes("أكادير")
            );
            setCityId(agadir?.id ?? result.cities?.[0]?.id ?? 1);
        }
    }, [cityId]);

    const loadPrayerTimes = useCallback(async (id) => {
        const response = await fetch(
            `/api/v1/prayer-times?cityId=${encodeURIComponent(id)}`,
            { cache: "no-store" }
        );

        if (!response.ok) {
            const body = await response.json().catch(() => ({}));
            throw new Error(body.message || "تعذر تحميل مواقيت الصلاة.");
        }

        setPrayerData(await response.json());
    }, []);

    useEffect(() => {
        let cancelled = false;

        async function initialize() {
            setLoading(true);
            setError("");

            try {
                const response = await fetch("/api/v1/available-cities", {
                    cache: "no-store"
                });

                if (!response.ok) throw new Error("تعذر الاتصال بالخادم.");

                const result = await response.json();
                if (cancelled) return;

                const list = result.cities || [];
                setCities(list);

                const agadir = list.find(city =>
                    (city.ar || "").includes("أكادير")
                );
                const initialCity = list.some(city => city.id === DEFAULT_CITY)
                    ? DEFAULT_CITY
                    : agadir?.id ?? list[0]?.id ?? 1;

                setCityId(initialCity);

                const prayerResponse = await fetch(
                    `/api/v1/prayer-times?cityId=${initialCity}`,
                    { cache: "no-store" }
                );

                if (!prayerResponse.ok) {
                    throw new Error("تعذر تحميل مواقيت الصلاة.");
                }

                const prayerResult = await prayerResponse.json();
                if (!cancelled) setPrayerData(prayerResult);
            } catch (err) {
                if (!cancelled) setError(err.message || "حدث خطأ غير متوقع.");
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        initialize();
        return () => { cancelled = true; };
    }, []);

    useEffect(() => {
        if (!cityId) return;
        let cancelled = false;

        async function changeCity() {
            try {
                setLoading(true);
                setError("");
                await loadPrayerTimes(cityId);
            } catch (err) {
                if (!cancelled) setError(err.message);
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        if (prayerData) changeCity();
        return () => { cancelled = true; };
    }, [cityId]); // eslint-disable-line react-hooks/exhaustive-deps

    const timings = prayerData?.data?.timings || [];
    const coverage = prayerData?.coverage;
    const todayDate = getMoroccoDate();

    // Never substitute an older date when the selected date is unavailable.
    const selectedTiming = useMemo(() => {
        return timings.find(item => dateKeyFromTiming(item) === selectedDate)
            || null;
    }, [timings, selectedDate]);

    const hasTodayData = timings.some(
        item => dateKeyFromTiming(item) === todayDate
    );

    const availableDate = selectedTiming
        ? dateKeyFromTiming(selectedTiming)
        : null;

    const prayerEntries = useMemo(() => {
        if (!selectedTiming?.prayers) return [];
        return PRAYERS.map(prayer => ({
            ...prayer,
            time: selectedTiming.prayers[prayer.key]
        }));
    }, [selectedTiming]);

    const nextPrayer = useMemo(() => {
        // Countdown is only valid for today's official prayer data.
        if (
            !prayerEntries.length ||
            !availableDate ||
            selectedDate !== todayDate
        ) {
            return null;
        }

        const now = new Date();

        const candidates = prayerEntries
            .filter(item => item.key !== "sunrise")
            .map(item => ({
                ...item,
                at: getPrayerDateTime(availableDate, item.time)
            }))
            .filter(item => item.at && !Number.isNaN(item.at.getTime()));

        return candidates.find(item => item.at > now) || null;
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

    const filteredCities = cities.filter(city =>
        (city.ar || city.arabicCityName || "").includes(citySearch.trim())
    );

    async function refresh() {
        try {
            setLoading(true);
            setError("");
            await loadPrayerTimes(cityId);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="app-shell">
            <header className="topbar">
                <a className="brand" href="/" aria-label="صلاتي - الرئيسية">
                    <span className="brand-mark"><Moon size={20} /></span>
                    <span>
                        <strong>صلاتي</strong>
                        <small>رفيق يومك إلى الصلاة</small>
                    </span>
                </a>

                <button
                    className="location-pill"
                    onClick={() => setActiveTab("cities")}
                    aria-label="اختيار المدينة"
                >
                    <MapPin size={16} />
                    <span>{cityName}</span>
                    <ChevronDown size={15} />
                </button>
            </header>

            <div className="content">
                {error && (
                    <div className="error-box">
                        <span>{error}</span>
                        <button onClick={refresh}><RefreshCw size={16} /> إعادة المحاولة</button>
                    </div>
                )}

                {activeTab === "home" && (
                    <>
                        <section className="welcome-row">
                            <div>
                                <span className="eyebrow">السلام عليكم ورحمة الله</span>
                                <h1>حافظ على صلاتك، <span>تطمئن روحك.</span></h1>
                                <p>مواقيت الصلاة في {cityName}</p>
                            </div>
                            <div className="date-badge">
                                <CalendarDays size={19} />
                                <span>{formatArabicDate(getMoroccoDate())}</span>
                            </div>
                        </section>

                        {!hasTodayData && (
                            <div className="coverage-warning" role="status">
                                <strong>مواقيت الشهر الحالي غير متاحة بعد</strong>
                                <span>
                                    {coverage
                                        ? `آخر بيانات رسمية متوفرة هي لشهر ${coverage.month}/${coverage.year}.`
                                        : "لا تتوفر بيانات رسمية لهذا التاريخ حالياً."}
                                    {" "}يمكنك اختيار يوم متاح من التقويم. لن نعرض مواقيت شهر سابق على أنها مواقيت اليوم.
                                </span>
                            </div>
                        )}

                        <section className="hero-card">
                            <div className="hero-pattern" />
                            <div className="hero-top">
                                <span className="live-label"><span /> الصلاة القادمة</span>
                                <span className="hero-hijri">
                                    {selectedTiming?.date?.hijri?.day
                                        ? `${selectedTiming.date.hijri.day} ${selectedTiming.date.hijri.month || ""} ${selectedTiming.date.hijri.year || ""} هـ`
                                        : "مواقيت الصلاة"}
                                </span>
                            </div>

                            {loading && !prayerData ? (
                                <div className="hero-loading">
                                    <LoaderCircle className="spin" size={28} />
                                    <span>جارٍ تحميل المواقيت...</span>
                                </div>
                            ) : !hasTodayData || selectedDate !== todayDate ? (
                                <div className="hero-loading">
                                    <CalendarDays size={27} />
                                    <span>
                                        {selectedDate !== todayDate && selectedTiming
                                            ? "تعرض مواقيت التاريخ المختار، وليس العد التنازلي لليوم."
                                            : "بانتظار نشر المواقيت الرسمية لهذا اليوم."}
                                    </span>
                                </div>
                            ) : (
                                <>
                                    <div className="next-prayer-name">
                                        <span>{nextPrayer?.name || "الصلاة القادمة"}</span>
                                        <strong>{formatTime(nextPrayer?.time)}</strong>
                                    </div>
                                    <div className="countdown-caption">الوقت المتبقي على الأذان</div>
                                    <div className="countdown" dir="ltr">{countdown}</div>
                                    <div className="hero-bottom">
                                        <span><Clock3 size={15} /> حسب توقيت المغرب</span>
                                        <span>{coverage ? `تغطية ${coverage.month}/${coverage.year}` : "وزارة الأوقاف"}</span>
                                    </div>
                                </>
                            )}
                        </section>

                        <section className="section-heading">
                            <div>
                                <span className="eyebrow">
                                    {selectedDate === todayDate ? "جدول اليوم" : "التاريخ المختار"}
                                </span>
                                <h2>مواقيت الصلاة</h2>
                            </div>
                            <button className="text-button" onClick={() => setActiveTab("calendar")}>
                                عرض التقويم <ChevronLeft size={16} />
                            </button>
                        </section>

                        <section className="prayer-grid">
                            {prayerEntries.map((prayer, index) => {
                                const Icon = prayer.icon;
                                const isNext = prayer.key === nextPrayer?.key;
                                return (
                                    <article className={`prayer-card ${isNext ? "is-next" : ""}`} key={prayer.key}>
                                        <div className="prayer-icon"><Icon size={20} strokeWidth={1.8} /></div>
                                        <span className="prayer-name">{prayer.name}</span>
                                        <strong className="prayer-time">{formatTime(prayer.time)}</strong>
                                        {isNext && <span className="next-tag">القادمة</span>}
                                    </article>
                                );
                            })}
                            {!prayerEntries.length && !loading && (
                                <div className="empty-state">لا توجد مواقيت متاحة حالياً.</div>
                            )}
                        </section>

                        <section className="date-strip">
                            <div className="date-strip-icon"><CalendarRange size={21} /></div>
                            <div>
                                <strong>{selectedTiming?.date?.readable || "التاريخ الميلادي"}</strong>
                                <span>
                                    {selectedTiming?.date?.hijri?.day
                                        ? `${selectedTiming.date.hijri.day} ${selectedTiming.date.hijri.month || ""} ${selectedTiming.date.hijri.year || ""} هـ`
                                        : "التاريخ الهجري غير متوفر"}
                                </span>
                            </div>
                            <button onClick={() => setActiveTab("calendar")} aria-label="التقويم">
                                <ChevronLeft size={19} />
                            </button>
                        </section>
                    </>
                )}

                {activeTab === "calendar" && (
                    <section className="inner-page">
                        <span className="eyebrow">مواعيدك اليومية</span>
                        <h1>تقويم الصلاة</h1>
                        <p className="page-description">اختر يوماً لعرض مواقيت الصلاة الخاصة به.</p>
                        <div className="calendar-panel">
                            <label htmlFor="day-picker">اختر التاريخ</label>
                            <select
                                id="day-picker"
                                value={
                                    timings.some(item => dateKeyFromTiming(item) === selectedDate)
                                        ? selectedDate
                                        : ""
                                }
                                onChange={event => setSelectedDate(event.target.value)}
                            >
                                <option value="" disabled>
                                    اختر يوماً متاحاً
                                </option>
                                {timings.map(item => {
                                    const key = dateKeyFromTiming(item);
                                    return key ? (
                                        <option key={key} value={key}>
                                            {item.date.readable}
                                        </option>
                                    ) : null;
                                })}
                            </select>
                            <div className="calendar-prayers">
                                {prayerEntries.map(item => (
                                    <div className="calendar-prayer" key={item.key}>
                                        <span>{item.name}</span>
                                        <strong>{formatTime(item.time)}</strong>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>
                )}

                {activeTab === "cities" && (
                    <section className="inner-page">
                        <span className="eyebrow">اختر موقعك</span>
                        <h1>المدينة</h1>
                        <p className="page-description">اختر مدينتك لعرض مواقيت الصلاة المحلية.</p>
                        <div className="city-panel">
                            <div className="search-box">
                                <MapPin size={18} />
                                <input
                                    value={citySearch}
                                    onChange={event => setCitySearch(event.target.value)}
                                    placeholder="ابحث عن مدينة..."
                                />
                            </div>
                            <div className="city-list">
                                {filteredCities.map(city => (
                                    <button
                                        key={city.id}
                                        className={`city-option ${city.id === cityId ? "selected" : ""}`}
                                        onClick={() => {
                                            setCityId(city.id);
                                            setSelectedDate(getMoroccoDate());
                                            setActiveTab("home");
                                        }}
                                    >
                                        <span className="city-option-icon"><Building2 size={17} /></span>
                                        <span>{city.ar || city.arabicCityName}</span>
                                        {city.id === cityId && <span className="selected-dot" />}
                                    </button>
                                ))}
                                {!filteredCities.length && <p className="empty-state">لم يتم العثور على مدينة.</p>}
                            </div>
                        </div>
                    </section>
                )}

                <footer className="source-note">
                    <Compass size={14} />
                    <span>مصدر المواقيت: وزارة الأوقاف والشؤون الإسلامية بالمغرب</span>
                </footer>
            </div>

            <nav className="bottom-nav" aria-label="التنقل الرئيسي">
                <button className={activeTab === "home" ? "active" : ""} onClick={() => setActiveTab("home")}>
                    <Home size={20} />
                    <span>الرئيسية</span>
                </button>
                <button className={activeTab === "calendar" ? "active" : ""} onClick={() => setActiveTab("calendar")}>
                    <CalendarDays size={20} />
                    <span>التقويم</span>
                </button>
                <button className={activeTab === "cities" ? "active" : ""} onClick={() => setActiveTab("cities")}>
                    <MapPin size={20} />
                    <span>المدينة</span>
                </button>
            </nav>
        </main>
    );
}
