const citySelect = document.getElementById("city-select");
const fetchButton = document.getElementById("fetch-times");
const resultBox = document.getElementById("api-result");
const statusBox = document.getElementById("playground-status");
const cityCount = document.getElementById("city-count");

function showJSON(data) {
    resultBox.textContent = JSON.stringify(data, null, 2);
}

async function loadCities() {
    try {
        const response = await fetch("/api/v1/available-cities");
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "تعذر تحميل المدن");
        }

        citySelect.innerHTML = "";

        for (const city of data.cities) {
            const option = document.createElement("option");
            option.value = city.id;
            option.textContent = city.arabicCityName;
            citySelect.appendChild(option);
        }

        cityCount.textContent = data.cities.length;
        statusBox.textContent = `تم تحميل ${data.cities.length} مدينة بنجاح`;

    } catch (error) {
        statusBox.textContent = "تعذر تحميل المدن. تحقق من اتصال الخادم.";
        showJSON({ error: error.message });
    }
}

async function loadPrayerTimes() {
    const cityId = citySelect.value;

    fetchButton.disabled = true;
    fetchButton.textContent = "جارٍ جلب البيانات...";
    statusBox.textContent = "يتم الاتصال بالخادم...";

    try {
        const response = await fetch(
            `/api/v1/prayer-times?cityId=${encodeURIComponent(cityId)}`
        );

        const data = await response.json();
        showJSON(data);

        if (!response.ok) {
            throw new Error(data.message || "Request failed");
        }

        statusBox.textContent = "تم جلب مواقيت الصلاة بنجاح ✓";

    } catch (error) {
        statusBox.textContent = `حدث خطأ: ${error.message}`;
    } finally {
        fetchButton.disabled = false;
        fetchButton.textContent = "جلب المواقيت";
    }
}

fetchButton.addEventListener("click", loadPrayerTimes);
loadCities();
