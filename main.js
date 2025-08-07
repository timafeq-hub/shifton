/* =====================================
   ShiftOn FandomFest 2025 - Main JavaScript
   Gothic Anime Festival Interactive Features
   ===================================== */

// Utility Functions
const Utils = {
  // Debounce function for performance optimization
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },

  // Throttle function for scroll events
  throttle(func, limit) {
    let inThrottle;
    return function executedFunction(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  },

  // Check if element is in viewport
  isInViewport(element) {
    const rect = element.getBoundingClientRect();
    return (
      rect.top >= 0 &&
      rect.left >= 0 &&
      rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
      rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
  },

  // Smooth scroll to element
  scrollTo(element, offset = 80) {
    const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
    const offsetPosition = elementPosition - offset;

    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth'
    });
  },

  // Format number with leading zeros
  padNumber(num, size = 2) {
    return num.toString().padStart(size, '0');
  },

  // Generate unique ID
  generateId() {
    return `id_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  },

  // Check if device is mobile
  isMobile() {
    return window.innerWidth <= 768;
  },

  // Get cookie value
  getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
  },

  // Set cookie
  setCookie(name, value, days = 30) {
    const expires = new Date();
    expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
    document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/`;
  }
};

// Gothic Animation Controller
const GothicAnimations = {
  init() {
    this.setupParticleBackground();
    this.initScrollAnimations();
    this.setupGlitchEffect();
  },

  setupParticleBackground() {
    const heroSection = document.querySelector('.hero');
    if (!heroSection) return;

    const particlesContainer = document.createElement('div');
    particlesContainer.className = 'particles-background';
    heroSection.appendChild(particlesContainer);

    // Create particles
    for (let i = 0; i < 20; i++) {
      setTimeout(() => {
        this.createParticle(particlesContainer);
      }, i * 200);
    }

    // Continuously create new particles
    setInterval(() => {
      if (!Utils.isMobile()) {
        this.createParticle(particlesContainer);
      }
    }, 1000);
  },

  createParticle(container) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    
    const size = Math.random() * 4 + 2;
    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.animationDuration = `${Math.random() * 8 + 6}s`;
    particle.style.animationDelay = `${Math.random() * 2}s`;

    container.appendChild(particle);

    // Remove particle after animation
    setTimeout(() => {
      if (particle.parentNode) {
        particle.parentNode.removeChild(particle);
      }
    }, 12000);
  },

  initScrollAnimations() {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, observerOptions);

    // Observe elements with scroll animations
    document.querySelectorAll('.scroll-fade, .timeline-slot, .card').forEach(el => {
      observer.observe(el);
    });
  },

  setupGlitchEffect() {
    const glitchElements = document.querySelectorAll('.glitch-text');
    glitchElements.forEach(el => {
      if (!el.dataset.text) {
        el.dataset.text = el.textContent;
      }
      
      // Random glitch activation
      setInterval(() => {
        if (Math.random() < 0.1) {
          el.classList.add('active');
          setTimeout(() => {
            el.classList.remove('active');
          }, 500);
        }
      }, 3000);
    });
  }
};

