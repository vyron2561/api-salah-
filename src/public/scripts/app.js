const citySelect = document.getElementById("city-select");
const daySelect = document.getElementById("day-select");
const fetchButton = document.getElementById("fetch-times");
const resultBox = document.getElementById("prayer-result");
const statusBox = document.getElementById("playground-status");

let currentPrayerData = null;

const prayerInfo = [
    { key: "fajr", name: "الفجر", icon: "☀", subtitle: "بداية اليوم" },
    { key: "sunrise", name: "الشروق", icon: "↗", subtitle: "طلوع الشمس" },
    { key: "dhuhr", name: "الظهر", icon: "☼", subtitle: "منتصف النهار" },
    { key: "asr", name: "العصر", icon: "◷", subtitle: "صلاة العصر" },
    { key: "maghrib", name: "المغرب", icon: "☾", subtitle: "غروب الشمس" },
    { key: "ishaa", name: "العشاء", icon: "✦", subtitle: "صلاة العشاء" }
];

function setStatus(message, type = "") {
    statusBox.textContent = message;
    statusBox.className = `prayer-status ${type}`;
}

function renderError(message) {
    resultBox.innerHTML = `
      <div class="prayer-empty error-state">
        <span class="empty-icon">!</span>
        <h3>تعذر تحميل المواقيت</h3>
        <p>${escapeHTML(message)}</p>
      </div>
    `;
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function formatHijri(hijri) {
    if (!hijri || !hijri.day || !hijri.month || !hijri.year) {
        return "التاريخ الهجري غير متوفر";
    }
    return `${hijri.day} ${hijri.month} ${hijri.year} هـ`;
}

function renderSelectedDay() {
    if (!currentPrayerData) return;

    const index = Number(daySelect.value);
    const item = currentPrayerData.data.timings[index];

    if (!item) return;

    const prayers = item.prayers;
    const keys = prayerInfo.map(p => p.key);

    const now = new Date();
    const todayString = [
        now.getUTCFullYear(),
        String(now.getUTCMonth() + 1).padStart(2, "0"),
        String(now.getUTCDate()).padStart(2, "0")
    ].join("-");

    const selectedDate = item.date.formatedDate;
    const dateParts = selectedDate.match(/^(\d+)-([a-z]+)-(\d+)$/i);
    let isToday = false;

    if (dateParts) {
        const months = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];
        const monthNumber = months.indexOf(dateParts[2].toLowerCase()) + 1;
        if (monthNumber > 0) {
            const iso = `${dateParts[3]}-${String(monthNumber).padStart(2,"0")}-${String(dateParts[1]).padStart(2,"0")}`;
            isToday = iso === todayString;
        }
    }

    // تحديد الصلاة القادمة حسب التوقيت المحلي المعروض على الجهاز.
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    let nextPrayer = null;

    if (isToday) {
        for (const key of keys) {
            const value = prayers[key];
            if (!value) continue;
            const [hours, minutes] = value.split(":").map(Number);
            if (hours * 60 + minutes > currentMinutes) {
                nextPrayer = key;
                break;
            }
        }
    }

    const cards = prayerInfo.map(prayer => {
        const isNext = prayer.key === nextPrayer;
        return `
          <article class="prayer-time-card ${isNext ? "next-prayer" : ""}">
            <div class="prayer-card-top">
              <span class="prayer-icon">${prayer.icon}</span>
              ${isNext ? '<span class="next-badge">الصلاة القادمة</span>' : ""}
            </div>
            <div class="prayer-name">${prayer.name}</div>
            <div class="prayer-time">${escapeHTML(prayers[prayer.key] || "--:--")}</div>
            <div class="prayer-subtitle">${prayer.subtitle}</div>
          </article>
        `;
    }).join("");

    const cityName = currentPrayerData.data.city.ar || "المدينة";
    const coverage = currentPrayerData.coverage || {};
    const monthNames = [
        "يناير","فبراير","مارس","أبريل","ماي","يونيو",
        "يوليوز","غشت","شتنبر","أكتوبر","نونبر","دجنبر"
    ];

    const monthLabel = monthNames[(coverage.month || 1) - 1] || "";

    resultBox.innerHTML = `
      <div class="prayer-dashboard">
        <div class="prayer-location">
          <div class="location-symbol">⌖</div>
          <div>
            <span class="location-caption">مواقيت الصلاة في</span>
            <h3>${escapeHTML(cityName)}</h3>
          </div>
          <div class="location-month">
            <span>${escapeHTML(monthLabel)} ${escapeHTML(coverage.year || "")}</span>
            <small>${isToday ? "تاريخ اليوم" : "اليوم المختار"}</small>
          </div>
        </div>

        <div class="selected-date">
          <div>
            <span class="date-label">التاريخ الميلادي</span>
            <strong>${escapeHTML(item.date.readable)}</strong>
          </div>
          <div class="date-divider"></div>
          <div>
            <span class="date-label">التاريخ الهجري</span>
            <strong>${escapeHTML(formatHijri(item.date.hijri))}</strong>
          </div>
        </div>

        <div class="prayer-grid">
          ${cards}
        </div>

        <div class="prayer-footer">
          <span><i class="source-dot"></i> المصدر: وزارة الأوقاف والشؤون الإسلامية</span>
          <span>التوقيت: ${escapeHTML(coverage.timezone || "GMT")}</span>
        </div>
      </div>
    `;
}

