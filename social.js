/* =====================================
   ShiftOn FandomFest 2025 - Social Integration
   VK, Telegram, Discord Integration with Gothic Styling
   ===================================== */

const SocialIntegration = {
  vkApiKey: 'YOUR_VK_API_KEY',
  telegramBotToken: 'YOUR_TELEGRAM_BOT_TOKEN',
  
  init() {
    this.setupSocialButtons();
    this.initVKIntegration();
    this.initTelegramIntegration();
    this.setupSocialSharing();
    this.setupSocialFeed();
  },

  setupSocialButtons() {
    // Social login buttons
    document.addEventListener('click', (e) => {
      if (e.target.matches('[data-social-login]')) {
        e.preventDefault();
        const platform = e.target.dataset.socialLogin;
        this.handleSocialLogin(platform);
      }
    });

    // Social sharing buttons
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-social-share]')) {
        e.preventDefault();
        const button = e.target.closest('[data-social-share]');
        const platform = button.dataset.socialShare;
        this.handleSocialShare(platform, button);
      }
    });

    // Follow buttons
    document.addEventListener('click', (e) => {
      if (e.target.matches('[data-social-follow]')) {
        e.preventDefault();
        const platform = e.target.dataset.socialFollow;
        this.handleSocialFollow(platform);
      }
    });
  },

  // VK Integration
  initVKIntegration() {
    if (typeof VK === 'undefined') {
      this.loadVKAPI();
    } else {
      this.setupVKAPI();
    }
  },

  loadVKAPI() {
    const script = document.createElement('script');
    script.src = 'https://vk.com/js/api/openapi.js?169';
    script.async = true;
    script.onload = () => {
      this.setupVKAPI();
    };
    document.head.appendChild(script);
  },

  setupVKAPI() {
    VK.init({
      apiId: this.vkApiKey
    });

    // Setup VK widgets
    this.setupVKWidgets();
  },

  setupVKWidgets() {
    // VK Community widget
    const vkWidgetContainer = document.querySelector('#vk-widget');
    if (vkWidgetContainer) {
      VK.Widgets.Group(vkWidgetContainer.id, {
        mode: 4,
        wide: 1,
        width: 'auto',
        height: 400,
        color1: '#0D0B0A',
        color2: '#FFFFFF',
        color3: '#C72C48'
      }, 'shiftonparty');
    }

    // VK Comments widget
    const vkCommentsContainer = document.querySelector('#vk-comments');
    if (vkCommentsContainer) {
      VK.Widgets.Comments(vkCommentsContainer.id, {
        limit: 10,
        attach: false,
        width: 'auto'
      });
    }
  },

  handleVKLogin() {
    VK.Auth.login((response) => {
      if (response.session) {
        this.processVKAuth(response.session);
      } else {
        console.log('VK authorization failed');
        this.showAuthError('ВКонтакте');
      }
    }, VK.access.PROFILE | VK.access.EMAIL);
  },

  async processVKAuth(session) {
    try {
      const userInfo = await this.getVKUserInfo(session.user.id);
      const authData = {
        provider: 'vk',
        id: session.user.id,
        name: `${userInfo.first_name} ${userInfo.last_name}`,
        avatar: userInfo.photo_200,
        email: userInfo.email
      };

      await this.authenticateUser(authData);
      this.showAuthSuccess('ВКонтакте');
    } catch (error) {
      console.error('VK auth processing failed:', error);
      this.showAuthError('ВКонтакте');
    }
  },

  getVKUserInfo(userId) {
    return new Promise((resolve, reject) => {
      VK.Api.call('users.get', {
        user_ids: userId,
        fields: 'photo_200,email'
      }, (response) => {
        if (response.response && response.response.length > 0) {
          resolve(response.response[0]);
        } else {
          reject(new Error('Failed to get VK user info'));
        }
      });
    });
  },

  // Telegram Integration
  initTelegramIntegration() {
    this.setupTelegramWidgets();
    this.setupTelegramNotifications();
  },

  setupTelegramWidgets() {
    // Telegram Login Widget
    const telegramLoginContainer = document.querySelector('#telegram-login');
    if (telegramLoginContainer) {
      const telegramScript = document.createElement('script');
      telegramScript.src = 'https://telegram.org/js/telegram-widget.js?19';
      telegramScript.setAttribute('data-telegram-login', 'YourBotUsername');
      telegramScript.setAttribute('data-size', 'large');
      telegramScript.setAttribute('data-radius', '10');
      telegramScript.setAttribute('data-auth-url', window.location.origin + '/api/auth/telegram');
      telegramScript.setAttribute('data-request-access', 'write');
      telegramLoginContainer.appendChild(telegramScript);
    }

    // Telegram Channel Widget
    const telegramChannelContainer = document.querySelector('#telegram-channel');
    if (telegramChannelContainer) {
      telegramChannelContainer.innerHTML = `
        <div class="telegram-channel-widget">
          <div class="channel-header">
            <img src="/images/social/telegram-icon.svg" alt="Telegram">
            <div class="channel-info">
              <h3>@shiftonparty</h3>
              <p>Официальный канал фестиваля</p>
            </div>
          </div>
          <div class="channel-stats">
            <span class="subscribers-count">1,250 подписчиков</span>
          </div>
          <a href="https://t.me/shiftonparty" class="btn btn-primary" target="_blank">
            Подписаться на канал
          </a>
        </div>
      `;
    }
  },

  setupTelegramNotifications() {
    // Setup Telegram bot notifications for registered users
    const notificationSettings = document.querySelector('#telegram-notifications');
    if (notificationSettings) {
      notificationSettings.innerHTML = `
        <div class="notification-settings">
          <h4>Уведомления в Telegram</h4>
          <p>Получайте важные новости фестиваля прямо в Telegram</p>
          <div class="notification-options">
            <label class="form-checkbox">
              <input type="checkbox" name="notify_news" checked>
              <span class="checkmark"></span>
              Новости фестиваля
            </label>
            <label class="form-checkbox">
              <input type="checkbox" name="notify_schedule" checked>
              <span class="checkmark"></span>
              Изменения в расписании
            </label>
            <label class="form-checkbox">
              <input type="checkbox" name="notify_tickets">
              <span class="checkmark"></span>
              Билеты и скидки
            </label>
          </div>
          <button class="btn btn-outline setup-telegram-notifications">
            Настроить уведомления
          </button>
        </div>
      `;

      notificationSettings.querySelector('.setup-telegram-notifications')
        .addEventListener('click', () => {
          this.setupTelegramBotNotifications();
        });
    }
  },

  async setupTelegramBotNotifications() {
    const modal = Modal.createModal('telegram-setup', 'Настройка уведомлений Telegram', `
      <div class="telegram-setup">
        <div class="setup-steps">
          <div class="step">
            <div class="step-number">1</div>
            <div class="step-content">
              <h4>Найдите нашего бота</h4>
              <p>Найдите в Telegram бота <strong>@ShiftOnBot</strong></p>
              <a href="https://t.me/ShiftOnBot" class="btn btn-primary" target="_blank">
                Открыть бота
              </a>
            </div>
          </div>
          
          <div class="step">
            <div class="step-number">2</div>
            <div class="step-content">
              <h4>Запустите бота</h4>
              <p>Отправьте команду <code>/start</code></p>
            </div>
          </div>
          
          <div class="step">
            <div class="step-number">3</div>
            <div class="step-content">
              <h4>Привяжите аккаунт</h4>
              <p>Отправьте ваш код привязки:</p>
              <div class="binding-code">
                <input type="text" id="binding-code" readonly value="${this.generateBindingCode()}">
                <button class="btn btn-outline copy-code">Копировать</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `);

    Modal.open('telegram-setup');

    // Handle code copying
    modal.querySelector('.copy-code').addEventListener('click', () => {
      const codeInput = modal.querySelector('#binding-code');
      codeInput.select();
      document.execCommand('copy');
      
      const btn = modal.querySelector('.copy-code');
      btn.textContent = 'Скопировано!';
      setTimeout(() => {
        btn.textContent = 'Копировать';
      }, 2000);
    });
  },

  generateBindingCode() {
    return `BIND_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  },

  // Discord Integration
  initDiscordIntegration() {
    this.setupDiscordWidget();
  },

  setupDiscordWidget() {
    const discordWidget = document.querySelector('#discord-widget');
    if (discordWidget) {
      discordWidget.innerHTML = `
        <div class="discord-widget">
          <div class="discord-header">
            <img src="/images/social/discord-icon.svg" alt="Discord">
            <div class="discord-info">
              <h3>ShiftOn Community</h3>
              <p>Сервер для фанатов аниме</p>
            </div>
          </div>
          <div class="discord-stats">
            <div class="stat">
              <span class="stat-number">324</span>
              <span class="stat-label">участников</span>
            </div>
            <div class="stat">
              <span class="stat-number">89</span>
              <span class="stat-label">онлайн</span>
            </div>
          </div>
          <a href="https://discord.gg/shifton" class="btn btn-primary" target="_blank">
            Присоединиться
          </a>
        </div>
      `;
    }
  },

  // Social Authentication
  async handleSocialLogin(platform) {
    try {
      switch (platform) {
        case 'vk':
          this.handleVKLogin();
          break;
        case 'telegram':
          this.handleTelegramLogin();
          break;
        case 'discord':
          this.handleDiscordLogin();
          break;
        default:
          console.warn('Unknown social platform:', platform);
      }
    } catch (error) {
      console.error('Social login failed:', error);
      this.showAuthError(platform);
    }
  },

  async authenticateUser(authData) {
    // Simulate API call to authenticate user
    const response = await fetch('/api/auth/social', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(authData)
    });

    if (!response.ok) {
      throw new Error('Authentication failed');
    }

    const result = await response.json();
    
    // Store user session
    localStorage.setItem('user_session', JSON.stringify(result));
    
    // Update UI
    this.updateAuthState(result.user);
  },

  updateAuthState(user) {
    // Update navigation
    const authButton = document.querySelector('.auth-button');
    if (authButton) {
      authButton.innerHTML = `
        <img src="${user.avatar}" alt="${user.name}" class="user-avatar">
      `;
      authButton.setAttribute('title', user.name);
    }

    // Show welcome message
    this.showWelcomeMessage(user.name);
  },

  showAuthSuccess(platform) {
    const message = document.createElement('div');
    message.className = 'auth-success-message';
    message.innerHTML = `
      <div class="message-content">
        <div class="success-icon">✓</div>
        <p>Успешная авторизация через ${platform}</p>
      </div>
    `;
    
    document.body.appendChild(message);
    
    setTimeout(() => {
      message.remove();
    }, 3000);
  },

  showAuthError(platform) {
    const message = document.createElement('div');
    message.className = 'auth-error-message';
    message.innerHTML = `
      <div class="message-content">
        <div class="error-icon">⚠</div>
        <p>Ошибка авторизации через ${platform}</p>
        <button onclick="this.parentElement.parentElement.remove()">OK</button>
      </div>
    `;
    
    document.body.appendChild(message);
  },

  showWelcomeMessage(userName) {
    const message = document.createElement('div');
    message.className = 'welcome-message';
    message.innerHTML = `
      <div class="message-content">
        <h3>Добро пожаловать, ${userName}!</h3>
        <p>Теперь вы можете участвовать в дефиле и получать уведомления о фестивале</p>
        <button onclick="this.parentElement.parentElement.remove()">Отлично!</button>
      </div>
    `;
    
    document.body.appendChild(message);
    
    setTimeout(() => {
      message.remove();
    }, 5000);
  },

  // Social Sharing
  setupSocialSharing() {
    // Add sharing buttons to content
    document.querySelectorAll('.shareable-content').forEach(content => {
      this.addSharingButtons(content);
    });
  },

  addSharingButtons(element) {
    const shareContainer = document.createElement('div');
    shareContainer.className = 'social-share-buttons';
    shareContainer.innerHTML = `
      <span class="share-label">Поделиться:</span>
      <button class="share-btn share-vk" data-social-share="vk" title="ВКонтакте">
        <svg width="20" height="20" fill="currentColor">
          <use href="#icon-vk"></use>
        </svg>
      </button>
      <button class="share-btn share-telegram" data-social-share="telegram" title="Telegram">
        <svg width="20" height="20" fill="currentColor">
          <use href="#icon-telegram"></use>
        </svg>
      </button>
      <button class="share-btn share-discord" data-social-share="discord" title="Discord">
        <svg width="20" height="20" fill="currentColor">
          <use href="#icon-discord"></use>
        </svg>
      </button>
      <button class="share-btn share-copy" data-social-share="copy" title="Копировать ссылку">
        <svg width="20" height="20" fill="currentColor">
          <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/>
        </svg>
      </button>
    `;

    element.appendChild(shareContainer);
  },

  handleSocialShare(platform, button) {
    const content = button.closest('.shareable-content');
    const title = content.querySelector('h1, h2, h3')?.textContent || 'ShiftOn FandomFest 2025';
    const description = content.querySelector('p')?.textContent || 'Уникальный аниме-фестиваль в готическом стиле';
    const url = window.location.href;
    const image = content.querySelector('img')?.src || '/images/og-image.jpg';

    switch (platform) {
      case 'vk':
        this.shareToVK(url, title, description, image);
        break;
      case 'telegram':
        this.shareToTelegram(url, title);
        break;
      case 'discord':
        this.shareToDiscord(url, title, description);
        break;
      case 'copy':
        this.copyToClipboard(url, button);
        break;
    }
  },

  shareToVK(url, title, description, image) {
    const vkUrl = `https://vk.com/share.php?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}&description=${encodeURIComponent(description)}&image=${encodeURIComponent(image)}`;
    this.openShareWindow(vkUrl, 'vk-share');
  },

  shareToTelegram(url, title) {
    const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`;
    this.openShareWindow(telegramUrl, 'telegram-share');
  },

  shareToDiscord(url, title, description) {
    // Discord doesn't have direct sharing URL, so copy formatted message
    const discordMessage = `**${title}**\n${description}\n${url}`;
    this.copyToClipboard(discordMessage);
    
    // Show instruction to paste in Discord
    const instruction = document.createElement('div');
    instruction.className = 'discord-share-instruction';
    instruction.innerHTML = `
      <div class="instruction-content">
        <h4>Сообщение скопировано!</h4>
        <p>Вставьте его в любой канал Discord</p>
        <button onclick="this.parentElement.parentElement.remove()">OK</button>
      </div>
    `;
    document.body.appendChild(instruction);
  },

  copyToClipboard(text, button = null) {
    navigator.clipboard.writeText(text).then(() => {
      if (button) {
        const originalTitle = button.title;
        button.title = 'Скопировано!';
        button.classList.add('copied');
        
        setTimeout(() => {
          button.title = originalTitle;
          button.classList.remove('copied');
        }, 2000);
      }
    }).catch(error => {
      console.error('Failed to copy to clipboard:', error);
    });
  },

  openShareWindow(url, name) {
    const width = 600;
    const height = 400;
    const left = (window.screen.width / 2) - (width / 2);
    const top = (window.screen.height / 2) - (height / 2);
    
    window.open(
      url,
      name,
      `width=${width},height=${height},left=${left},top=${top},scrollbars=yes,resizable=yes`
    );
  },

  // Social Feed
  setupSocialFeed() {
    const feedContainer = document.querySelector('#social-feed');
    if (feedContainer) {
      this.loadSocialFeed(feedContainer);
    }
  },

  async loadSocialFeed(container) {
    container.innerHTML = `
      <div class="social-feed-loading">
        <div class="gothic-spinner"></div>
        <p>Загружаем новости...</p>
      </div>
    `;

    try {
      const posts = await this.fetchSocialPosts();
      this.renderSocialFeed(container, posts);
    } catch (error) {
      console.error('Failed to load social feed:', error);
      this.showSocialFeedError(container);
    }
  },

  async fetchSocialPosts() {
    // Simulate API call to fetch social media posts
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return [
      {
        platform: 'vk',
        author: 'ShiftOn FandomFest',
        avatar: '/images/social/shifton-avatar.jpg',
        content: 'Объявлены номинации дефиле-конкурса "Балл Сатаны" 2025! 🎭 Готовьте свои лучшие образы!',
        image: '/images/social/post-1.jpg',
        date: '2025-08-05T15:30:00',
        likes: 42,
        comments: 8,
        shares: 15,
        url: 'https://vk.com/shiftonparty?w=wall-123456_1'
      },
      {
        platform: 'telegram',
        author: 'ShiftOn Channel',
        content: 'Билеты Early Bird уже в продаже! Успейте купить со скидкой до 15 августа 💀',
        date: '2025-08-04T12:15:00',
        views: 1250,
        url: 'https://t.me/shiftonparty/123'
      },
      {
        platform: 'discord',
        author: 'ShiftOn Community',
        content: 'Новый канал #gothic-inspiration открыт! Делитесь идеями для костюмов ⚡',
        date: '2025-08-03T20:45:00',
        reactions: 28,
        url: 'https://discord.gg/shifton'
      }
    ];
  },

  renderSocialFeed(container, posts) {
    const feedHTML = posts.map(post => this.renderSocialPost(post)).join('');
    
    container.innerHTML = `
      <div class="social-feed-header">
        <h3>Новости в социальных сетях</h3>
      </div>
      <div class="social-posts">
        ${feedHTML}
      </div>
      <div class="social-feed-footer">
        <p>Подписывайтесь на наши социальные сети, чтобы не пропустить важные новости!</p>
        <div class="social-follow-buttons">
          <a href="https://vk.com/shiftonparty" class="btn btn-outline" target="_blank">
            <svg width="20" height="20" fill="currentColor"><use href="#icon-vk"></use></svg>
            ВКонтакте
          </a>
          <a href="https://t.me/shiftonparty" class="btn btn-outline" target="_blank">
            <svg width="20" height="20" fill="currentColor"><use href="#icon-telegram"></use></svg>
            Telegram
          </a>
          <a href="https://discord.gg/shifton" class="btn btn-outline" target="_blank">
            <svg width="20" height="20" fill="currentColor"><use href="#icon-discord"></use></svg>
            Discord
          </a>
        </div>
      </div>
    `;
  },

  renderSocialPost(post) {
    const date = new Date(post.date).toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });

    let stats = '';
    if (post.platform === 'vk') {
      stats = `<div class="post-stats">
        <span>❤️ ${post.likes}</span>
        <span>💬 ${post.comments}</span>
        <span>↗️ ${post.shares}</span>
      </div>`;
    } else if (post.platform === 'telegram') {
      stats = `<div class="post-stats">
        <span>👀 ${post.views}</span>
      </div>`;
    } else if (post.platform === 'discord') {
      stats = `<div class="post-stats">
        <span>⚡ ${post.reactions}</span>
      </div>`;
    }

    return `
      <div class="social-post" data-platform="${post.platform}">
        <div class="post-header">
          <div class="post-author">
            ${post.avatar ? `<img src="${post.avatar}" alt="${post.author}" class="author-avatar">` : ''}
            <div class="author-info">
              <h4>${post.author}</h4>
              <span class="post-platform platform-${post.platform}">
                ${post.platform === 'vk' ? 'ВКонтакте' : post.platform === 'telegram' ? 'Telegram' : 'Discord'}
              </span>
            </div>
          </div>
          <span class="post-date">${date}</span>
        </div>
        
        <div class="post-content">
          <p>${post.content}</p>
          ${post.image ? `<img src="${post.image}" alt="" class="post-image" loading="lazy">` : ''}
        </div>
        
        <div class="post-footer">
          ${stats}
          <a href="${post.url}" target="_blank" class="post-link">Открыть пост</a>
        </div>
      </div>
    `;
  },

  showSocialFeedError(container) {
    container.innerHTML = `
      <div class="social-feed-error">
        <h3>Не удалось загрузить новости</h3>
        <p>Проверьте подключение к интернету и попробуйте обновить страницу</p>
        <button class="btn btn-outline" onclick="SocialIntegration.loadSocialFeed(this.closest('#social-feed'))">
          Попробовать снова
        </button>
      </div>
    `;
  },

  // Follow handling
  handleSocialFollow(platform) {
    const urls = {
      vk: 'https://vk.com/shiftonparty',
      telegram: 'https://t.me/shiftonparty',
      discord: 'https://discord.gg/shifton'
    };

    const url = urls[platform];
    if (url) {
      window.open(url, '_blank');
      
      // Track follow action
      this.trackSocialAction('follow', platform);
    }
  },

  trackSocialAction(action, platform) {
    // Track social media interactions for analytics
    if (typeof gtag !== 'undefined') {
      gtag('event', 'social_action', {
        action: action,
        platform: platform,
        page_url: window.location.href
      });
    }

    // Send to custom analytics
    fetch('/api/analytics/social', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        action: action,
        platform: platform,
        timestamp: Date.now(),
        url: window.location.href
      })
    }).catch(error => {
      console.warn('Analytics tracking failed:', error);
    });
  }
};

// Export for use in main.js
window.SocialIntegration = SocialIntegration;