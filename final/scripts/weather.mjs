const LAT = -31.6333;
const LON = -60.7000;
const API_KEY = '78b6ca6d467396fb07d9a5789bea60f2';

const CURRENT_URL = `https://api.openweathermap.org/data/2.5/weather?lat=${LAT}&lon=${LON}&units=metric&appid=${API_KEY}`;
const FORECAST_URL = `https://api.openweathermap.org/data/2.5/forecast?lat=${LAT}&lon=${LON}&units=metric&appid=${API_KEY}`;

function getGrillAdvice(windKmh, conditionId) {
    const hasRain = conditionId >= 200 && conditionId < 623;
    if (hasRain) {
        return 'Rain or storm cells nearby — fire up the covered quincho grill.';
    }
    if (windKmh >= 24) {
        return `Gusty wind (${windKmh} km/h) — shield the firebox and bank coals tight.`;
    }
    return `Ideal ember conditions (${windKmh} km/h breeze) — steady quebracho burn.`;
}

function capitalizeText(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
}

function formatDayName(unixTimestamp) {
    const date = new Date(unixTimestamp * 1000);
    return date.toLocaleDateString('en-US', { weekday: 'short' });
}

export async function initWeatherWidget() {
    const container = document.querySelector('#weather-widget');
    if (!container) {
        return;
    }

    try {
        const [currentResponse, forecastResponse] = await Promise.all([
            fetch(CURRENT_URL),
            fetch(FORECAST_URL)
        ]);

        if (!currentResponse.ok || !forecastResponse.ok) {
            throw new Error('Unable to retrieve OpenWeatherMap data for Santa Fe.');
        }

        const currentData = await currentResponse.json();
        const forecastData = await forecastResponse.json();

        const temp = Math.round(currentData.main.temp);
        const humidity = currentData.main.humidity;
        const windKmh = Math.round(currentData.wind.speed * 3.6);
        const condition = currentData.weather[0];
        const iconSrc = `https://openweathermap.org/img/wn/${condition.icon}@2x.png`;
        const description = capitalizeText(condition.description);
        const advice = getGrillAdvice(windKmh, condition.id);

        const threeDayForecast = forecastData.list
            .filter((entry) => entry.dt_txt.includes('12:00:00'))
            .slice(0, 3);

        const forecastMarkup = threeDayForecast
            .map((day) => {
                const dayTemp = Math.round(day.main.temp);
                const dayIcon = `https://openweathermap.org/img/wn/${day.weather[0].icon}.png`;
                const dayDesc = capitalizeText(day.weather[0].description);
                return `
                    <div class="forecast-day">
                        <strong>${formatDayName(day.dt)}</strong>
                        <img src="${dayIcon}" alt="${dayDesc}" width="32" height="32" loading="lazy">
                        <span>${dayTemp}°C</span>
                    </div>
                `;
            })
            .join('');

        container.innerHTML = `
            <div class="weather-current">
                <div class="weather-main-reading">
                    <img class="weather-icon" src="${iconSrc}" alt="${description}" width="48" height="48">
                    <span class="weather-temp">${temp}°C</span>
                </div>
                <div class="weather-meta">
                    <strong>${description}</strong>
                    <span>Humidity ${humidity}% &bull; Wind ${windKmh} km/h</span>
                </div>
            </div>
            <p class="weather-verdict">${advice}</p>
            <div class="forecast-strip">${forecastMarkup}</div>
        `;
    } catch (error) {
        console.error('Santa Fe weather fetch error:', error);
        container.innerHTML = `
            <p class="weather-verdict">Live OpenWeatherMap forecast unavailable. Check lagoon wind direction before lighting the quebracho.</p>
        `;
    }
}