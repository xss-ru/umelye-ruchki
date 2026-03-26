// =============================================================================
// БЕЗОПАСНАЯ АДМИН-ПАНЕЛЬ
// =============================================================================

const PRODUCTS_FILE = 'catalog/products.json';
const API_BASE = '';

let products = [];
let csrfToken = null;

document.addEventListener('DOMContentLoaded', function () {
    checkAuth();
    loadProducts();
    initForm();
    initLogout();
});

// =============================================================================
// ПРОВЕРКА АУТЕНТИФИКАЦИИ
// =============================================================================

async function checkAuth() {
    const sessionToken = sessionStorage.getItem('sessionToken');
    
    if (!sessionToken) {
        redirectToLogin();
        return;
    }
    
    try {
        // Проверяем валидность сессии через CSRF endpoint
        const response = await fetch(`${API_BASE}/api/csrf-token`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${sessionToken}`
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            csrfToken = data.csrfToken;
        } else {
            // Сессия невалидна
            sessionStorage.removeItem('sessionToken');
            sessionStorage.removeItem('adminEmail');
            redirectToLogin();
        }
    } catch (error) {
        console.error('Auth check error:', error);
        redirectToLogin();
    }
}

function redirectToLogin() {
    window.location.href = 'web.html';
}

// =============================================================================
// ВЫХОД
// =============================================================================

function initLogout() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
}

async function handleLogout() {
    const sessionToken = sessionStorage.getItem('sessionToken');
    
    try {
        await fetch(`${API_BASE}/api/logout`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${sessionToken}`
            }
        });
    } catch (error) {
        console.error('Logout error:', error);
    } finally {
        sessionStorage.removeItem('sessionToken');
        sessionStorage.removeItem('adminEmail');
        csrfToken = null;
        window.location.href = 'web.html';
    }
}

// =============================================================================
// ЗАГРУЗКА ТОВАРОВ
// =============================================================================

async function loadProducts() {
    const productsList = document.getElementById('productsList');
    if (!productsList) return;

    try {
        const response = await fetch(`${API_BASE}/${PRODUCTS_FILE}`);
        if (response.ok) {
            products = await response.json();
        } else {
            products = [];
        }
        renderProductsList();
    } catch (error) {
        console.error('Error loading products:', error);
        products = [];
        renderProductsList();
    }
}

function renderProductsList() {
    const productsList = document.getElementById('productsList');
    if (!productsList) return;

    if (products.length === 0) {
        productsList.innerHTML = '<div class="loading">Товаров пока нет. Добавьте первый товар!</div>';
        return;
    }

    const categoryNames = {
        soap: 'Мыло',
        candles: 'Свечи',
        brooches: 'Броши к 9 Мая',
        xmas: 'Новогодние товары',
        epoxy: 'Эпоксидные изделия',
        gifts: 'Подарочные наборы'
    };

    productsList.innerHTML = products.map((product, index) => `
        <div class="product-item" data-id="${product.id || index}">
            <div class="product-item-header">
                <span class="product-item-name">${escapeHtml(product.name)}</span>
                <span class="product-item-price">${product.price} ₽</span>
            </div>
            <span class="product-item-category">${escapeHtml(categoryNames[product.category] || product.category)}</span>
            <div class="product-item-desc">${escapeHtml(product.description.substring(0, 100))}${product.description.length > 100 ? '...' : ''}</div>
            <div class="product-item-actions">
                <button class="product-delete" onclick="deleteProduct(${product.id || index})">
                    <i class="fas fa-trash"></i> Удалить
                </button>
            </div>
        </div>
    `).join('');
}

// =============================================================================
// ДОБАВЛЕНИЕ ТОВАРА
// =============================================================================