// Navigation Controller
const Navigation = {
  init() {
    this.setupMobileMenu();
    this.setupStickyHeader();
    this.setupSmoothScrolling();
    this.setupActiveLinks();
  },

  setupMobileMenu() {
    const toggle = document.querySelector('.navbar-toggle');
    const menu = document.querySelector('.navbar-menu');
    const overlay = document.createElement('div');
    overlay.className = 'mobile-overlay';
    document.body.appendChild(overlay);

    if (!toggle || !menu) return;

    toggle.addEventListener('click', () => {
      const isExpanded = toggle.getAttribute('aria-expanded') === 'true';
      
      toggle.setAttribute('aria-expanded', !isExpanded);
      menu.classList.toggle('active');
      overlay.classList.toggle('active');
      document.body.classList.toggle('menu-open');

      // Animate hamburger
      toggle.classList.toggle('active');
    });

    // Close menu on overlay click
    overlay.addEventListener('click', () => {
      this.closeMobileMenu();
    });

    // Close menu on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.closeMobileMenu();
      }
    });

    // Close menu on link click (mobile)
    menu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        if (Utils.isMobile()) {
          this.closeMobileMenu();
        }
      });
    });
  },

  closeMobileMenu() {
    const toggle = document.querySelector('.navbar-toggle');
    const menu = document.querySelector('.navbar-menu');
    const overlay = document.querySelector('.mobile-overlay');

    toggle.setAttribute('aria-expanded', 'false');
    menu.classList.remove('active');
    overlay.classList.remove('active');
    document.body.classList.remove('menu-open');
    toggle.classList.remove('active');
  },

  setupStickyHeader() {
    const header = document.querySelector('.header');
    if (!header) return;

    let lastScrollTop = 0;
    const scrollThreshold = 100;

    const handleScroll = Utils.throttle(() => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      
      if (scrollTop > scrollThreshold) {
        header.classList.add('scrolled');
        
        // Hide header on scroll down, show on scroll up
        if (scrollTop > lastScrollTop && scrollTop > 200) {
          header.classList.add('hidden');
        } else {
          header.classList.remove('hidden');
        }
      } else {
        header.classList.remove('scrolled', 'hidden');
      }
      
      lastScrollTop = scrollTop;
    }, 10);

    window.addEventListener('scroll', handleScroll);
  },

  setupSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', (e) => {
        const targetId = link.getAttribute('href');
        if (targetId === '#') return;
        
        const target = document.querySelector(targetId);
        if (target) {
          e.preventDefault();
          Utils.scrollTo(target);
        }
      });
    });
  },

  setupActiveLinks() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link[href^="#"]');

    if (sections.length === 0 || navLinks.length === 0) return;

    const observerOptions = {
      threshold: 0.3,
      rootMargin: '-80px 0px -80px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${entry.target.id}`) {
              link.classList.add('active');
            }
          });
        }
      });
    }, observerOptions);

    sections.forEach(section => observer.observe(section));
  }
};

