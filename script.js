// ===== ПЛАВНАЯ ПРОКРУТКА =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const headerOffset = 80;
            const elementPosition = target.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
            window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
        }
    });
});

// ===== FAQ АККОРДЕОН =====
document.querySelectorAll('.faq__question').forEach(question => {
    question.addEventListener('click', () => {
        const item = question.parentElement;
        const isActive = item.classList.contains('active');
        document.querySelectorAll('.faq__item').forEach(i => i.classList.remove('active'));
        if (!isActive) item.classList.add('active');
    });
});

// ===== МАСКА ТЕЛЕФОНА =====
const phoneInput = document.getElementById('phone');
if (phoneInput) {
    phoneInput.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value.startsWith('8')) value = '7' + value.slice(1);
        if (!value.startsWith('7') && value.length > 0) value = '7' + value;
        let formatted = '';
        if (value.length > 0) formatted = '+7';
        if (value.length > 1) formatted += ' (' + value.slice(1, 4);
        if (value.length >= 5) formatted += ') ' + value.slice(4, 7);
        if (value.length >= 8) formatted += '-' + value.slice(7, 9);
        if (value.length >= 10) formatted += '-' + value.slice(9, 11);
        e.target.value = formatted;
    });
}

// ===== ВЫБОР ТАРИФА =====
function selectTariff(tariffValue) {
    document.querySelectorAll('input[name="tariff"]').forEach(radio => {
        if (radio.value === tariffValue) radio.checked = true;
    });
    const regSection = document.getElementById('register');
    if (regSection) regSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ===== АНИМАЦИЯ ПРИ СКРОЛЛЕ =====
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

document.querySelectorAll('.benefits__card, .audience__card, .program__module, .tariff__card').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
});

// ===== ПЛАВАЮЩЕЕ МЕНЮ =====
function toggleFloatingMenu() {
    const menu = document.querySelector('.floating-contact__menu');
    if (menu) menu.classList.toggle('active');
}
document.addEventListener('click', function(event) {
    const contact = document.querySelector('.floating-contact');
    const menu = document.querySelector('.floating-contact__menu');
    if (contact && menu && !contact.contains(event.target)) menu.classList.remove('active');
});

// ===== УНИВЕРСАЛЬНЫЙ РАЗБОР ОТВЕТА FORMSUBMIT =====
// FormSubmit возвращает 200 OK даже в ситуации, когда нужно подтвердить email для нового домена,
// поэтому мы не можем доверять одному только response.ok — нужно смотреть тело ответа.
function parseFormSubmitResponse(response, text) {
    // Пробуем распарсить как JSON
    let data = null;
    try { data = JSON.parse(text); } catch (e) { /* это HTML, не JSON */ }
    if (data) {
        if (data.success === 'true' || data.success === true) {
            return { ok: true, kind: 'success' };
        }
        return { ok: false, kind: 'error', message: data.message || 'FormSubmit вернул success=false' };
    }
    // HTML-ответ: ищем ключевые фразы FormSubmit
    const lower = text.toLowerCase();
    if (lower.includes('confirm your email') || lower.includes('activate your form') || lower.includes('please confirm')) {
        return {
            ok: false,
            kind: 'needs_activation',
            message: 'FormSubmit требует повторной активации email для нового домена. Зайдите в mars265@mail.ru и подтвердите письмо от FormSubmit.'
        };
    }
    if (lower.includes('sorry') && lower.includes('unable')) {
        return { ok: false, kind: 'blocked', message: 'FormSubmit заблокировал отправку (возможно, превышен лимит или домен в чёрном списке).' };
    }
    if (response.ok) return { ok: true, kind: 'success' };
    return { ok: false, kind: 'error', message: 'Сервер вернул статус ' + response.status };
}

function showFormError(errEl, alertFallback, text) {
    if (errEl) {
        errEl.style.display = 'block';
        errEl.textContent = text;
        errEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
        alert(text);
    }
}