function initForm() {
    const form = document.getElementById('addProductForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('productName').value.trim();
        const category = document.getElementById('productCategory').value;
        const description = document.getElementById('productDescription').value.trim();
        const price = document.getElementById('productPrice').value;
        const imageUrl = document.getElementById('productImage').value.trim();
        const imageFile = document.getElementById('productImageFile').files[0];

        if (!name || !category || !description || !price) {
            showMessage('Пожалуйста, заполните все обязательные поля', 'error');
            return;
        }

        // Валидация цены
        const priceNum = parseFloat(price);
        if (isNaN(priceNum) || priceNum <= 0 || priceNum > 1000000) {
            showMessage('Неверная цена (должна быть от 0 до 1 000 000)', 'error');
            return;
        }

        // Валидация длины полей
        if (name.length > 200) {
            showMessage('Название слишком длинное (макс. 200 символов)', 'error');
            return;
        }
        if (description.length > 5000) {
            showMessage('Описание слишком длинное (макс. 5000 символов)', 'error');
            return;
        }

        let image = imageUrl;

        if (imageFile) {
            image = await uploadImage(imageFile);
        }

        const newProduct = {
            id: Date.now(),
            name: sanitizeInput(name),
            category: category,
            description: sanitizeInput(description),
            price: priceNum,
            image: image || '',
            createdAt: new Date().toISOString()
        };

        products.push(newProduct);

        await saveProducts();

        form.reset();
        showMessage('Товар успешно добавлен!', 'success');
        renderProductsList();

        localStorage.setItem('catalogNeedsUpdate', 'true');
    });
}

async function uploadImage(file) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = function (e) {
            resolve(e.target.result);
        };
        reader.readAsDataURL(file);
    });
}

// =============================================================================
// СОХРАНЕНИЕ ТОВАРОВ (с CSRF защитой)
// =============================================================================

async function saveProducts() {
    const sessionToken = sessionStorage.getItem('sessionToken');
    
    if (!sessionToken || !csrfToken) {
        showMessage('Ошибка авторизации. Войдите снова.', 'error');
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/api/save-products`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${sessionToken}`,
                'X-CSRF-Token': csrfToken
            },
            body: JSON.stringify(products)
        });

        if (response.status === 401) {
            showMessage('Сессия истекла. Выполните вход снова.', 'error');
            sessionStorage.removeItem('sessionToken');
            sessionStorage.removeItem('adminEmail');
            setTimeout(() => redirectToLogin(), 2000);
            return;
        }

        if (response.status === 403) {
            showMessage('Ошибка безопасности. Обновите страницу.', 'error');
            return;
        }

        if (response.status === 429) {
            showMessage('Слишком много запросов. Подождите немного.', 'error');
            return;
        }

        if (!response.ok) {
            const data = await response.json();
            console.error('Save error:', data.error);
            showMessage(`Ошибка сохранения: ${data.error || 'Неизвестная ошибка'}`, 'error');
        }
    } catch (error) {
        console.error('Error saving products:', error);
        showMessage('Ошибка сети. Проверьте соединение.', 'error');
    }
}

// =============================================================================
// УДАЛЕНИЕ ТОВАРА
// =============================================================================

async function deleteProduct(productId) {
    if (confirm('Вы уверены, что хотите удалить этот товар?')) {
        const index = products.findIndex(p => p.id === productId);
        if (index !== -1) {
            products.splice(index, 1);
            await saveProducts();
            renderProductsList();
            showMessage('Товар удален', 'info');
            localStorage.setItem('catalogNeedsUpdate', 'true');
        }
    }
}

// =============================================================================
// СООБЩЕНИЯ
// =============================================================================

function showMessage(message, type) {
    const messageDiv = document.getElementById('adminMessage');
    if (messageDiv) {
        messageDiv.textContent = message;
        messageDiv.className = `admin-message ${type}`;
        messageDiv.style.display = 'block';

        setTimeout(() => {
            messageDiv.style.display = 'none';
        }, 3000);
    }
}

// =============================================================================
// УТИЛИТЫ
// =============================================================================

function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function sanitizeInput(str) {
    if (!str) return '';
    // Удаляем потенциально опасные теги
    return str
        .replace(/<script[^>]*>.*?<\/script>/gi, '')
        .replace(/javascript:/gi, '')
        .replace(/on\w+\s*=/gi, '');
}