// Countdown Timer
const CountdownTimer = {
  init() {
    this.targetDate = new Date('2025-10-26T12:00:00+03:00');
    this.elements = {
      days: document.querySelector('[data-countdown="days"]'),
      hours: document.querySelector('[data-countdown="hours"]'),
      minutes: document.querySelector('[data-countdown="minutes"]'),
      seconds: document.querySelector('[data-countdown="seconds"]')
    };

    if (Object.values(this.elements).some(el => !el)) return;

    this.updateTimer();
    this.interval = setInterval(() => this.updateTimer(), 1000);
  },

  updateTimer() {
    const now = new Date().getTime();
    const distance = this.targetDate.getTime() - now;

    if (distance < 0) {
      this.handleExpired();
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    this.updateElement(this.elements.days, days);
    this.updateElement(this.elements.hours, hours);
    this.updateElement(this.elements.minutes, minutes);
    this.updateElement(this.elements.seconds, seconds);
  },

  updateElement(element, value) {
    if (element && element.textContent !== value.toString()) {
      element.textContent = Utils.padNumber(value);
      element.closest('.countdown-item').classList.add('updated');
      setTimeout(() => {
        element.closest('.countdown-item').classList.remove('updated');
      }, 300);
    }
  },

  handleExpired() {
    clearInterval(this.interval);
    Object.values(this.elements).forEach(el => {
      if (el) el.textContent = '00';
    });
    
    const countdownContainer = document.querySelector('.countdown-timer');
    if (countdownContainer) {
      countdownContainer.innerHTML = `
        <div class="countdown-expired">
          <h3>Фестиваль начался!</h3>
          <p>Добро пожаловать на Балл Сатаны</p>
        </div>
      `;
    }
  }
};

// Modal System
const Modal = {
  init() {
    this.setupModalTriggers();
    this.setupModalClosers();
    this.setupKeyboardNavigation();
  },

  createModal(id, title, content) {
    const modal = document.createElement('div');
    modal.id = id;
    modal.className = 'modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-labelledby', `${id}-title`);
    modal.setAttribute('aria-hidden', 'true');
    
    modal.innerHTML = `
      <div class="modal-backdrop"></div>
      <div class="modal-content">
        <div class="modal-header">
          <h2 id="${id}-title" class="modal-title">${title}</h2>
          <button class="modal-close" aria-label="Закрыть модальное окно">
            <svg width="24" height="24" fill="currentColor">
              <path d="M18.3 5.71a.996.996 0 0 0-1.41 0L12 10.59 7.11 5.7A.996.996 0 1 0 5.7 7.11L10.59 12 5.7 16.89a.996.996 0 1 0 1.41 1.41L12 13.41l4.89 4.89a.996.996 0 0 0 1.41-1.41L13.41 12l4.89-4.89c.38-.38.38-1.02 0-1.4z"/>
            </svg>
          </button>
        </div>
        <div class="modal-body">
          ${content}
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    return modal;
  },

  open(modalId, options = {}) {
    const modal = document.getElementById(modalId);
    if (!modal) {
      console.warn(`Modal with id "${modalId}" not found`);
      return;
    }

    // Store previously focused element
    this.previouslyFocused = document.activeElement;

    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');

    // Focus first focusable element in modal
    const focusableElements = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if (focusableElements.length > 0) {
      focusableElements[0].focus();
    }

    // Add scroll lock
    this.addScrollLock();

    // Callback
    if (options.onOpen) {
      options.onOpen(modal);
    }
  },

  close(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');

    // Restore focus
    if (this.previouslyFocused) {
      this.previouslyFocused.focus();
    }

    // Remove scroll lock
    this.removeScrollLock();
  },

  setupModalTriggers() {
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-modal]');
      if (!trigger) return;

      e.preventDefault();
      const modalId = trigger.dataset.modal;
      this.open(modalId);
    });
  },

  setupModalClosers() {
    document.addEventListener('click', (e) => {
      const closeBtn = e.target.closest('.modal-close');
      const backdrop = e.target.closest('.modal-backdrop');
      
      if (closeBtn || backdrop) {
        const modal = e.target.closest('.modal');
        if (modal) {
          this.close(modal.id);
        }
      }
    });
  },

  setupKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
      const activeModal = document.querySelector('.modal.active');
      if (!activeModal) return;

      if (e.key === 'Escape') {
        this.close(activeModal.id);
      }

      // Trap focus within modal
      if (e.key === 'Tab') {
        this.trapFocus(e, activeModal);
      }
    });
  },

  trapFocus(e, modal) {
    const focusableElements = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (e.shiftKey) {
      if (document.activeElement === firstElement) {
        e.preventDefault();
        lastElement.focus();
      }
    } else {
      if (document.activeElement === lastElement) {
        e.preventDefault();
        firstElement.focus();
      }
    }
  },

  addScrollLock() {
    const scrollY = window.scrollY;
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';
  },

  removeScrollLock() {
    const scrollY = document.body.style.top;
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.width = '';
    window.scrollTo(0, parseInt(scrollY || '0') * -1);
  }
};

// Form Validation
const FormValidator = {
  patterns: {
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    phone: /^[\+]?[0-9\s\-\(\)]+$/,
    name: /^[a-zA-Zа-яёА-ЯЁ\s\-\']+$/
  },

  init() {
    this.setupRealTimeValidation();
    this.setupFormSubmission();
  },

  setupRealTimeValidation() {
    document.addEventListener('blur', (e) => {
      if (e.target.matches('input, textarea, select')) {
        this.validateField(e.target);
      }
    }, true);

    document.addEventListener('input', Utils.debounce((e) => {
      if (e.target.matches('input[type="email"], input[type="tel"]')) {
        this.validateField(e.target);
      }
    }, 300));
  },

  setupFormSubmission() {
    document.addEventListener('submit', (e) => {
      const form = e.target;
      if (!form.classList.contains('validated-form')) return;

      e.preventDefault();
      this.handleFormSubmission(form);
    });
  },

  validateField(field) {
    const value = field.value.trim();
    const rules = this.getValidationRules(field);
    let isValid = true;
    let errorMessage = '';

    // Required validation
    if (rules.required && !value) {
      isValid = false;
      errorMessage = 'Это поле обязательно для заполнения';
    }

    // Pattern validation
    if (isValid && value && rules.pattern && !rules.pattern.test(value)) {
      isValid = false;
      errorMessage = rules.patternMessage || 'Неверный формат данных';
    }

    // Min length validation
    if (isValid && value && rules.minLength && value.length < rules.minLength) {
      isValid = false;
      errorMessage = `Минимальная длина: ${rules.minLength} символов`;
    }

    this.displayValidationResult(field, isValid, errorMessage);
    return isValid;
  },

  getValidationRules(field) {
    const rules = {
      required: field.hasAttribute('required')
    };

    // Email validation
    if (field.type === 'email') {
      rules.pattern = this.patterns.email;
      rules.patternMessage = 'Введите корректный email адрес';
    }

    // Phone validation
    if (field.type === 'tel') {
      rules.pattern = this.patterns.phone;
      rules.patternMessage = 'Введите корректный номер телефона';
    }

    // Name validation
    if (field.name === 'name' || field.name === 'firstName' || field.name === 'lastName') {
      rules.pattern = this.patterns.name;
      rules.patternMessage = 'Имя может содержать только буквы, пробелы и дефисы';
      rules.minLength = 2;
    }

    // Custom validation from data attributes
    if (field.dataset.minLength) {
      rules.minLength = parseInt(field.dataset.minLength);
    }

    return rules;
  },

  displayValidationResult(field, isValid, errorMessage) {
    const formGroup = field.closest('.form-group') || field.parentElement;
    let errorElement = formGroup.querySelector('.field-error');

    // Remove existing validation classes
    field.classList.remove('field-valid', 'field-invalid');
    
    if (isValid) {
      field.classList.add('field-valid');
      if (errorElement) {
        errorElement.remove();
      }
    } else {
      field.classList.add('field-invalid');
      
      if (!errorElement) {
        errorElement = document.createElement('div');
        errorElement.className = 'field-error';
        errorElement.setAttribute('role', 'alert');
        formGroup.appendChild(errorElement);
      }
      
      errorElement.textContent = errorMessage;
    }
  },

  validateForm(form) {
    const fields = form.querySelectorAll('input, textarea, select');
    let isFormValid = true;

    fields.forEach(field => {
      const isFieldValid = this.validateField(field);
      if (!isFieldValid) {
        isFormValid = false;
      }
    });

    return isFormValid;
  },

  async handleFormSubmission(form) {
    const submitButton = form.querySelector('button[type="submit"]');
    const isValid = this.validateForm(form);

    if (!isValid) {
      // Focus first invalid field
      const firstInvalidField = form.querySelector('.field-invalid');
      if (firstInvalidField) {
        firstInvalidField.focus();
      }
      return;
    }

    // Show loading state
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.classList.add('loading');
      submitButton.innerHTML = `
        <span class="loading-spinner"></span>
        Отправляем...
      `;
    }

    try {
      const formData = new FormData(form);
      const response = await this.submitForm(formData, form.action || '/api/contact');
      
      if (response.ok) {
        this.showSuccessMessage(form);
        form.reset();
      } else {
        throw new Error('Ошибка отправки формы');
      }
    } catch (error) {
      this.showErrorMessage(form, error.message);
    } finally {
      // Restore button state
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.classList.remove('loading');
        submitButton.innerHTML = submitButton.dataset.originalText || 'Отправить';
      }
    }
  },

  async submitForm(formData, action) {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    return { ok: true };
  },

  showSuccessMessage(form) {
    const message = document.createElement('div');
    message.className = 'form-message form-success';
    message.innerHTML = `
      <svg width="24" height="24" fill="currentColor">
        <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
      </svg>
      <span>Сообщение успешно отправлено! Мы свяжемся с вами в ближайшее время.</span>
    `;
    
    form.appendChild(message);
    
    setTimeout(() => {
      message.remove();
    }, 5000);
  },

  showErrorMessage(form, errorText) {
    const message = document.createElement('div');
    message.className = 'form-message form-error';
    message.innerHTML = `
      <svg width="24" height="24" fill="currentColor">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
      </svg>
      <span>${errorText}</span>
    `;
    
    form.appendChild(message);
    
    setTimeout(() => {
      message.remove();
    }, 5000);
  }
};

// Lazy Loading
const LazyLoader = {
  init() {
    this.setupImageLazyLoading();
    this.setupContentLazyLoading();
  },

  setupImageLazyLoading() {
    // Use native lazy loading if supported
    if ('loading' in HTMLImageElement.prototype) {
      document.querySelectorAll('img[data-src]').forEach(img => {
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
        img.loading = 'lazy';
      });
      return;
    }

    // Fallback for browsers without native support
    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          this.loadImage(img);
          imageObserver.unobserve(img);
        }
      });
    }, {
      rootMargin: '50px'
    });

    document.querySelectorAll('img[data-src]').forEach(img => {
      imageObserver.observe(img);
    });
  },

  loadImage(img) {
    const src = img.dataset.src;
    if (!src) return;

    img.onload = () => {
      img.classList.add('loaded');
      img.removeAttribute('data-src');
    };

    img.onerror = () => {
      img.classList.add('error');
      console.error('Failed to load image:', src);
    };

    img.src = src;
  },

  setupContentLazyLoading() {
    const contentObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const element = entry.target;
          this.loadContent(element);
          contentObserver.unobserve(element);
        }
      });
    }, {
      rootMargin: '100px'
    });

    document.querySelectorAll('[data-lazy-content]').forEach(el => {
      contentObserver.observe(el);
    });
  },

  async loadContent(element) {
    const contentType = element.dataset.lazyContent;
    element.classList.add('loading');

    try {
      switch (contentType) {
        case 'gallery':
          await this.loadGalleryContent(element);
          break;
        case 'news':
          await this.loadNewsContent(element);
          break;
        case 'team':
          await this.loadTeamContent(element);
          break;
        default:
          console.warn('Unknown lazy content type:', contentType);
      }
    } catch (error) {
      console.error('Failed to load content:', error);
      element.classList.add('error');
    } finally {
      element.classList.remove('loading');
      element.classList.add('loaded');
    }
  },

  async loadGalleryContent(element) {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const galleryItems = [
      { src: '/images/gallery/1.jpg', alt: 'Фото с фестиваля 2024' },
      { src: '/images/gallery/2.jpg', alt: 'Косплей конкурс' },
      { src: '/images/gallery/3.jpg', alt: 'Выступление участников' }
    ];

    const gallery = document.createElement('div');
    gallery.className = 'gallery-grid';
    
    galleryItems.forEach(item => {
      const img = document.createElement('img');
      img.src = item.src;
      img.alt = item.alt;
      img.loading = 'lazy';
      gallery.appendChild(img);
    });

    element.appendChild(gallery);
  },

  async loadNewsContent(element) {
    await new Promise(resolve => setTimeout(resolve, 600));
    
    element.innerHTML = `
      <div class="news-item">
        <h3>Объявлены номинации дефиле-конкурса</h3>
        <p>Представляем официальные номинации "Балла Сатаны" 2025...</p>
        <a href="/news/nominations-2025" class="btn btn-outline btn-small">Читать далее</a>
      </div>
    `;
  },

  async loadTeamContent(element) {
    await new Promise(resolve => setTimeout(resolve, 700));
    
    element.innerHTML = `
      <div class="team-preview">
        <div class="team-member-card">
          <img src="/images/team/organizer1.jpg" alt="Анна Лебедева">
          <h4>Анна Лебедева</h4>
          <p>Главный организатор</p>
        </div>
      </div>
    `;
  }
};

// Search Functionality
const Search = {
  init() {
    this.setupSearchTriggers();
    this.createSearchModal();
    this.setupSearchLogic();
  },

  createSearchModal() {
    const searchModal = Modal.createModal('search-modal', 'Поиск по сайту', `
      <div class="search-container">
        <input type="search" id="search-input" class="search-input" placeholder="Введите запрос...">
        <div id="search-results" class="search-results">
          <div class="search-placeholder">
            <p>Начните вводить запрос для поиска по сайту</p>
          </div>
        </div>
      </div>
    `);

    return searchModal;
  },

  setupSearchTriggers() {
    // Keyboard shortcut (Ctrl+K or Cmd+K)
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        Modal.open('search-modal');
        setTimeout(() => {
          document.getElementById('search-input')?.focus();
        }, 100);
      }
    });

    // Search button clicks
    document.addEventListener('click', (e) => {
      if (e.target.matches('[data-search-trigger]')) {
        e.preventDefault();
        Modal.open('search-modal');
        setTimeout(() => {
          document.getElementById('search-input')?.focus();
        }, 100);
      }
    });
  },

  setupSearchLogic() {
    let searchTimeout;
    
    document.addEventListener('input', (e) => {
      if (e.target.id === 'search-input') {
        clearTimeout(searchTimeout);
        const query = e.target.value.trim();
        
        if (query.length < 2) {
          this.showSearchPlaceholder();
          return;
        }
        
        searchTimeout = setTimeout(() => {
          this.performSearch(query);
        }, 300);
      }
    });
  },

  async performSearch(query) {
    const resultsContainer = document.getElementById('search-results');
    if (!resultsContainer) return;

    resultsContainer.innerHTML = `
      <div class="search-loading">
        <div class="gothic-spinner"></div>
        <p>Поиск...</p>
      </div>
    `;

    try {
      const results = await this.fetchSearchResults(query);
      this.displaySearchResults(results, query);
    } catch (error) {
      this.displaySearchError(error);
    }
  },

  async fetchSearchResults(query) {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Mock search results
    const mockResults = [
      {
        title: 'О фестивале',
        excerpt: 'История ShiftOn FandomFest и концепция "Балла Сатаны"...',
        url: '/about',
        type: 'page'
      },
      {
        title: 'Билеты VIP',
        excerpt: 'Эксклюзивные привилегии для VIP участников фестиваля...',
        url: '/tickets',
        type: 'page'
      },
      {
        title: 'Дефиле-конкурс правила',
        excerpt: 'Подробные правила участия в дефиле-конкурсе "Балл Сатаны"...',
        url: '/defile/rules',
        type: 'page'
      }
    ].filter(result => 
      result.title.toLowerCase().includes(query.toLowerCase()) ||
      result.excerpt.toLowerCase().includes(query.toLowerCase())
    );

    return mockResults;
  },

  displaySearchResults(results, query) {
    const resultsContainer = document.getElementById('search-results');
    if (!resultsContainer) return;

    if (results.length === 0) {
      resultsContainer.innerHTML = `
        <div class="search-no-results">
          <p>По запросу <strong>"${query}"</strong> ничего не найдено</p>
          <p>Попробуйте изменить запрос или воспользуйтесь навигацией сайта</p>
        </div>
      `;
      return;
    }

    const resultsList = results.map(result => `
      <div class="search-result-item">
        <h3 class="result-title">
          <a href="${result.url}">${this.highlightQuery(result.title, query)}</a>
        </h3>
        <p class="result-excerpt">${this.highlightQuery(result.excerpt, query)}</p>
        <span class="result-url">${result.url}</span>
      </div>
    `).join('');

    resultsContainer.innerHTML = `
      <div class="search-results-header">
        <p>Найдено результатов: <strong>${results.length}</strong></p>
      </div>
      <div class="search-results-list">
        ${resultsList}
      </div>
    `;

    // Setup result click handling
    resultsContainer.addEventListener('click', (e) => {
      const link = e.target.closest('a');
      if (link) {
        Modal.close('search-modal');
      }
    });
  },

  highlightQuery(text, query) {
    const regex = new RegExp(`(${query})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
  },

  displaySearchError(error) {
    const resultsContainer = document.getElementById('search-results');
    if (!resultsContainer) return;

    resultsContainer.innerHTML = `
      <div class="search-error">
        <p>Произошла ошибка при поиске</p>
        <p>Попробуйте еще раз или обратитесь в поддержку</p>
      </div>
    `;
  },

  showSearchPlaceholder() {
    const resultsContainer = document.getElementById('search-results');
    if (!resultsContainer) return;

    resultsContainer.innerHTML = `
      <div class="search-placeholder">
        <p>Начните вводить запрос для поиска по сайту</p>
        <div class="search-suggestions">
          <p>Популярные запросы:</p>
          <button class="search-suggestion">билеты</button>
          <button class="search-suggestion">дефиле</button>
          <button class="search-suggestion">программа</button>
        </div>
      </div>
    `;

    // Handle suggestion clicks
    resultsContainer.addEventListener('click', (e) => {
      if (e.target.matches('.search-suggestion')) {
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
          searchInput.value = e.target.textContent;
          searchInput.dispatchEvent(new Event('input'));
        }
      }
    });
  }
};

