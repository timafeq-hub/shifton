/* =====================================
   ShiftOn FandomFest 2025 - Maps Integration
   Yandex Maps Integration with Gothic Styling
   ===================================== */

const YandexMaps = {
  map: null,
  initialized: false,

  init() {
    this.setupMapContainers();
    this.loadYandexMapsAPI();
  },

  setupMapContainers() {
    document.querySelectorAll('.yandex-map').forEach(container => {
      // Add loading state
      container.innerHTML = `
        <div class="map-loading">
          <div class="gothic-spinner"></div>
          <p>Загружаем карту...</p>
        </div>
      `;
    });
  },

  async loadYandexMapsAPI() {
    return new Promise((resolve, reject) => {
      // Check if Yandex Maps API is already loaded
      if (window.ymaps) {
        this.initializeMaps();
        resolve();
        return;
      }

      // Create script element
      const script = document.createElement('script');
      script.src = 'https://api-maps.yandex.ru/2.1/?lang=ru_RU&apikey=YOUR_API_KEY';
      script.async = true;

      script.onload = () => {
        ymaps.ready(() => {
          this.initialized = true;
          this.initializeMaps();
          resolve();
        });
      };

      script.onerror = () => {
        this.showMapError();
        reject(new Error('Failed to load Yandex Maps API'));
      };

      document.head.appendChild(script);
    });
  },

  initializeMaps() {
    document.querySelectorAll('.yandex-map').forEach((container, index) => {
      this.createMap(container, index);
    });
  },

  createMap(container, index) {
    const mapData = {
      // Aura Club coordinates (mock data)
      center: [39.2003, 51.6720], // Voronezh coordinates
      zoom: 16,
      controls: ['zoomControl', 'fullscreenControl', 'routeButtonControl'],
      markers: [
        {
          coords: [39.2003, 51.6720],
          title: 'Клуб Aura',
          description: 'Место проведения ShiftOn FandomFest 2025',
          preset: 'islands#redIcon'
        }
      ]
    };

    try {
      this.map = new ymaps.Map(container, {
        center: mapData.center,
        zoom: mapData.zoom,
        controls: mapData.controls
      });

      // Apply dark theme
      this.applyGothicTheme();

      // Add markers
      mapData.markers.forEach(markerData => {
        this.addMarker(markerData);
      });

      // Add custom controls
      this.addCustomControls();

      container.classList.add('map-loaded');
      this.removeLoadingState(container);

    } catch (error) {
      console.error('Map initialization failed:', error);
      this.showMapError(container);
    }
  },

  applyGothicTheme() {
    if (!this.map) return;

    // Apply dark theme to the map
    this.map.options.set({
      theme: 'dark',
      suppressMapOpenBlock: true
    });

    // Custom map styles (if supported)
    const customStyle = [
      {
        "tags": "country",
        "elements": "geometry.fill",
        "stylers": [{"color": "#1a1918"}]
      },
      {
        "tags": "administrative",
        "elements": "geometry.stroke",
        "stylers": [{"color": "#c72c48"}, {"opacity": 0.5}]
      },
      {
        "tags": "district",
        "elements": "geometry.fill",
        "stylers": [{"color": "#0d0b0a"}]
      },
      {
        "tags": "water",
        "elements": "geometry.fill",
        "stylers": [{"color": "#2e003e"}]
      },
      {
        "tags": "road",
        "elements": "geometry.fill",
        "stylers": [{"color": "#4a0d5a"}]
      },
      {
        "tags": "building",
        "elements": "geometry.fill",
        "stylers": [{"color": "#1a1918"}]
      }
    ];

    // Apply custom styles if API supports it
    if (this.map.options.set) {
      this.map.options.set('customization', customStyle);
    }
  },

  addMarker(markerData) {
    if (!this.map) return;

    const placemark = new ymaps.Placemark(markerData.coords, {
      balloonContentHeader: markerData.title,
      balloonContentBody: markerData.description,
      balloonContentFooter: `
        <div class="map-balloon-footer">
          <a href="#" class="btn btn-primary btn-small route-btn" 
             data-coords="${markerData.coords.join(',')}">
            Построить маршрут
          </a>
        </div>
      `,
      hintContent: markerData.title
    }, {
      preset: markerData.preset || 'islands#redIcon',
      iconColor: '#c72c48'
    });

    // Custom balloon template
    const balloonLayout = ymaps.templateLayoutFactory.createClass(`
      <div class="gothic-balloon">
        <div class="balloon-header">
          <h3>$[properties.balloonContentHeader]</h3>
          <button class="balloon-close">×</button>
        </div>
        <div class="balloon-body">
          $[properties.balloonContentBody]
        </div>
        <div class="balloon-footer">
          $[properties.balloonContentFooter]
        </div>
      </div>
    `, {
      build: function () {
        balloonLayout.superclass.build.call(this);
        
        // Handle close button
        this.getParentElement().querySelector('.balloon-close')
          .addEventListener('click', () => {
            placemark.balloon.close();
          });

        // Handle route button
        const routeBtn = this.getParentElement().querySelector('.route-btn');
        if (routeBtn) {
          routeBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const coords = e.target.dataset.coords.split(',').map(Number);
            YandexMaps.buildRoute(coords);
          });
        }
      },
      clear: function () {
        balloonLayout.superclass.clear.call(this);
      }
    });

    placemark.options.set('balloonLayout', balloonLayout);
    this.map.geoObjects.add(placemark);
  },

  addCustomControls() {
    if (!this.map) return;

    // Festival info control
    const festivalInfoControl = new ymaps.control.Button({
      data: {
        content: '<span class="festival-icon">🎭</span>',
        title: 'Информация о фестивале'
      },
      options: {
        selectOnClick: false,
        maxWidth: 50
      }
    });

    festivalInfoControl.events.add('click', () => {
      this.showFestivalInfo();
    });

    this.map.controls.add(festivalInfoControl, { float: 'left' });

    // Transport control
    const transportControl = new ymaps.control.Button({
      data: {
        content: '<span class="transport-icon">🚌</span>',
        title: 'Общественный транспорт'
      },
      options: {
        selectOnClick: false,
        maxWidth: 50
      }
    });

    transportControl.events.add('click', () => {
      this.showTransportInfo();
    });

    this.map.controls.add(transportControl, { float: 'left' });

    // Hotels control
    const hotelsControl = new ymaps.control.Button({
      data: {
        content: '<span class="hotels-icon">🏨</span>',
        title: 'Отели рядом'
      },
      options: {
        selectOnClick: false,
        maxWidth: 50
      }
    });

    hotelsControl.events.add('click', () => {
      this.showNearbyHotels();
    });

    this.map.controls.add(hotelsControl, { float: 'left' });
  },

  async buildRoute(destination) {
    if (!navigator.geolocation) {
      alert('Геолокация не поддерживается вашим браузером');
      return;
    }

    try {
      const position = await this.getCurrentPosition();
      const userCoords = [position.coords.longitude, position.coords.latitude];

      // Create route
      const multiRoute = new ymaps.multiRouter.MultiRoute({
        referencePoints: [userCoords, destination],
        params: {
          routingMode: 'pedestrian' // or 'auto' for car routes
        }
      }, {
        boundsAutoApply: true,
        routeActiveStrokeColor: '#c72c48',
        routeActiveStrokeWidth: 4,
        routeStrokeColor: '#d4af37',
        routeStrokeWidth: 2,
        wayPointIconFillColor: '#c72c48',
        wayPointIconStrokeColor: '#ffffff'
      });

      this.map.geoObjects.add(multiRoute);

      // Show route info
      multiRoute.events.add('boundschange', () => {
        const routes = multiRoute.getRoutes();
        if (routes.getLength() > 0) {
          const route = routes.get(0);
          const distance = route.properties.get('distance');
          const duration = route.properties.get('duration');
          
          this.showRouteInfo({
            distance: this.formatDistance(distance),
            duration: this.formatDuration(duration)
          });
        }
      });

    } catch (error) {
      console.error('Route building failed:', error);
      alert('Не удалось построить маршрут');
    }
  },

  getCurrentPosition() {
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000
      });
    });
  },

  formatDistance(meters) {
    if (meters < 1000) {
      return `${Math.round(meters)} м`;
    } else {
      return `${(meters / 1000).toFixed(1)} км`;
    }
  },

  formatDuration(seconds) {
    const minutes = Math.round(seconds / 60);
    if (minutes < 60) {
      return `${minutes} мин`;
    } else {
      const hours = Math.floor(minutes / 60);
      const remainingMinutes = minutes % 60;
      return `${hours} ч ${remainingMinutes} мин`;
    }
  },

  showFestivalInfo() {
    const modal = Modal.createModal('festival-location-info', 'Информация о локации', `
      <div class="location-info">
        <div class="location-details">
          <h3>Клуб Aura</h3>
          <p><strong>Адрес:</strong> г. Воронеж, ул. Примерная, 123</p>
          <p><strong>Телефон:</strong> +7 (473) 123-45-67</p>
          <p><strong>Время работы:</strong> 12:00 - 22:00</p>
        </div>
        
        <div class="location-features">
          <h4>Особенности локации:</h4>
          <ul>
            <li>Профессиональная сцена с подсветкой</li>
            <li>Отдельные зоны для переодевания</li>
            <li>VIP-лаунж для особых гостей</li>
            <li>Фуд-корт с готическим меню</li>
            <li>Парковка для автомобилей</li>
          </ul>
        </div>

        <div class="location-photos">
          <h4>Фотографии клуба:</h4>
          <div class="photos-grid">
            <img src="/images/venue/aura-1.jpg" alt="Главный зал" data-gallery="venue">
            <img src="/images/venue/aura-2.jpg" alt="VIP-зона" data-gallery="venue">
            <img src="/images/venue/aura-3.jpg" alt="Сцена" data-gallery="venue">
          </div>
        </div>
      </div>
    `);

    Modal.open('festival-location-info');
  },

  showTransportInfo() {
    const modal = Modal.createModal('transport-info', 'Как добраться', `
      <div class="transport-info">
        <div class="transport-section">
          <h3>🚌 Общественный транспорт</h3>
          <div class="transport-routes">
            <div class="route-card">
              <h4>Автобусы</h4>
              <p>№3, 7, 12, 16 до остановки "Площадь Искусств"</p>
              <p>Время в пути: ~25 минут от центра</p>
            </div>
            <div class="route-card">
              <h4>Маршрутки</h4>
              <p>№01 до остановки "Клуб Aura"</p>
              <p>Время в пути: ~20 минут от центра</p>
            </div>
          </div>
        </div>

        <div class="transport-section">
          <h3>🚗 На автомобиле</h3>
          <p>Платная парковка: 150 ₽/день</p>
          <p>Бесплатная парковка в радиусе 300м</p>
          <button class="btn btn-outline" onclick="YandexMaps.buildRoute([39.2003, 51.6720])">
            Построить маршрут на авто
          </button>
        </div>

        <div class="transport-section">
          <h3>🚶 Пешком</h3>
          <p>От центрального ж/д вокзала: 2,5 км (30 минут)</p>
          <p>От автовокзала: 3,1 км (35 минут)</p>
          <button class="btn btn-outline" onclick="YandexMaps.buildRoute([39.2003, 51.6720])">
            Построить пешеходный маршрут
          </button>
        </div>
      </div>
    `);

    Modal.open('transport-info');
  },

  showNearbyHotels() {
    const modal = Modal.createModal('nearby-hotels', 'Отели рядом', `
      <div class="hotels-info">
        <div class="hotels-list">
          <div class="hotel-card">
            <img src="/images/hotels/hotel-1.jpg" alt="Отель Готика">
            <div class="hotel-details">
              <h4>Отель "Готика"</h4>
              <p>⭐⭐⭐⭐ • 500м от клуба</p>
              <p>от 3,500 ₽/ночь</p>
              <p>Стилизованные номера в готическом стиле</p>
            </div>
          </div>

          <div class="hotel-card">
            <img src="/images/hotels/hotel-2.jpg" alt="Хостел Фэндом">
            <div class="hotel-details">
              <h4>Хостел "Фэндом"</h4>
              <p>⭐⭐⭐ • 800м от клуба</p>
              <p>от 1,200 ₽/ночь</p>
              <p>Бюджетное размещение для фанатов</p>
            </div>
          </div>

          <div class="hotel-card">
            <img src="/images/hotels/hotel-3.jpg" alt="Гранд Отель">
            <div class="hotel-details">
              <h4>Гранд Отель "Элегант"</h4>
              <p>⭐⭐⭐⭐⭐ • 1,2км от клуба</p>
              <p>от 6,800 ₽/ночь</p>
              <p>Роскошные номера класса люкс</p>
            </div>
          </div>
        </div>

        <div class="booking-notice">
          <p><strong>Совет:</strong> Бронируйте номера заранее. В дни фестиваля спрос повышен!</p>
          <p>Участники с VIP-билетами получают скидку 15% в партнёрских отелях.</p>
        </div>
      </div>
    `);

    Modal.open('nearby-hotels');
  },

  showRouteInfo(routeData) {
    const routeInfo = document.createElement('div');
    routeInfo.className = 'route-info-popup';
    routeInfo.innerHTML = `
      <div class="route-info-content">
        <h4>Маршрут построен</h4>
        <p><strong>Расстояние:</strong> ${routeData.distance}</p>
        <p><strong>Время в пути:</strong> ${routeData.duration}</p>
        <button class="btn btn-primary btn-small" onclick="this.parentElement.parentElement.remove()">
          ОК
        </button>
      </div>
    `;

    document.body.appendChild(routeInfo);

    // Auto-remove after 5 seconds
    setTimeout(() => {
      if (routeInfo.parentElement) {
        routeInfo.remove();
      }
    }, 5000);
  },

  removeLoadingState(container) {
    const loadingElement = container.querySelector('.map-loading');
    if (loadingElement) {
      loadingElement.remove();
    }
  },

  showMapError(container = null) {
    const errorHTML = `
      <div class="map-error">
        <div class="error-icon">⚠️</div>
        <h3>Ошибка загрузки карты</h3>
        <p>Не удалось загрузить интерактивную карту</p>
        <div class="error-actions">
          <button class="btn btn-outline" onclick="location.reload()">
            Перезагрузить страницу
          </button>
          <a href="https://yandex.ru/maps/?ll=39.2003,51.6720&z=16" 
             target="_blank" class="btn btn-primary">
            Открыть в Яндекс.Картах
          </a>
        </div>
      </div>
    `;

    if (container) {
      container.innerHTML = errorHTML;
    } else {
      document.querySelectorAll('.yandex-map').forEach(mapContainer => {
        mapContainer.innerHTML = errorHTML;
      });
    }
  },

  // Static map fallback
  createStaticMap(container) {
    const staticMapUrl = `https://static-maps.yandex.ru/1.x/?ll=39.2003,51.6720&size=600,400&z=16&l=map&pt=39.2003,51.6720,pm2rdm~Клуб Aura`;
    
    container.innerHTML = `
      <div class="static-map-container">
        <img src="${staticMapUrl}" alt="Карта расположения клуба Aura" class="static-map">
        <div class="static-map-overlay">
          <h3>Клуб Aura</h3>
          <p>г. Воронеж, ул. Примерная, 123</p>
          <a href="https://yandex.ru/maps/?ll=39.2003,51.6720&z=16" 
             target="_blank" class="btn btn-primary">
            Открыть в Яндекс.Картах
          </a>
        </div>
      </div>
    `;
  }
};

// Export for use in main.js
window.YandexMaps = YandexMaps;