// ===== ОБРАБОТКА ФОРМЫ РЕГИСТРАЦИИ =====
const registrationForm = document.getElementById('registrationForm');
if (registrationForm) {
    // Кнопка "Выписать счёт" — она type="button", поэтому submit-событие формы её не видит.
    // Вешаем отдельный клик-обработчик, который меняет тему письма и отправляет форму.
    const btnInvoice = document.getElementById('btnInvoice');
    if (btnInvoice) {
        btnInvoice.addEventListener('click', function() {
            const subjectField = document.getElementById('formSubject');
            if (subjectField) {
                subjectField.value = '📄 ЗАПРОС СЧЁТА НА ОПЛАТУ — курс «Транспортный юрист»';
            }
            // Программно вызываем submit — это запустит наш submit-обработчик
            if (registrationForm.requestSubmit) {
                registrationForm.requestSubmit();
            } else {
                // Fallback для старых браузеров: submit() напрямую (но тогда обработчик не сработает,
                // поэтому отправляем вручную через fetch)
                registrationForm.dispatchEvent(new Event('submit', { cancelable: true }));
            }
        });
    }

    registrationForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = submitBtn ? submitBtn.innerHTML : 'Отправить';

        if (submitBtn) { submitBtn.disabled = true; submitBtn.innerText = 'Отправка...'; }
        // Прячем возможное предыдущее сообщение об ошибке
        const errMsg = document.getElementById('formErrorMessage');
        if (errMsg) errMsg.style.display = 'none';

        fetch(this.action, { method: 'POST', body: formData, headers: { 'Accept': 'application/json' } })
        .then(response => response.text().then(text => ({ response, text })))
        .then(({ response, text }) => {
            const result = parseFormSubmitResponse(response, text);
            console.log('FormSubmit ответ:', result, '\nТело ответа (первые 500 символов):', text.substring(0, 500));
            if (result.ok) {
                this.style.display = 'none';
                const msg = document.getElementById('successMessage');
                if (msg) { msg.style.display = 'block'; msg.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
            } else {
                if (submitBtn) { submitBtn.disabled = false; submitBtn.innerHTML = originalText; }
                let userText;
                if (result.kind === 'needs_activation') {
                    userText = 'Заявка не дошла: FormSubmit требует повторной активации email для нового домена. Зайдите в mars265@mail.ru, откройте письмо от FormSubmit и подтвердите ссылку. Либо позвоните нам: +7 (911) 028-68-46.';
                } else if (result.kind === 'blocked') {
                    userText = 'FormSubmit заблокировал отправку. Позвоните нам: +7 (911) 028-68-46.';
                } else {
                    userText = 'Не удалось отправить заявку (' + (result.message || 'ошибка сервера') + '). Позвоните нам: +7 (911) 028-68-46.';
                }
                showFormError(errMsg, true, userText);
                console.error('FormSubmit ошибка:', result);
            }
        })
        .catch((err) => {
            if (submitBtn) { submitBtn.disabled = false; submitBtn.innerHTML = originalText; }
            showFormError(errMsg, true, 'Не удалось отправить заявку. Проверьте интернет-соединение и попробуйте ещё раз, либо позвоните нам: +7 (911) 028-68-46');
            console.error('Сеть/CORS ошибка формы регистрации:', err);
        });
    });
}

// ===== ОБРАБОТКА ФОРМЫ "ЗАДАТЬ ВОПРОС" =====
const questionForm = document.getElementById('questionForm');
if (questionForm) {
    questionForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = submitBtn ? submitBtn.innerHTML : 'Отправить';

        if (submitBtn) { submitBtn.disabled = true; submitBtn.innerText = 'Отправка...'; }
        const errMsg = document.getElementById('questionErrorMessage');
        if (errMsg) errMsg.style.display = 'none';

        fetch(this.action, { method: 'POST', body: formData, headers: { 'Accept': 'application/json' } })
        .then(response => response.text().then(text => ({ response, text })))
        .then(({ response, text }) => {
            const result = parseFormSubmitResponse(response, text);
            console.log('FormSubmit ответ:', result, '\nТело ответа (первые 500 символов):', text.substring(0, 500));
            if (result.ok) {
                this.style.display = 'none';
                const msg = document.getElementById('questionSuccessMessage');
                if (msg) { msg.style.display = 'block'; msg.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
            } else {
                if (submitBtn) { submitBtn.disabled = false; submitBtn.innerHTML = originalText; }
                let userText;
                if (result.kind === 'needs_activation') {
                    userText = 'Вопрос не дошёл: FormSubmit требует повторной активации email для нового домена. Зайдите в mars265@mail.ru и подтвердите письмо от FormSubmit.';
                } else {
                    userText = 'Не удалось отправить вопрос (' + (result.message || 'ошибка сервера') + '). Позвоните нам: +7 (911) 028-68-46.';
                }
                showFormError(errMsg, true, userText);
                console.error('FormSubmit ошибка:', result);
            }
        })
        .catch((err) => {
            if (submitBtn) { submitBtn.disabled = false; submitBtn.innerHTML = originalText; }
            showFormError(errMsg, true, 'Не удалось отправить вопрос. Проверьте интернет-соединение и попробуйте ещё раз, либо позвоните нам: +7 (911) 028-68-46');
            console.error('Сеть/CORS ошибка формы вопроса:', err);
        });
    });
}

// ===== ПОКАЗ СООБЩЕНИЯ ОБ УСПЕХЕ ПОСЛЕ РЕДИРЕКТА (если fetch не сработал и сработал fallback через _next) =====
(function() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('sent') === 'register') {
        const form = document.getElementById('registrationForm');
        if (form) form.style.display = 'none';
        const msg = document.getElementById('successMessage');
        if (msg) { msg.style.display = 'block'; }
    }
    if (params.get('sent') === 'question') {
        const form = document.getElementById('questionForm');
        if (form) form.style.display = 'none';
        const msg = document.getElementById('questionSuccessMessage');
        if (msg) { msg.style.display = 'block'; }
    }
})();
