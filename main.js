document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const locationInput = document.getElementById('location-input');
  const searchBtn = document.getElementById('search-btn');
  const suggestionsBox = document.querySelector('.suggestions');
  const themeBtn = document.getElementById('theme-btn');
  const weatherVisualization = document.getElementById('weather-visualization');
  const forecastContainer = document.getElementById('forecast-container');

  // Chart elements
  const tempChartCtx = document
    .getElementById('temperature-chart')
    .getContext('2d');
  const precipChartCtx = document
    .getElementById('precipitation-chart')
    .getContext('2d');

  // Weather data
  let currentWeather = {};
  let forecastData = [];
  let hourlyData = [];

  // Theme management
  let darkMode = false;

  // Initialize the app
  init();

  function init() {
    // Set default location
    fetchWeatherData('New York');

    // Event listeners
    searchBtn.addEventListener('click', () => {
      if (locationInput.value.trim()) {
        fetchWeatherData(locationInput.value.trim());
      }
    });

    locationInput.addEventListener('keyup', (e) => {
      if (e.key === 'Enter' && locationInput.value.trim()) {
        fetchWeatherData(locationInput.value.trim());
      } else if (locationInput.value.length > 2) {
        fetchLocationSuggestions(locationInput.value);
      } else {
        suggestionsBox.style.display = 'none';
      }
    });

    themeBtn.addEventListener('click', toggleTheme);

    // Close suggestions when clicking outside
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.search-container')) {
        suggestionsBox.style.display = 'none';
      }
    });
  }

  async function fetchWeatherData(location) {
    try {
      // In a real app, you would use a weather API like OpenWeatherMap
      // This is a mock implementation for demonstration

      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Mock data - in a real app, replace with actual API call
      const mockWeatherData = {
        location: location,
        current: {
          temp: Math.floor(Math.random() * 30) + 60, // 60-90°F
          feels_like: Math.floor(Math.random() * 5) + 60,
          humidity: Math.floor(Math.random() * 50) + 30,
          wind_speed: Math.floor(Math.random() * 15) + 1,
          visibility: Math.floor(Math.random() * 5) + 5,
          description: ['Sunny', 'Cloudy', 'Rainy', 'Partly Cloudy'][
            Math.floor(Math.random() * 4)
          ],
          icon: ['fa-sun', 'fa-cloud', 'fa-cloud-rain', 'fa-cloud-sun'][
            Math.floor(Math.random() * 4)
          ],
        },
        forecast: Array(5)
          .fill()
          .map((_, i) => ({
            day: new Date(
              Date.now() + (i + 1) * 24 * 60 * 60 * 1000
            ).toLocaleDateString('en-US', { weekday: 'short' }),
            high: Math.floor(Math.random() * 15) + 70,
            low: Math.floor(Math.random() * 10) + 50,
            icon: ['fa-sun', 'fa-cloud', 'fa-cloud-rain', 'fa-cloud-sun'][
              Math.floor(Math.random() * 4)
            ],
            description: ['Sunny', 'Cloudy', 'Rainy', 'Partly Cloudy'][
              Math.floor(Math.random() * 4)
            ],
          })),
        hourly: Array(24)
          .fill()
          .map((_, i) => ({
            hour: `${i}:00`,
            temp: Math.floor(Math.random() * 15) + 60 + Math.sin(i / 4) * 10,
            precip: Math.max(
              0,
              Math.floor(Math.random() * 30) + Math.sin(i / 2) * 20
            ),
          })),
      };

      currentWeather = mockWeatherData.current;
      forecastData = mockWeatherData.forecast;
      hourlyData = mockWeatherData.hourly;

      updateUI(mockWeatherData);
      updateCharts();
      createWeatherAnimation(currentWeather.description);
    } catch (error) {
      console.error('Error fetching weather data:', error);
      alert('Failed to fetch weather data. Please try again.');
    }
  }

  async function fetchLocationSuggestions(query) {
    try {
      // Simulate API call for location suggestions
      await new Promise((resolve) => setTimeout(resolve, 300));

      // Mock suggestions
      const mockSuggestions = [
        `${query}, US`,
        `${query} City`,
        `${query} Village`,
        `${query} Town`,
        `New ${query}`,
      ];

      showSuggestions(mockSuggestions);
    } catch (error) {
      console.error('Error fetching suggestions:', error);
    }
  }

  function showSuggestions(suggestions) {
    suggestionsBox.innerHTML = '';

    suggestions.forEach((suggestion) => {
      const div = document.createElement('div');
      div.textContent = suggestion;
      div.addEventListener('click', () => {
        locationInput.value = suggestion;
        suggestionsBox.style.display = 'none';
        fetchWeatherData(suggestion);
      });
      suggestionsBox.appendChild(div);
    });

    suggestionsBox.style.display = 'block';
  }

  function updateUI(data) {
    // Update current weather
    document.getElementById('current-city').textContent = data.location;
    document.getElementById('current-date').textContent =
      new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      });

    document.getElementById('current-temp').textContent = data.current.temp;
    document.getElementById('weather-desc').textContent =
      data.current.description;
    document.getElementById('wind-speed').textContent = data.current.wind_speed;
    document.getElementById('humidity').textContent = data.current.humidity;
    document.getElementById('feels-like').textContent = data.current.feels_like;
    document.getElementById('visibility').textContent = data.current.visibility;

    const weatherIcon = document.getElementById('weather-icon');
    weatherIcon.innerHTML = `<i class="fas ${data.current.icon}"></i>`;

    // Update forecast
    forecastContainer.innerHTML = '';
    data.forecast.forEach((day) => {
      const forecastDay = document.createElement('div');
      forecastDay.className = 'forecast-day';
      forecastDay.innerHTML = `
                <h4>${day.day}</h4>
                <div class="forecast-icon"><i class="fas ${day.icon}"></i></div>
                <p>${day.description}</p>
                <div class="forecast-temp">
                    <span>H: ${day.high}°</span>
                    <span>L: ${day.low}°</span>
                </div>
            `;
      forecastContainer.appendChild(forecastDay);
    });
  }

  function updateCharts() {
    // Temperature chart
    if (window.tempChart) {
      window.tempChart.destroy();
    }

    window.tempChart = new Chart(tempChartCtx, {
      type: 'line',
      data: {
        labels: hourlyData.map((data) => data.hour),
        datasets: [
          {
            label: 'Temperature (°F)',
            data: hourlyData.map((data) => data.temp),
            borderColor: darkMode ? '#4895ef' : '#4361ee',
            backgroundColor: darkMode
              ? 'rgba(72, 149, 239, 0.1)'
              : 'rgba(67, 97, 238, 0.1)',
            tension: 0.4,
            fill: true,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'top',
            labels: {
              color: darkMode ? '#f8f9fa' : '#333',
            },
          },
        },
        scales: {
          x: {
            grid: {
              color: darkMode
                ? 'rgba(255, 255, 255, 0.1)'
                : 'rgba(0, 0, 0, 0.1)',
            },
            ticks: {
              color: darkMode ? '#f8f9fa' : '#333',
            },
          },
          y: {
            grid: {
              color: darkMode
                ? 'rgba(255, 255, 255, 0.1)'
                : 'rgba(0, 0, 0, 0.1)',
            },
            ticks: {
              color: darkMode ? '#f8f9fa' : '#333',
            },
          },
        },
      },
    });

    // Precipitation chart
    if (window.precipChart) {
      window.precipChart.destroy();
    }

    window.precipChart = new Chart(precipChartCtx, {
      type: 'bar',
      data: {
        labels: hourlyData.map((data) => data.hour),
        datasets: [
          {
            label: 'Precipitation Chance (%)',
            data: hourlyData.map((data) => data.precip),
            backgroundColor: darkMode
              ? 'rgba(72, 149, 239, 0.7)'
              : 'rgba(67, 97, 238, 0.7)',
            borderColor: darkMode ? '#4895ef' : '#4361ee',
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'top',
            labels: {
              color: darkMode ? '#f8f9fa' : '#333',
            },
          },
        },
        scales: {
          x: {
            grid: {
              color: darkMode
                ? 'rgba(255, 255, 255, 0.1)'
                : 'rgba(0, 0, 0, 0.1)',
            },
            ticks: {
              color: darkMode ? '#f8f9fa' : '#333',
            },
          },
          y: {
            beginAtZero: true,
            max: 100,
            grid: {
              color: darkMode
                ? 'rgba(255, 255, 255, 0.1)'
                : 'rgba(0, 0, 0, 0.1)',
            },
            ticks: {
              color: darkMode ? '#f8f9fa' : '#333',
            },
          },
        },
      },
    });
  }

  function createWeatherAnimation(weatherType) {
    weatherVisualization.innerHTML = '';

    // Create different animations based on weather type
    if (weatherType.toLowerCase().includes('rain')) {
      createRainAnimation();
    } else if (weatherType.toLowerCase().includes('cloud')) {
      createCloudAnimation();
    } else {
      createSunAnimation();
    }
  }

  function createRainAnimation() {
    for (let i = 0; i < 50; i++) {
      const drop = document.createElement('div');
      drop.className = 'rain-drop';
      drop.style.left = `${Math.random() * 100}%`;
      drop.style.animationDelay = `${Math.random() * 2}s`;
      drop.style.animationDuration = `${0.5 + Math.random() * 0.5}s`;
      weatherVisualization.appendChild(drop);
    }

    // Add CSS for rain animation
    const style = document.createElement('style');
    style.textContent = `
            .rain-drop {
                position: absolute;
                width: 2px;
                height: 15px;
                background: linear-gradient(to bottom, transparent, #4895ef);
                animation: fall linear infinite;
                top: -15px;
            }
            
            @keyframes fall {
                to {
                    transform: translateY(100vh);
                }
            }
        `;
    weatherVisualization.appendChild(style);
  }

  function createCloudAnimation() {
    // Cloud base
    const cloud = document.createElement('div');
    cloud.className = 'cloud';
    weatherVisualization.appendChild(cloud);

    // Add CSS for cloud animation
    const style = document.createElement('style');
    style.textContent = `
            .cloud {
                position: relative;
                width: 150px;
                height: 60px;
                background: ${darkMode ? '#6c757d' : '#dee2e6'};
                border-radius: 50px;
                animation: float 8s ease-in-out infinite;
            }
            
            .cloud:before, .cloud:after {
                content: '';
                position: absolute;
                background: ${darkMode ? '#6c757d' : '#dee2e6'};
                border-radius: 50%;
            }
            
            .cloud:before {
                width: 80px;
                height: 80px;
                top: -40px;
                left: 20px;
            }
            
            .cloud:after {
                width: 50px;
                height: 50px;
                top: -20px;
                right: 20px;
            }
            
            @keyframes float {
                0%, 100% { transform: translateY(0); }
                50% { transform: translateY(-20px); }
            }
        `;
    weatherVisualization.appendChild(style);
  }

  function createSunAnimation() {
    const sun = document.createElement('div');
    sun.className = 'sun';
    weatherVisualization.appendChild(sun);

    // Add rays
    for (let i = 0; i < 12; i++) {
      const ray = document.createElement('div');
      ray.className = 'sun-ray';
      ray.style.transform = `rotate(${i * 30}deg)`;
      sun.appendChild(ray);
    }

    // Add CSS for sun animation
    const style = document.createElement('style');
    style.textContent = `
            .sun {
                position: relative;
                width: 80px;
                height: 80px;
                background: #ffd700;
                border-radius: 50%;
                box-shadow: 0 0 30px #ffd700;
                animation: pulse 3s ease-in-out infinite;
            }
            
            .sun-ray {
                position: absolute;
                width: 100px;
                height: 5px;
                background: #ffd700;
                top: 50%;
                left: 50%;
                transform-origin: left center;
                border-radius: 5px;
            }
            
            @keyframes pulse {
                0%, 100% { transform: scale(1); }
                50% { transform: scale(1.05); }
            }
        `;
    weatherVisualization.appendChild(style);
  }

  function toggleTheme() {
    darkMode = !darkMode;
    document.documentElement.setAttribute(
      'data-theme',
      darkMode ? 'dark' : 'light'
    );

    // Update theme button icon
    themeBtn.innerHTML = darkMode
      ? '<i class="fas fa-sun"></i>'
      : '<i class="fas fa-moon"></i>';

    // Update charts
    updateCharts();

    // Recreate weather animation with new theme colors
    createWeatherAnimation(currentWeather.description);
  }
});