function populateDays(timings) {
    daySelect.innerHTML = "";

    timings.forEach((item, index) => {
        const option = document.createElement("option");
        option.value = String(index);
        option.textContent = item.date.readable;
        daySelect.appendChild(option);
    });

    daySelect.disabled = timings.length === 0;

    // اختيار تاريخ اليوم إن كان ضمن البيانات، وإلا أول يوم متوفر.
    const now = new Date();
    const today = [
        now.getUTCFullYear(),
        String(now.getUTCMonth() + 1).padStart(2, "0"),
        String(now.getUTCDate()).padStart(2, "0")
    ].join("-");

    const months = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];

    const todayIndex = timings.findIndex(item => {
        const parts = item.date.formatedDate.match(/^(\d+)-([a-z]+)-(\d+)$/i);
        if (!parts) return false;
        const month = months.indexOf(parts[2].toLowerCase()) + 1;
        if (!month) return false;
        const iso = `${parts[3]}-${String(month).padStart(2,"0")}-${String(parts[1]).padStart(2,"0")}`;
        return iso === today;
    });

    daySelect.value = String(todayIndex >= 0 ? todayIndex : 0);
}

async function loadCities() {
    try {
        const response = await fetch("/api/v1/available-cities");
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "تعذر تحميل المدن");
        }

        citySelect.innerHTML = "";

        data.cities.forEach(city => {
            const option = document.createElement("option");
            option.value = city.id;
            option.textContent = city.arabicCityName;
            citySelect.appendChild(option);
        });

        // اختيار أكادير تلقائياً إن كانت موجودة.
        const agadir = data.cities.find(city => city.id === 117);
        if (agadir) citySelect.value = "117";

        setStatus(`تم تحميل ${data.cities.length} مدينة من البيانات الرسمية`, "success");
        await loadPrayerTimes();

    } catch (error) {
        setStatus("تعذر تحميل قائمة المدن", "error");
        renderError(error.message);
    }
}

async function loadPrayerTimes() {
    fetchButton.disabled = true;
    fetchButton.textContent = "جارٍ التحميل...";

    setStatus("جارٍ جلب مواقيت الصلاة...", "loading");

    try {
        const response = await fetch(
            `/api/v1/prayer-times?cityId=${encodeURIComponent(citySelect.value)}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "تعذر جلب المواقيت");
        }

        if (!data.data || !Array.isArray(data.data.timings) || !data.data.timings.length) {
            throw new Error("لا توجد مواقيت متاحة لهذه المدينة.");
        }

        currentPrayerData = data;
        populateDays(data.data.timings);
        renderSelectedDay();

        setStatus("تم تحديث مواقيت الصلاة بنجاح", "success");

    } catch (error) {
        currentPrayerData = null;
        renderError(error.message);
        setStatus(error.message, "error");
    } finally {
        fetchButton.disabled = false;
        fetchButton.textContent = "تحديث المواقيت";
    }
}

fetchButton.addEventListener("click", loadPrayerTimes);

citySelect.addEventListener("change", loadPrayerTimes);

daySelect.addEventListener("change", renderSelectedDay);

loadCities();
