// =============================================================================
// БЕЗОПАСНАЯ АУТЕНТИФИКАЦИЯ И ФУНКЦИИ САЙТА
// =============================================================================

console.log('web.js loaded');

document.addEventListener('DOMContentLoaded', function () {
    console.log('DOM loaded');
    initLoginModal();
    loadCategories();
    loadSlider();
    initAnimations();
    initSmoothScroll();
    checkAdminSession();
});

// =============================================================================
// АУТЕНТИФИКАЦИЯ
// =============================================================================

function initLoginModal() {
    console.log('initLoginModal called');
    
    const adminIcon = document.getElementById('adminIcon');
    const loginModal = document.getElementById('loginModal');
    const closeModal = document.getElementById('closeModal');
    const loginForm = document.getElementById('loginForm');
    
    console.log('adminIcon:', adminIcon);
    console.log('loginModal:', loginModal);
    
    if (adminIcon) {
        adminIcon.addEventListener('click', function() {
            console.log('adminIcon clicked');
            if (loginModal) {
                loginModal.classList.add('active');
            }
        });
    }
    
    if (closeModal && loginModal) {
        closeModal.addEventListener('click', function() {
            loginModal.classList.remove('active');
        });
    }
    
    if (loginModal) {
        loginModal.addEventListener('click', function(e) {
            if (e.target === loginModal) {
                loginModal.classList.remove('active');
            }
        });
    }
    
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
}

async function handleLogin(e) {
    e.preventDefault();
    console.log('handleLogin called');
    
    const loginEmail = document.getElementById('loginEmail');
    const loginPassword = document.getElementById('loginPassword');
    const loginError = document.getElementById('loginError');
    const loginForm = document.getElementById('loginForm');
    
    if (!loginEmail || !loginPassword) {
        console.error('Form fields not found');
        return;
    }
    
    const email = loginEmail.value.trim();
    const password = loginPassword.value;
    
    console.log('Login attempt with email:', email);
    
    const submitBtn = loginForm.querySelector('button[type="submit"]');
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Вход...';
    }
    
    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email: email, password: password })
        });
        
        console.log('Login response status:', response.status);
        const data = await response.json();
        console.log('Login response:', data);
        
        if (response.ok && data.success) {
            sessionStorage.setItem('sessionToken', data.sessionToken);
            sessionStorage.setItem('adminEmail', data.email);
            
            if (loginModal) {
                loginModal.classList.remove('active');
            }
            loginForm.reset();
            
            setTimeout(function() {
                window.location.href = 'admin.html';
            }, 300);
        } else {
            if (loginError) {
                loginError.textContent = data.error || 'Неверный email или пароль';
                loginError.style.display = 'block';
            }
        }
    } catch (error) {
        console.error('Login error:', error);
        if (loginError) {
            loginError.textContent = 'Ошибка соединения';
            loginError.style.display = 'block';
        }
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Войти';
        }
    }
}

function checkAdminSession() {
    const sessionToken = sessionStorage.getItem('sessionToken');
    if (sessionToken) {
        const adminIcon = document.getElementById('adminIcon');
        if (adminIcon) {
            adminIcon.style.background = 'rgba(111, 143, 111, 0.6)';
            adminIcon.style.boxShadow = '0 0 10px rgba(111, 143, 111, 0.5)';
        }
    }
}

// =============================================================================
// КАТЕГОРИИ
// =============================================================================

function loadCategories() {
    const categories = [
        { name: 'Декоративные свечи', image: 'https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6', link: 'catalog/web.html' },
        { name: 'Декоративное мыло', image: 'https://avatars.mds.yandex.net/i?id=770e23bd6a5e93cce64d743d32f967a883b2fd39-5333619-images-thumbs&n=13', link: 'catalog/web.html' },
        { name: 'Эпоксидные изделия', image: 'https://avatars.mds.yandex.net/i?id=ca2b7fdef602f8824fd044c4e55ca823_l-4034590-images-thumbs&n=13', link: 'catalog/web.html' },
        { name: 'Брелоки', image: 'https://img.joomcdn.net/ec1cebbde96d8dbdb868580727aab120f52a932e_original.jpeg', link: 'catalog/web.html' },
        { name: 'Новогодние игрушки', image: 'https://avatars.mds.yandex.net/i?id=bdecf6a6471ee9bd996a53c7a63204b79ce19485-4865634-images-thumbs&n=13', link: 'catalog/web.html' },
        { name: 'Декоративно-прикладное искусство', image: 'https://avatars.mds.yandex.net/i?id=7ff454cfda5e355b0676929b5e9be7a41dd883e9-5869507-images-thumbs&n=13', link: 'catalog/web.html' }
    ];

    const grid = document.getElementById('categoriesGrid');
    if (!grid) return;

    grid.innerHTML = categories.map(function(cat) {
        return '<div class="category-card">' +
            '<div class="category-card__image">' +
            '<img src="' + cat.image + '" alt="' + cat.name + '">' +
            '</div>' +
            '<h3 class="category-card__title">' + cat.name + '</h3>' +
            '<a href="' + cat.link + '" class="category-card__link">Перейти <i class="fas fa-arrow-right"></i></a>' +
            '</div>';
    }).join('');
}