// Language Switcher
const LanguageSwitcher = {
  init() {
    this.currentLang = this.detectLanguage();
    this.setupLanguageSwitcher();
    this.loadTranslations();
  },

  detectLanguage() {
    return Utils.getCookie('language') || 
           document.documentElement.lang || 
           'ru';
  },

  setupLanguageSwitcher() {
    document.addEventListener('click', (e) => {
      if (e.target.matches('.lang-toggle')) {
        e.preventDefault();
        this.toggleLanguageMenu(e.target);
      }
      
      if (e.target.matches('.lang-option')) {
        e.preventDefault();
        this.switchLanguage(e.target.dataset.lang);
      }
    });

    // Close language menu on outside click
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.language-selector')) {
        this.closeLangMenu();
      }
    });
  },

  toggleLanguageMenu(button) {
    const menu = button.nextElementSibling;
    if (menu) {
      menu.classList.toggle('active');
      button.setAttribute('aria-expanded', 
        menu.classList.contains('active'));
    }
  },

  closeLangMenu() {
    const activeMenus = document.querySelectorAll('.lang-menu.active');
    activeMenus.forEach(menu => {
      menu.classList.remove('active');
      const toggle = menu.previousElementSibling;
      if (toggle) {
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  },

  async switchLanguage(newLang) {
    if (newLang === this.currentLang) return;

    // Show loading state
    this.showLanguageSwitchingLoader();

    try {
      // Save language preference
      Utils.setCookie('language', newLang, 365);
      
      // Load new translations
      await this.loadTranslations(newLang);
      
      // Apply translations to current page
      this.applyTranslations();
      
      // Update current language
      this.currentLang = newLang;
      document.documentElement.lang = newLang;
      
      // Update language toggle text
      this.updateLanguageToggle(newLang);
      
      this.closeLangMenu();
    } catch (error) {
      console.error('Failed to switch language:', error);
      this.showLanguageError();
    } finally {
      this.hideLanguageSwitchingLoader();
    }
  },

  async loadTranslations(lang = this.currentLang) {
    try {
      // In a real app, this would fetch translations from an API or JSON file
      this.translations = await this.fetchTranslations(lang);
    } catch (error) {
      console.error('Failed to load translations:', error);
      this.translations = {};
    }
  },

  async fetchTranslations(lang) {
    // Mock translations - in reality, load from API or JSON files
    const translations = {
      ru: {
        'nav.about': 'О фестивале',
        'nav.program': 'Программа',
        'nav.tickets': 'Билеты',
        'nav.defile': 'Дефиле',
        'hero.title': 'ShiftOn FandomFest 2025',
        'hero.subtitle': 'Балл Сатаны',
        'hero.cta.tickets': 'Купить билеты',
        'hero.cta.register': 'Подать заявку на дефиле',
        'countdown.days': 'дней',
        'countdown.hours': 'часов',
        'countdown.minutes': 'минут',
        'countdown.seconds': 'секунд'
      },
      en: {
        'nav.about': 'About',
        'nav.program': 'Program',
        'nav.tickets': 'Tickets',
        'nav.defile': 'Defile',
        'hero.title': 'ShiftOn FandomFest 2025',
        'hero.subtitle': 'Satan\'s Ball',
        'hero.cta.tickets': 'Buy Tickets',
        'hero.cta.register': 'Apply for Defile',
        'countdown.days': 'days',
        'countdown.hours': 'hours',
        'countdown.minutes': 'minutes',
        'countdown.seconds': 'seconds'
      }
    };

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    return translations[lang] || translations.ru;
  },

  applyTranslations() {
    document.querySelectorAll('[data-translate]').forEach(element => {
      const key = element.dataset.translate;
      const translation = this.translations[key];
      
      if (translation) {
        if (element.matches('input, textarea')) {
          element.placeholder = translation;
        } else {
          element.textContent = translation;
        }
      }
    });
  },

  updateLanguageToggle(lang) {
    const toggle = document.querySelector('.lang-toggle');
    if (toggle) {
      toggle.textContent = lang.toUpperCase();
    }
  },

  showLanguageSwitchingLoader() {
    const loader = document.createElement('div');
    loader.id = 'lang-switch-loader';
    loader.className = 'language-loader';
    loader.innerHTML = `
      <div class="loader-content">
        <div class="gothic-spinner"></div>
        <p>Переключение языка...</p>
      </div>
    `;
    document.body.appendChild(loader);
  },

  hideLanguageSwitchingLoader() {
    const loader = document.getElementById('lang-switch-loader');
    if (loader) {
      loader.remove();
    }
  },

  showLanguageError() {
    const error = document.createElement('div');
    error.className = 'language-error';
    error.innerHTML = `
      <div class="error-content">
        <p>Ошибка переключения языка</p>
        <button onclick="this.parentElement.parentElement.remove()">OK</button>
      </div>
    `;
    document.body.appendChild(error);
    
    setTimeout(() => {
      error.remove();
    }, 3000);
  }
};

// Initialize everything when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Initialize core functionality
  GothicAnimations.init();
  Navigation.init();
  CountdownTimer.init();
  Modal.init();
  FormValidator.init();
  LazyLoader.init();
  Search.init();
  LanguageSwitcher.init();

  // Initialize page-specific functionality
  const currentPage = document.body.dataset.page;
  switch (currentPage) {
    case 'home':
      initHomePage();
      break;
    case 'program':
      initProgramPage();
      break;
    case 'faq':
      initFAQPage();
      break;
    case 'gallery':
      initGalleryPage();
      break;
  }

  // Page load animation
  document.body.classList.add('page-loaded');
});

