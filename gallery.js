/* =====================================
   ShiftOn FandomFest 2025 - Gallery Module
   Advanced Image/Video Gallery with Gothic Effects
   ===================================== */

const Gallery = {
  init() {
    this.currentIndex = 0;
    this.items = [];
    this.isOpen = false;
    this.preloadedImages = new Map();
    
    this.setupGalleryTriggers();
    this.createGalleryModal();
    this.setupKeyboardNavigation();
    this.preloadImages();
  },

  setupGalleryTriggers() {
    // Image gallery triggers
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-gallery]');
      if (!trigger) return;
      
      e.preventDefault();
      this.openGallery(trigger);
    });

    // Gallery grid items
    document.addEventListener('click', (e) => {
      if (e.target.matches('.gallery-item img')) {
        e.preventDefault();
        this.openFromGrid(e.target);
      }
    });
  },

  createGalleryModal() {
    const modal = document.createElement('div');
    modal.id = 'gallery-modal';
    modal.className = 'gallery-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-label', 'Просмотр изображений');
    modal.innerHTML = `
      <div class="gallery-backdrop"></div>
      <div class="gallery-container">
        <button class="gallery-close" aria-label="Закрыть галерею">
          <svg width="24" height="24" fill="currentColor">
            <path d="M18.3 5.71a.996.996 0 0 0-1.41 0L12 10.59 7.11 5.7A.996.996 0 1 0 5.7 7.11L10.59 12 5.7 16.89a.996.996 0 1 0 1.41 1.41L12 13.41l4.89 4.89a.996.996 0 0 0 1.41-1.41L13.41 12l4.89-4.89c.38-.38.38-1.02 0-1.4z"/>
          </svg>
        </button>
        
        <div class="gallery-content">
          <div class="gallery-main">
            <div class="gallery-media-container">
              <!-- Media content will be inserted here -->
            </div>
            
            <div class="gallery-controls">
              <button class="gallery-prev" aria-label="Предыдущее изображение">
                <svg width="24" height="24" fill="currentColor">
                  <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/>
                </svg>
              </button>
              
              <button class="gallery-next" aria-label="Следующее изображение">
                <svg width="24" height="24" fill="currentColor">
                  <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>
                </svg>
              </button>
            </div>
          </div>
          
          <div class="gallery-sidebar">
            <div class="gallery-info">
              <h3 class="gallery-title"></h3>
              <p class="gallery-description"></p>
              <div class="gallery-meta">
                <span class="gallery-counter"></span>
                <span class="gallery-date"></span>
              </div>
            </div>
            
            <div class="gallery-thumbnails">
              <!-- Thumbnails will be inserted here -->
            </div>
            
            <div class="gallery-actions">
              <button class="btn btn-outline gallery-download">
                <svg width="20" height="20" fill="currentColor">
                  <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/>
                </svg>
                Скачать
              </button>
              <button class="btn btn-outline gallery-share">
                <svg width="20" height="20" fill="currentColor">
                  <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/>
                </svg>
                Поделиться
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    this.modal = modal;
    this.setupModalEvents();
  },

  setupModalEvents() {
    // Close gallery
    this.modal.addEventListener('click', (e) => {
      if (e.target.matches('.gallery-close, .gallery-backdrop')) {
        this.close();
      }
    });

    // Navigation
    this.modal.querySelector('.gallery-prev').addEventListener('click', () => {
      this.prev();
    });

    this.modal.querySelector('.gallery-next').addEventListener('click', () => {
      this.next();
    });

    // Download
    this.modal.querySelector('.gallery-download').addEventListener('click', () => {
      this.downloadCurrent();
    });

    // Share
    this.modal.querySelector('.gallery-share').addEventListener('click', () => {
      this.shareCurrent();
    });

    // Thumbnail clicks
    this.modal.addEventListener('click', (e) => {
      if (e.target.matches('.gallery-thumb')) {
        const index = parseInt(e.target.dataset.index);
        this.goTo(index);
      }
    });
  },

  setupKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
      if (!this.isOpen) return;

      switch (e.key) {
        case 'Escape':
          this.close();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          this.prev();
          break;
        case 'ArrowRight':
          e.preventDefault();
          this.next();
          break;
        case ' ':
          e.preventDefault();
          this.toggleSlideshow();
          break;
      }
    });
  },

  async openGallery(trigger) {
    const galleryData = await this.loadGalleryData(trigger.dataset.gallery);
    this.items = galleryData.items || [];
    this.currentIndex = parseInt(trigger.dataset.index) || 0;
    
    if (this.items.length === 0) {
      console.warn('No gallery items found');
      return;
    }

    this.isOpen = true;
    this.modal.classList.add('active');
    document.body.classList.add('gallery-open');
    
    this.renderThumbnails();
    this.showItem(this.currentIndex);
    this.updateControls();
  },

  openFromGrid(img) {
    const galleryContainer = img.closest('[data-gallery-grid]');
    if (!galleryContainer) return;

    const images = Array.from(galleryContainer.querySelectorAll('img'));
    this.items = images.map((img, index) => ({
      type: 'image',
      src: img.src,
      thumb: img.src,
      title: img.alt || `Изображение ${index + 1}`,
      description: img.dataset.description || '',
      date: img.dataset.date || ''
    }));

    this.currentIndex = images.indexOf(img);
    this.isOpen = true;
    this.modal.classList.add('active');
    document.body.classList.add('gallery-open');
    
    this.renderThumbnails();
    this.showItem(this.currentIndex);
    this.updateControls();
  },

  async loadGalleryData(galleryId) {
    // Simulate API call to load gallery data
    const mockGalleries = {
      'fest-2024': {
        title: 'ShiftOn FandomFest 2024',
        items: [
          {
            type: 'image',
            src: '/images/gallery/2024/fest-1.jpg',
            thumb: '/images/gallery/2024/thumbs/fest-1.jpg',
            title: 'Открытие фестиваля',
            description: 'Торжественное открытие ShiftOn FandomFest 2024',
            date: '2024-10-27'
          },
          {
            type: 'image',
            src: '/images/gallery/2024/fest-2.jpg',
            thumb: '/images/gallery/2024/thumbs/fest-2.jpg',
            title: 'Дефиле-конкурс',
            description: 'Участники дефиле демонстрируют свои костюмы',
            date: '2024-10-27'
          },
          {
            type: 'video',
            src: '/videos/gallery/2024/highlight.mp4',
            thumb: '/images/gallery/2024/thumbs/video-1.jpg',
            title: 'Лучшие моменты фестиваля',
            description: 'Видео-подборка самых ярких моментов',
            date: '2024-10-27'
          }
        ]
      },
      'cosplay-2024': {
        title: 'Косплеи 2024',
        items: [
          {
            type: 'image',
            src: '/images/gallery/cosplay/cos-1.jpg',
            thumb: '/images/gallery/cosplay/thumbs/cos-1.jpg',
            title: 'Лучший мужской косплей',
            description: 'Победитель в номинации "Лучший мужской косплей"',
            date: '2024-10-27'
          }
        ]
      }
    };

    await new Promise(resolve => setTimeout(resolve, 300));
    return mockGalleries[galleryId] || { items: [] };
  },

  showItem(index) {
    if (index < 0 || index >= this.items.length) return;

    const item = this.items[index];
    const container = this.modal.querySelector('.gallery-media-container');
    
    // Add loading state
    container.classList.add('loading');
    
    if (item.type === 'video') {
      this.showVideo(item, container);
    } else {
      this.showImage(item, container);
    }

    // Update info
    this.updateInfo(item, index);
    
    // Update thumbnails
    this.updateThumbnails(index);
    
    this.currentIndex = index;
  },

  showImage(item, container) {
    const img = new Image();
    
    img.onload = () => {
      container.innerHTML = `
        <div class="gallery-image-wrapper">
          <img src="${item.src}" alt="${item.title}" class="gallery-image">
          <div class="image-zoom-controls">
            <button class="zoom-in" title="Увеличить">
              <svg width="20" height="20" fill="currentColor">
                <path d="M15.5 14h-.79l-.28-.27A6.5 6.5 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
                <path d="M12 10h-2v2H9v-2H7V9h2V7h1v2h2v1z"/>
              </svg>
            </button>
            <button class="zoom-out" title="Уменьшить">
              <svg width="20" height="20" fill="currentColor">
                <path d="M15.5 14h-.79l-.28-.27A6.5 6.5 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
                <path d="M7 9h5v1H7z"/>
              </svg>
            </button>
          </div>
        </div>
      `;
      
      container.classList.remove('loading');
      this.setupImageZoom(container.querySelector('.gallery-image'));
    };

    img.onerror = () => {
      container.innerHTML = `
        <div class="gallery-error">
          <p>Ошибка загрузки изображения</p>
        </div>
      `;
      container.classList.remove('loading');
    };

    img.src = item.src;
  },

  showVideo(item, container) {
    container.innerHTML = `
      <div class="gallery-video-wrapper">
        <video class="gallery-video" controls preload="metadata">
          <source src="${item.src}" type="video/mp4">
          Ваш браузер не поддерживает видео.
        </video>
        <div class="video-overlay">
          <button class="video-play-btn">
            <svg width="48" height="48" fill="currentColor">
              <path d="M8 5v14l11-7z"/>
            </svg>
          </button>
        </div>
      </div>
    `;

    const video = container.querySelector('.gallery-video');
    const playBtn = container.querySelector('.video-play-btn');
    const overlay = container.querySelector('.video-overlay');

    video.addEventListener('loadedmetadata', () => {
      container.classList.remove('loading');
    });

    video.addEventListener('play', () => {
      overlay.style.display = 'none';
    });

    video.addEventListener('pause', () => {
      overlay.style.display = 'flex';
    });

    playBtn.addEventListener('click', () => {
      video.play();
    });
  },

  setupImageZoom(img) {
    let scale = 1;
    let isDragging = false;
    let startX, startY, translateX = 0, translateY = 0;

    const zoomIn = this.modal.querySelector('.zoom-in');
    const zoomOut = this.modal.querySelector('.zoom-out');

    zoomIn.addEventListener('click', () => {
      scale = Math.min(scale * 1.5, 4);
      this.updateImageTransform(img, scale, translateX, translateY);
    });

    zoomOut.addEventListener('click', () => {
      scale = Math.max(scale / 1.5, 1);
      if (scale === 1) {
        translateX = 0;
        translateY = 0;
      }
      this.updateImageTransform(img, scale, translateX, translateY);
    });

    // Double-click to zoom
    img.addEventListener('dblclick', () => {
      if (scale === 1) {
        scale = 2;
      } else {
        scale = 1;
        translateX = 0;
        translateY = 0;
      }
      this.updateImageTransform(img, scale, translateX, translateY);
    });

    // Drag to pan when zoomed
    img.addEventListener('mousedown', (e) => {
      if (scale <= 1) return;
      
      isDragging = true;
      startX = e.clientX - translateX;
      startY = e.clientY - translateY;
      img.style.cursor = 'grabbing';
    });

    document.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      
      translateX = e.clientX - startX;
      translateY = e.clientY - startY;
      this.updateImageTransform(img, scale, translateX, translateY);
    });

    document.addEventListener('mouseup', () => {
      isDragging = false;
      img.style.cursor = scale > 1 ? 'grab' : 'default';
    });

    // Wheel zoom
    img.addEventListener('wheel', (e) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? 0.9 : 1.1;
      scale = Math.min(Math.max(scale * delta, 1), 4);
      
      if (scale === 1) {
        translateX = 0;
        translateY = 0;
      }
      
      this.updateImageTransform(img, scale, translateX, translateY);
    });
  },

  updateImageTransform(img, scale, translateX, translateY) {
    img.style.transform = `scale(${scale}) translate(${translateX}px, ${translateY}px)`;
    img.style.cursor = scale > 1 ? 'grab' : 'default';
  },

  renderThumbnails() {
    const container = this.modal.querySelector('.gallery-thumbnails');
    const thumbnails = this.items.map((item, index) => `
      <button class="gallery-thumb" data-index="${index}" title="${item.title}">
        <img src="${item.thumb}" alt="${item.title}">
        ${item.type === 'video' ? '<div class="thumb-video-icon">▶</div>' : ''}
      </button>
    `).join('');
    
    container.innerHTML = thumbnails;
  },

  updateInfo(item, index) {
    const title = this.modal.querySelector('.gallery-title');
    const description = this.modal.querySelector('.gallery-description');
    const counter = this.modal.querySelector('.gallery-counter');
    const date = this.modal.querySelector('.gallery-date');

    title.textContent = item.title;
    description.textContent = item.description;
    counter.textContent = `${index + 1} из ${this.items.length}`;
    
    if (item.date) {
      const formattedDate = new Date(item.date).toLocaleDateString('ru-RU');
      date.textContent = formattedDate;
    } else {
      date.textContent = '';
    }
  },

  updateThumbnails(currentIndex) {
    const thumbnails = this.modal.querySelectorAll('.gallery-thumb');
    thumbnails.forEach((thumb, index) => {
      thumb.classList.toggle('active', index === currentIndex);
    });

    // Scroll active thumbnail into view
    const activeThumbnail = thumbnails[currentIndex];
    if (activeThumbnail) {
      activeThumbnail.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'nearest'
      });
    }
  },

  updateControls() {
    const prevBtn = this.modal.querySelector('.gallery-prev');
    const nextBtn = this.modal.querySelector('.gallery-next');

    prevBtn.disabled = this.currentIndex <= 0;
    nextBtn.disabled = this.currentIndex >= this.items.length - 1;
  },

  prev() {
    if (this.currentIndex > 0) {
      this.showItem(this.currentIndex - 1);
      this.updateControls();
    }
  },

  next() {
    if (this.currentIndex < this.items.length - 1) {
      this.showItem(this.currentIndex + 1);
      this.updateControls();
    }
  },

  goTo(index) {
    if (index >= 0 && index < this.items.length) {
      this.showItem(index);
      this.updateControls();
    }
  },

  close() {
    this.isOpen = false;
    this.modal.classList.remove('active');
    document.body.classList.remove('gallery-open');
    
    // Pause any playing videos
    const video = this.modal.querySelector('.gallery-video');
    if (video) {
      video.pause();
    }
  },

  async downloadCurrent() {
    if (!this.items[this.currentIndex]) return;

    const item = this.items[this.currentIndex];
    try {
      const response = await fetch(item.src);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = item.title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download failed:', error);
    }
  },

  shareCurrent() {
    if (!this.items[this.currentIndex]) return;

    const item = this.items[this.currentIndex];
    const shareData = {
      title: item.title,
      text: item.description,
      url: window.location.href
    };

    if (navigator.share) {
      navigator.share(shareData).catch(console.error);
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(shareData.url).then(() => {
        // Show success message
        this.showShareSuccess();
      }).catch(() => {
        // Show share modal with social links
        this.showShareModal(shareData);
      });
    }
  },

  showShareSuccess() {
    const message = document.createElement('div');
    message.className = 'share-success-message';
    message.textContent = 'Ссылка скопирована в буфер обмена';
    this.modal.querySelector('.gallery-actions').appendChild(message);
    
    setTimeout(() => {
      message.remove();
    }, 2000);
  },

  showShareModal(shareData) {
    const shareModal = Modal.createModal('share-modal', 'Поделиться', `
      <div class="share-options">
        <p>Поделитесь этим изображением:</p>
        <div class="share-buttons">
          <a href="https://vk.com/share.php?url=${encodeURIComponent(shareData.url)}&title=${encodeURIComponent(shareData.title)}" 
             target="_blank" class="share-btn share-vk">
            <svg width="24" height="24" fill="currentColor"><use href="#icon-vk"></use></svg>
            ВКонтакте
          </a>
          <a href="https://t.me/share/url?url=${encodeURIComponent(shareData.url)}&text=${encodeURIComponent(shareData.title)}" 
             target="_blank" class="share-btn share-telegram">
            <svg width="24" height="24" fill="currentColor"><use href="#icon-telegram"></use></svg>
            Telegram
          </a>
        </div>
        <div class="share-link">
          <input type="text" value="${shareData.url}" readonly class="share-url-input">
          <button class="btn btn-outline copy-link-btn">Копировать</button>
        </div>
      </div>
    `);

    Modal.open('share-modal');

    // Handle copy button
    shareModal.querySelector('.copy-link-btn').addEventListener('click', () => {
      const input = shareModal.querySelector('.share-url-input');
      input.select();
      document.execCommand('copy');
      
      const btn = shareModal.querySelector('.copy-link-btn');
      btn.textContent = 'Скопировано!';
      setTimeout(() => {
        btn.textContent = 'Копировать';
      }, 2000);
    });
  },

  preloadImages() {
    // Preload next/previous images for smooth navigation
    const preloadNext = () => {
      const nextIndex = this.currentIndex + 1;
      if (nextIndex < this.items.length) {
        this.preloadImage(this.items[nextIndex].src);
      }
    };

    const preloadPrev = () => {
      const prevIndex = this.currentIndex - 1;
      if (prevIndex >= 0) {
        this.preloadImage(this.items[prevIndex].src);
      }
    };

    // Call preload functions when showing items
    const originalShowItem = this.showItem.bind(this);
    this.showItem = function(index) {
      originalShowItem(index);
      setTimeout(() => {
        preloadNext();
        preloadPrev();
      }, 500);
    };
  },

  preloadImage(src) {
    if (this.preloadedImages.has(src)) return;

    const img = new Image();
    img.onload = () => {
      this.preloadedImages.set(src, true);
    };
    img.src = src;
  },

  // Slideshow functionality
  toggleSlideshow() {
    if (this.slideshowInterval) {
      this.stopSlideshow();
    } else {
      this.startSlideshow();
    }
  },

  startSlideshow(interval = 3000) {
    this.slideshowInterval = setInterval(() => {
      if (this.currentIndex < this.items.length - 1) {
        this.next();
      } else {
        this.goTo(0); // Loop back to start
      }
    }, interval);

    // Show slideshow indicator
    const indicator = document.createElement('div');
    indicator.className = 'slideshow-indicator';
    indicator.innerHTML = `
      <span>Слайдшоу</span>
      <button class="slideshow-stop">Остановить</button>
    `;
    this.modal.querySelector('.gallery-container').appendChild(indicator);

    indicator.querySelector('.slideshow-stop').addEventListener('click', () => {
      this.stopSlideshow();
    });
  },

  stopSlideshow() {
    if (this.slideshowInterval) {
      clearInterval(this.slideshowInterval);
      this.slideshowInterval = null;
    }

    const indicator = this.modal.querySelector('.slideshow-indicator');
    if (indicator) {
      indicator.remove();
    }
  }
};

// Export for use in main.js
window.Gallery = Gallery;