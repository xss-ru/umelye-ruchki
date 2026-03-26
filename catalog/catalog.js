const PRODUCTS_FILE = 'products.json';

let products = [];
let currentCategory = 'all';

document.addEventListener('DOMContentLoaded', function () {
    loadProducts();
    initTabs();
    initModal();
    checkCatalogUpdate();
});

async function loadProducts() {
    const grid = document.getElementById('productsGrid');
    if (!grid) return;

    grid.innerHTML = '<div class="loading">Загрузка товаров...</div>';

    try {
        const response = await fetch(PRODUCTS_FILE);
        if (response.ok) {
            products = await response.json();
        } else {
            products = getDefaultProducts();
        }
        renderProducts();
    } catch (error) {
        console.error('Error loading products:', error);
        products = getDefaultProducts();
        renderProducts();
    }
}

function getDefaultProducts() {
    return [
        {
            id: 1,
            name: 'Букет "Полевые цветы"',
            category: 'soap',
            description: 'Мыльный букет с ромашками и клубникой',
            price: 850,
            image: ''
        },
        {
            id: 2,
            name: 'Букет "Нежность"',
            category: 'soap',
            description: 'Мыльные розы в фиолетовой коробке',
            price: 1200,
            image: ''
        },
        {
            id: 3,
            name: 'Набор "Розовый сад"',
            category: 'candles',
            description: 'Свечи в форме роз в подарочной корзине',
            price: 1500,
            image: ''
        },
        {
            id: 4,
            name: 'Брошь "Память"',
            category: 'brooches',
            description: 'Георгиевская лента с розовыми цветами',
            price: 350,
            image: ''
        },
        {
            id: 5,
            name: 'Сувенир "Белая сова"',
            category: 'xmas',
            description: 'Новогодняя сова с колокольчиком',
            price: 450,
            image: ''
        },
        {
            id: 6,
            name: 'Брелок "Ромашки"',
            category: 'epoxy',
            description: 'Эпоксидная смола с сухоцветами ромашек',
            price: 550,
            image: ''
        },
        {
            id: 7,
            name: 'Набор "Цветочная композиция"',
            category: 'gifts',
            description: 'Свечи и декор в подарочной корзине',
            price: 2100,
            image: ''
        }
    ];
}

function renderProducts() {
    const grid = document.getElementById('productsGrid');
    if (!grid) return;

    const filteredProducts = currentCategory === 'all'
        ? products
        : products.filter(p => p.category === currentCategory);

    if (filteredProducts.length === 0) {
        grid.innerHTML = '<div class="loading">В этой категории пока нет товаров</div>';
        return;
    }

    const categoryColors = {
        soap: '#a3d0c0',
        candles: '#f5b7b1',
        brooches: '#ff6b6b',
        xmas: '#f8c291',
        epoxy: '#d4b5e8',
        gifts: '#e8b4b8'
    };

    grid.innerHTML = filteredProducts.map((product, index) => `
        <div class="product-card" data-category="${product.category}" style="animation-delay: ${index * 0.05}s">
            <div class="product-image">
                ${product.image ?
            `<img src="${product.image}" alt="${product.name}">` :
            `<div class="product-placeholder" style="background: ${categoryColors[product.category] || '#b8cfc0'}; height: 100%; display: flex; align-items: center; justify-content: center;">
                        <i class="fas fa-gift" style="font-size: 60px; color: white;"></i>
                    </div>`
        }
                <div class="product-overlay">
                    <button class="btn-quickview" data-id="${product.id}">Быстрый просмотр</button>
                </div>
            </div>
            <div class="product-info">
                <h3>${escapeHtml(product.name)}</h3>
                <p class="product-desc">${escapeHtml(product.description)}</p>
                <div class="product-price">${product.price} ₽</div>
            </div>
        </div>
    `).join('');

    document.querySelectorAll('.btn-quickview').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const productId = parseInt(btn.dataset.id);
            const product = products.find(p => p.id === productId);
            if (product) {
                showModal(product);
            }
        });
    });
}

function escapeHtml(str) {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function initTabs() {
    const tabs = document.querySelectorAll('.tab-btn');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentCategory = tab.dataset.category;
            renderProducts();
        });
    });
}

function initModal() {
    const modal = document.getElementById('modal');
    const modalClose = document.getElementById('modalClose');

    if (modalClose) {
        modalClose.addEventListener('click', () => {
            modal.classList.remove('active');
        });
    }

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });
}

function showModal(product) {
    const modal = document.getElementById('modal');
    const modalBody = document.getElementById('modalBody');

    if (!modal || !modalBody) return;

    const categoryNames = {
        soap: 'Мыло',
        candles: 'Свечи',
        brooches: 'Броши к 9 Мая',
        xmas: 'Новогодние товары',
        epoxy: 'Эпоксидные изделия',
        gifts: 'Подарочные наборы'
    };

    modalBody.innerHTML = `
        ${product.image ?
            `<img src="${product.image}" alt="${product.name}">` :
            `<div style="height: 200px; background: linear-gradient(135deg, #6f8f6f, #8faa8f); border-radius: 20px; display: flex; align-items: center; justify-content: center; margin-bottom: 20px;">
                <i class="fas fa-gift" style="font-size: 80px; color: white;"></i>
            </div>`
        }
        <h2>${escapeHtml(product.name)}</h2>
        <p><strong>Категория:</strong> ${categoryNames[product.category] || product.category}</p>
        <p>${escapeHtml(product.description)}</p>
        <div style="font-size: 28px; font-weight: 700; color: #6f8f6f; margin: 20px 0;">${product.price} ₽</div>
        <button class="btn-quickview" style="width: 100%; padding: 12px;" onclick="closeModalAndRedirect()">Перейти к покупке</button>
    `;

    modal.classList.add('active');
}

function closeModalAndRedirect() {
    const modal = document.getElementById('modal');
    if (modal) {
        modal.classList.remove('active');
    }
    window.location.href = '../web.html#contacts';
}

function checkCatalogUpdate() {
    if (localStorage.getItem('catalogNeedsUpdate') === 'true') {
        localStorage.removeItem('catalogNeedsUpdate');
        loadProducts();
    }

    window.addEventListener('focus', () => {
        if (localStorage.getItem('catalogNeedsUpdate') === 'true') {
            localStorage.removeItem('catalogNeedsUpdate');
            loadProducts();
        }
    });
}