// Page-specific initialization functions
function initHomePage() {
  // Additional home page specific functionality
  console.log('Home page initialized');
}

function initProgramPage() {
  // Program page filters and timeline
  console.log('Program page initialized');
}

function initFAQPage() {
  // FAQ accordion functionality
  setupFAQAccordions();
}

function initGalleryPage() {
  // Gallery modal and navigation
  console.log('Gallery page initialized');
}

function setupFAQAccordions() {
  document.querySelectorAll('.faq-question').forEach(button => {
    button.addEventListener('click', () => {
      const expanded = button.getAttribute('aria-expanded') === 'true';
      const answer = button.nextElementSibling;
      
      button.setAttribute('aria-expanded', !expanded);
      answer.hidden = expanded;
      
      if (!expanded) {
        answer.style.maxHeight = answer.scrollHeight + 'px';
      } else {
        answer.style.maxHeight = '0';
      }
    });
  });
}

// Service Worker Registration
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(registration => {
        console.log('SW registered: ', registration);
      })
      .catch(registrationError => {
        console.log('SW registration failed: ', registrationError);
      });
  });
}

// Error handling
window.addEventListener('error', (e) => {
  console.error('Global error:', e.error);
  // In production, send error to logging service
});

window.addEventListener('unhandledrejection', (e) => {
  console.error('Unhandled promise rejection:', e.reason);
  // In production, send error to logging service
});