// =============================================================================
// СЛАЙДЕР
// =============================================================================

function loadSlider() {
    const slides = [
        {
            title: 'Свечи ручной работы',
            price: 'от 350 ₽',
            features: ['100% натуральный соевый воск', 'Ароматы премиум-класса', 'Ручная работа с любовью'],
            image: 'https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6'
        },
        {
            title: 'Брелоки из дерева',
            price: 'от 350 ₽',
            features: ['Натуральное дерево', 'Уникальный дизайн', 'Ручная работа'],
            image: 'https://avatars.mds.yandex.net/i?id=365329d37554db87db7fae793e12891a00b65e0c-4599759-images-thumbs&n=13'
        },
        {
            title: 'Подарочные наборы',
            price: 'от 1500 ₽',
            features: ['Свеча + брелок', 'Красивая упаковка', 'Открытка в подарок'],
            image: 'https://avatars.mds.yandex.net/i?id=d5961d1d103d1edf7f54a36194a8b2b4b38d829f-16886177-images-thumbs&n=13'
        }
    ];

    const track = document.getElementById('sliderTrack');
    const dotsContainer = document.getElementById('sliderDots');
    if (!track || !dotsContainer) return;

    var trackHtml = '';
    var dotsHtml = '';
    
    for (var i = 0; i < slides.length; i++) {
        var slide = slides[i];
        var featuresHtml = '';
        for (var j = 0; j < slide.features.length; j++) {
            featuresHtml += '<li><i class="fas fa-check-circle"></i> ' + slide.features[j] + '</li>';
        }
        
        trackHtml += '<div class="slider-slide">' +
            '<div class="slide-content slide-content--compact">' +
            '<div class="slide-text">' +
            '<h3>' + slide.title + '</h3>' +
            '<div class="slide-price">' + slide.price + '</div>' +
            '<ul class="slide-features slide-features--compact">' + featuresHtml + '</ul>' +
            '<a href="catalog/web.html" class="slide-button slide-button--compact">Выбрать <i class="fas fa-arrow-right"></i></a>' +
            '</div>' +
            '<div class="slide-image slide-image--compact">' +
            '<img src="' + slide.image + '" alt="' + slide.title + '">' +
            '</div>' +
            '</div>' +
            '</div>';
        
        dotsHtml += '<span class="dot' + (i === 0 ? ' active' : '') + '" data-index="' + i + '"></span>';
    }
    
    track.innerHTML = trackHtml;
    dotsContainer.innerHTML = dotsHtml;

    var currentIndex = 0;
    var totalSlides = slides.length;
    var autoInterval = null;

    function updateSlider(index) {
        track.style.transform = 'translateX(-' + (index * 100) + '%)';
        var dots = document.querySelectorAll('.dot');
        for (var i = 0; i < dots.length; i++) {
            dots[i].classList.toggle('active', i === index);
        }
        currentIndex = index;
    }

    function nextSlide() {
        updateSlider((currentIndex + 1) % totalSlides);
    }

    function startAutoSlide() {
        if (autoInterval) clearInterval(autoInterval);
        autoInterval = setInterval(nextSlide, 4000);
    }

    function stopAutoSlide() {
        if (autoInterval) clearInterval(autoInterval);
    }

    var dots = document.querySelectorAll('.dot');
    for (var i = 0; i < dots.length; i++) {
        dots[i].addEventListener('click', function() {
            stopAutoSlide();
            updateSlider(parseInt(this.getAttribute('data-index')));
            startAutoSlide();
        });
    }

    var container = document.querySelector('.slider-container');
    if (container) {
        container.addEventListener('mouseenter', stopAutoSlide);
        container.addEventListener('mouseleave', startAutoSlide);
    }

    startAutoSlide();
}

// =============================================================================
// АНИМАЦИИ
// =============================================================================

function initAnimations() {
    var observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    var observer = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    var elements = document.querySelectorAll('.hero__content, .hero__image, .category-card, .advantage-card, .about__content, .about__image');
    elements.forEach(function(element) {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
        observer.observe(element);
    });
}

// =============================================================================
// ПЛАВНАЯ ПРОКРУТКА
// =============================================================================

function initSmoothScroll() {
    var links = document.querySelectorAll('.nav-menu a, .btn');
    links.forEach(function(link) {
        link.addEventListener('click', function(e) {
            var href = this.getAttribute('href');
            if (href && href.startsWith('#')) {
                e.preventDefault();
                var target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });
}
