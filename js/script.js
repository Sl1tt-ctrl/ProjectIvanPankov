// ============================================
// УЧУСЬ.РФ - Основной JavaScript
// ============================================

// ---------- ХРАНИЛИЩЕ ДАННЫХ ----------
const DB = {
    users: JSON.parse(localStorage.getItem('users')) || [],
    applications: JSON.parse(localStorage.getItem('applications')) || [],
    reviews: JSON.parse(localStorage.getItem('reviews')) || [],
    currentUser: JSON.parse(localStorage.getItem('currentUser')) || null,
    nextAppId: parseInt(localStorage.getItem('nextAppId')) || 1,
};

function saveDB() {
    localStorage.setItem('users', JSON.stringify(DB.users));
    localStorage.setItem('applications', JSON.stringify(DB.applications));
    localStorage.setItem('reviews', JSON.stringify(DB.reviews));
    localStorage.setItem('currentUser', JSON.stringify(DB.currentUser));
    localStorage.setItem('nextAppId', String(DB.nextAppId));
}

// ---------- ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ----------
function showToast(message, type = 'info') {
    const existing = document.querySelector('.toast-notification');
    if (existing) existing.remove();
    
    const toast = document.createElement('div');
    toast.className = `toast-notification ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.add('hide');
        setTimeout(() => toast.remove(), 400);
    }, 3500);
}

function formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString('ru-RU');
}

function getStatusBadge(status) {
    const classes = {
        'Новая': 'status-new',
        'Идет обучение': 'status-learning',
        'Обучение завершено': 'status-completed'
    };
    return `<span class="status-badge ${classes[status] || ''}">${status}</span>`;
}

// ---------- ВАЛИДАЦИЯ ----------
function validateLogin(login) {
    const regex = /^[a-zA-Z0-9]{6,}$/;
    return regex.test(login);
}

function validatePassword(password) {
    return password.length >= 8;
}

function validateEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

function validatePhone(phone) {
    const digits = phone.replace(/\D/g, '');
    return digits.length >= 10;
}

// ---------- СТРАНИЦА РЕГИСТРАЦИИ ----------
if (document.getElementById('registerForm')) {
    const form = document.getElementById('registerForm');
    const loginInput = document.getElementById('regLogin');
    const passInput = document.getElementById('regPassword');
    const nameInput = document.getElementById('fullName');
    const phoneInput = document.getElementById('phone');
    const emailInput = document.getElementById('email');
    
    const loginErr = document.getElementById('regLoginError');
    const passErr = document.getElementById('regPasswordError');
    const nameErr = document.getElementById('fullNameError');
    const phoneErr = document.getElementById('phoneError');
    const emailErr = document.getElementById('emailError');
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        let valid = true;
        
        // Логин
        if (!validateLogin(loginInput.value)) {
            loginErr.textContent = 'Логин: минимум 6 символов, только латиница и цифры';
            valid = false;
        } else if (DB.users.some(u => u.login === loginInput.value)) {
            loginErr.textContent = 'Этот логин уже занят';
            valid = false;
        } else {
            loginErr.textContent = '';
        }
        
        // Пароль
        if (!validatePassword(passInput.value)) {
            passErr.textContent = 'Пароль: минимум 8 символов';
            valid = false;
        } else {
            passErr.textContent = '';
        }
        
        // ФИО
        if (nameInput.value.trim().length < 2) {
            nameErr.textContent = 'Введите ваше полное имя';
            valid = false;
        } else {
            nameErr.textContent = '';
        }
        
        // Телефон
        if (!validatePhone(phoneInput.value)) {
            phoneErr.textContent = 'Введите корректный номер телефона';
            valid = false;
        } else {
            phoneErr.textContent = '';
        }
        
        // Email
        if (!validateEmail(emailInput.value)) {
            emailErr.textContent = 'Введите корректный email';
            valid = false;
        } else {
            emailErr.textContent = '';
        }
        
        if (!valid) return;
        
        // Регистрация
        const newUser = {
            login: loginInput.value,
            password: passInput.value,
            fullName: nameInput.value.trim(),
            phone: phoneInput.value.trim(),
            email: emailInput.value.trim(),
            registeredAt: new Date().toISOString()
        };
        
        DB.users.push(newUser);
        saveDB();
        showToast('Регистрация успешна! Теперь войдите в систему.', 'success');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
    });
}

// ---------- СТРАНИЦА ВХОДА ----------
if (document.getElementById('loginForm')) {
    const form = document.getElementById('loginForm');
    const loginInput = document.getElementById('login');
    const passInput = document.getElementById('password');
    const loginErr = document.getElementById('loginError');
    const passErr = document.getElementById('passwordError');
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        loginErr.textContent = '';
        passErr.textContent = '';
        
        const user = DB.users.find(u => u.login === loginInput.value);
        
        if (!user) {
            loginErr.textContent = 'Пользователь с таким логином не найден';
            return;
        }
        
        if (user.password !== passInput.value) {
            passErr.textContent = 'Неверный пароль';
            return;
        }
        
        // Администратор
        if (loginInput.value === 'Admin26' && passInput.value === 'Demo20') {
            DB.currentUser = { login: 'Admin26', isAdmin: true };
            saveDB();
            showToast('Добро пожаловать, Администратор!', 'success');
            setTimeout(() => window.location.href = 'admin.html', 500);
            return;
        }
        
        DB.currentUser = { login: user.login, isAdmin: false };
        saveDB();
        showToast(`Добро пожаловать, ${user.fullName}!`, 'success');
        setTimeout(() => window.location.href = 'profile.html', 500);
    });
}

// ---------- СТРАНИЦА ПРОФИЛЯ ----------
if (document.querySelector('.profile-container')) {
    // Проверка авторизации
    if (!DB.currentUser || DB.currentUser.isAdmin) {
        window.location.href = 'index.html';
    }
    
    const user = DB.users.find(u => u.login === DB.currentUser.login);
    if (!user) {
        window.location.href = 'index.html';
    }
    
    // ---------- СЛАЙДЕР ----------
    function initSlider() {
        const slider = document.querySelector('.slider');
        const slides = document.querySelectorAll('.slide');
        const dotsContainer = document.querySelector('.slider-dots');
        const prevBtn = document.querySelector('.prev-btn');
        const nextBtn = document.querySelector('.next-btn');
        
        if (!slider || slides.length === 0) return;
        
        let currentIndex = 0;
        let autoPlayInterval;
        
        // Создание точек
        dotsContainer.innerHTML = '';
        slides.forEach((_, i) => {
            const dot = document.createElement('span');
            dot.className = 'dot' + (i === 0 ? ' active' : '');
            dot.dataset.index = i;
            dot.addEventListener('click', () => goToSlide(i));
            dotsContainer.appendChild(dot);
        });
        
        function goToSlide(index) {
            if (index < 0) index = slides.length - 1;
            if (index >= slides.length) index = 0;
            currentIndex = index;
            slider.style.transform = `translateX(-${currentIndex * 100}%)`;
            
            document.querySelectorAll('.dot').forEach((dot, i) => {
                dot.classList.toggle('active', i === currentIndex);
            });
        }
        
        function nextSlide() {
            goToSlide(currentIndex + 1);
        }
        
        function prevSlide() {
            goToSlide(currentIndex - 1);
        }
        
        function startAutoPlay() {
            if (autoPlayInterval) clearInterval(autoPlayInterval);
            autoPlayInterval = setInterval(nextSlide, 3000);
        }
        
        function stopAutoPlay() {
            if (autoPlayInterval) {
                clearInterval(autoPlayInterval);
                autoPlayInterval = null;
            }
        }
        
        prevBtn.addEventListener('click', () => {
            stopAutoPlay();
            prevSlide();
            startAutoPlay();
        });
        
        nextBtn.addEventListener('click', () => {
            stopAutoPlay();
            nextSlide();
            startAutoPlay();
        });
        
        // Пауза при наведении
        const container = document.querySelector('.slider-container');
        container.addEventListener('mouseenter', stopAutoPlay);
        container.addEventListener('mouseleave', startAutoPlay);
        
        startAutoPlay();
    }
    
    // ---------- ЗАЯВКИ ПОЛЬЗОВАТЕЛЯ ----------
    function renderUserApplications() {
        const container = document.getElementById('applicationsList');
        const userApps = DB.applications.filter(app => app.userLogin === user.login);
        
        if (userApps.length === 0) {
            container.innerHTML = '<p class="empty-message">У вас пока нет заявок</p>';
            return;
        }
        
        container.innerHTML = userApps.map(app => `
            <div class="application-item" data-id="${app.id}">
                <div class="app-header">
                    <strong>Курс: ${app.course}</strong>
                    ${getStatusBadge(app.status)}
                </div>
                <div class="app-details">
                    Дата начала: ${formatDate(app.startDate)}<br>
                    Способ оплаты: ${app.paymentMethod}
                </div>
            </div>
        `).join('');
    }
    
    // ---------- ОТЗЫВЫ ----------
    function renderReviewSelect() {
        const select = document.getElementById('reviewApplication');
        const userApps = DB.applications.filter(app => 
            app.userLogin === user.login && app.status === 'Обучение завершено'
        );
        
        // Проверяем, есть ли уже отзывы
        const existingReviews = DB.reviews.filter(r => r.userLogin === user.login);
        const reviewedAppIds = existingReviews.map(r => r.applicationId);
        
        const availableApps = userApps.filter(app => !reviewedAppIds.includes(app.id));
        
        select.innerHTML = '<option value="">-- Выберите заявку --</option>';
        availableApps.forEach(app => {
            const option = document.createElement('option');
            option.value = app.id;
            option.textContent = `${app.course} (${formatDate(app.startDate)})`;
            select.appendChild(option);
        });
    }
    
    // Отправка отзыва
    const reviewForm = document.getElementById('reviewForm');
    if (reviewForm) {
        reviewForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const select = document.getElementById('reviewApplication');
            const text = document.getElementById('reviewText');
            const msg = document.getElementById('reviewMessage');
            
            if (!select.value) {
                showToast('Выберите заявку для отзыва', 'error');
                return;
            }
            
            if (!text.value.trim()) {
                showToast('Напишите текст отзыва', 'error');
                return;
            }
            
            const review = {
                id: Date.now(),
                userLogin: user.login,
                applicationId: Number(select.value),
                text: text.value.trim(),
                createdAt: new Date().toISOString()
            };
            
            DB.reviews.push(review);
            saveDB();
            
            msg.textContent = 'Отзыв успешно отправлен! Спасибо!';
            text.value = '';
            renderReviewSelect();
            showToast('Отзыв отправлен!', 'success');
            
            setTimeout(() => { msg.textContent = ''; }, 4000);
        });
    }
    
    // Инициализация
    initSlider();
    renderUserApplications();
    renderReviewSelect();
    
    // Выход
    document.getElementById('logoutBtn')?.addEventListener('click', function(e) {
        e.preventDefault();
        DB.currentUser = null;
        saveDB();
        window.location.href = 'index.html';
    });
}

// ---------- СТРАНИЦА ЗАЯВКИ ----------
if (document.querySelector('.application-container')) {
    if (!DB.currentUser || DB.currentUser.isAdmin) {
        window.location.href = 'index.html';
    }
    
    const form = document.getElementById('applicationForm');
    const msg = document.getElementById('applicationMessage');
    const user = DB.users.find(u => u.login === DB.currentUser.login);
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const course = document.getElementById('courseType').value;
        const startDate = document.getElementById('startDate').value;
        const payment = document.getElementById('paymentMethod').value;
        
        if (!course || !startDate || !payment) {
            showToast('Заполните все поля!', 'error');
            return;
        }
        
        // Проверка формата даты
        const dateRegex = /^\d{2}\.\d{2}\.\d{4}$/;
        if (!dateRegex.test(startDate)) {
            showToast('Дата должна быть в формате ДД.ММ.ГГГГ', 'error');
            return;
        }
        
        const [day, month, year] = startDate.split('.');
        const dateObj = new Date(`${year}-${month}-${day}`);
        if (isNaN(dateObj.getTime())) {
            showToast('Введите корректную дату', 'error');
            return;
        }
        
        const newApp = {
            id: DB.nextAppId++,
            userLogin: user.login,
            userName: user.fullName,
            course: course,
            startDate: dateObj.toISOString(),
            paymentMethod: payment,
            status: 'Новая',
            createdAt: new Date().toISOString()
        };
        
        DB.applications.push(newApp);
        saveDB();
        
        msg.textContent = 'Заявка успешно отправлена! Ожидайте подтверждения.';
        form.reset();
        showToast('Заявка отправлена!', 'success');
        
        setTimeout(() => { msg.textContent = ''; }, 4000);
    });
    
    document.getElementById('logoutBtn2')?.addEventListener('click', function(e) {
        e.preventDefault();
        DB.currentUser = null;
        saveDB();
        window.location.href = 'index.html';
    });
}

// ---------- ПАНЕЛЬ АДМИНИСТРАТОРА ----------
if (document.querySelector('.admin-container')) {
    if (!DB.currentUser || !DB.currentUser.isAdmin) {
        window.location.href = 'index.html';
    }
    
    let currentPage = 1;
    const itemsPerPage = 5;
    
    function renderAdminTable(filter = 'all', sort = 'date-desc') {
        let apps = [...DB.applications];
        
        // Фильтр
        if (filter !== 'all') {
            apps = apps.filter(app => app.status === filter);
        }
        
        // Сортировка
        switch(sort) {
            case 'date-asc':
                apps.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
                break;
            case 'date-desc':
                apps.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                break;
            case 'status':
                apps.sort((a, b) => a.status.localeCompare(b.status));
                break;
        }
        
        // Пагинация
        const totalPages = Math.ceil(apps.length / itemsPerPage) || 1;
        if (currentPage > totalPages) currentPage = totalPages;
        const start = (currentPage - 1) * itemsPerPage;
        const end = start + itemsPerPage;
        const pageItems = apps.slice(start, end);
        
        const tbody = document.getElementById('adminApplicationsBody');
        
        if (pageItems.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="empty-message">Нет заявок</td></tr>';
            document.querySelector('.page-info').textContent = 'Страница 1';
            return;
        }
        
        tbody.innerHTML = pageItems.map(app => `
            <tr>
                <td>${app.id}</td>
                <td>${app.userName || app.userLogin}</td>
                <td>${app.course}</td>
                <td>${formatDate(app.startDate)}</td>
                <td>${app.paymentMethod}</td>
                <td>${getStatusBadge(app.status)}</td>
                <td>
                    <select class="status-change" data-id="${app.id}" style="padding:4px 8px;border-radius:4px;border:1px solid #ced4da;">
                        <option value="Новая" ${app.status === 'Новая' ? 'selected' : ''}>Новая</option>
                        <option value="Идет обучение" ${app.status === 'Идет обучение' ? 'selected' : ''}>Идет обучение</option>
                        <option value="Обучение завершено" ${app.status === 'Обучение завершено' ? 'selected' : ''}>Обучение завершено</option>
                    </select>
                </td>
            </tr>
        `).join('');
        
        document.querySelector('.page-info').textContent = `Страница ${currentPage} из ${totalPages}`;
        
        // Обработчики изменения статуса
        document.querySelectorAll('.status-change').forEach(select => {
            select.addEventListener('change', function() {
                const id = Number(this.dataset.id);
                const newStatus = this.value;
                const app = DB.applications.find(a => a.id === id);
                if (app) {
                    app.status = newStatus;
                    saveDB();
                    showToast(`Статус заявки #${id} изменен на "${newStatus}"`, 'success');
                    renderAdminTable(
                        document.getElementById('statusFilter').value,
                        document.getElementById('sortBy').value
                    );
                }
            });
        });
    }
    
    // Фильтр и сортировка
    document.getElementById('statusFilter')?.addEventListener('change', function() {
        currentPage = 1;
        renderAdminTable(this.value, document.getElementById('sortBy').value);
    });
    
    document.getElementById('sortBy')?.addEventListener('change', function() {
        currentPage = 1;
        renderAdminTable(document.getElementById('statusFilter').value, this.value);
    });
    
    // Пагинация
    document.querySelectorAll('.page-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const apps = DB.applications;
            const filter = document.getElementById('statusFilter').value;
            const sort = document.getElementById('sortBy').value;
            let filtered = [...apps];
            if (filter !== 'all') {
                filtered = filtered.filter(app => app.status === filter);
            }
            const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;
            
            if (this.dataset.page === 'prev' && currentPage > 1) {
                currentPage--;
            } else if (this.dataset.page === 'next' && currentPage < totalPages) {
                currentPage++;
            }
            renderAdminTable(filter, sort);
        });
    });
    
    // Выход админа
    document.getElementById('adminLogout')?.addEventListener('click', function(e) {
        e.preventDefault();
        DB.currentUser = null;
        saveDB();
        window.location.href = 'index.html';
    });
    
    // Инициализация
    renderAdminTable('all', 'date-desc');
}

// ---------- АДМИН-ЛОГИН ЧЕРЕЗ СТРАНИЦУ ВХОДА ----------
// Администратор заходит через обычную форму входа с логином Admin26 и паролем Demo20
// Обработка уже есть в коде страницы входа