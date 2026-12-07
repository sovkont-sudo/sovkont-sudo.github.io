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

// ===== ПУЛЕНЕПРОБИВАЕМАЯ ОБРАБОТКА ФОРМЫ РЕГИСТРАЦИИ =====
const registrationForm = document.getElementById('registrationForm');
if (registrationForm) {
    registrationForm.addEventListener('submit', function(e) {
        // Если нажали "Выписать счёт", меняем тему и отправляем стандартно
        if (document.activeElement.id === 'btnInvoice') {
            const subjectField = document.getElementById('formSubject');
            if (subjectField) subjectField.value = '📄 ЗАПРОС СЧЁТА НА ОПЛАТУ — курс «Транспортный юрист»';
            return; // Браузер сам отправит форму
        }

        // Пытаемся отправить красиво через fetch
        e.preventDefault();
        const formData = new FormData(this);
        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = submitBtn ? submitBtn.innerText : 'Отправить';
        
        if (submitBtn) { submitBtn.disabled = true; submitBtn.innerText = 'Отправка...'; }

        fetch(this.action, { method: 'POST', body: formData, headers: { 'Accept': 'application/json' } })
        .then(response => {
            if (response.ok) {
                this.style.display = 'none';
                const msg = document.getElementById('successMessage');
                if (msg) { msg.style.display = 'block'; msg.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
            } else {
                throw new Error('Ошибка сервера');
            }
        })
        .catch(() => {
            // ЕСЛИ FETCH ЗАБЛОКИРОВАН (AdBlock, кэш, сеть), ДЕЛАЕМ СТАНДАРТНУЮ ОТПРАВКУ
            // Это 100% надежный способ, форма просто перезагрузит страницу и отправит данные
            this.submit();
        });
    });
}

// ===== ПУЛЕНЕПРОБИВАЕМАЯ ОБРАБОТКА ФОРМЫ РЕГИСТРАЦИИ =====
const registrationForm = document.getElementById('registrationForm');
if (registrationForm) {
    registrationForm.addEventListener('submit', async function(e) {
        // Если нажали "Выписать счёт", меняем тему и отправляем стандартно
        if (document.activeElement.id === 'btnInvoice') {
            const subjectField = document.getElementById('formSubject');
            if (subjectField) subjectField.value = '📄 ЗАПРОС СЧЁТА НА ОПЛАТУ — курс «Транспортный юрист»';
            return; // Браузер сам отправит форму
        }

        e.preventDefault();
        const formData = new FormData(this);
        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = submitBtn ? submitBtn.innerText : 'Отправить';
        
        if (submitBtn) { 
            submitBtn.disabled = true; 
            submitBtn.innerText = 'Отправка...'; 
        }

        try {
            const response = await fetch(this.action, { 
                method: 'POST', 
                body: formData, 
                headers: { 'Accept': 'application/json' } 
            });
            
            if (response.ok) {
                this.style.display = 'none';
                const msg = document.getElementById('successMessage');
                if (msg) { 
                    msg.style.display = 'block'; 
                    msg.scrollIntoView({ behavior: 'smooth', block: 'center' }); 
                }
            } else {
                throw new Error('Ошибка сервера');
            }
        } catch (error) {
            console.error('Ошибка отправки формы:', error);
            alert('Не удалось отправить заявку. Пожалуйста, свяжитесь с нами по телефону или WhatsApp.');
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerText = originalText;
            }
        }
    });
}

// ===== ПУЛЕНЕПРОБИВАЕМАЯ ОБРАБОТКА ФОРМЫ "ЗАДАТЬ ВОПРОС" =====
const questionForm = document.getElementById('questionForm');
if (questionForm) {
    questionForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = submitBtn ? submitBtn.innerText : 'Отправить';
        
        if (submitBtn) { 
            submitBtn.disabled = true; 
            submitBtn.innerText = 'Отправка...'; 
        }

        try {
            const response = await fetch(this.action, { 
                method: 'POST', 
                body: formData, 
                headers: { 'Accept': 'application/json' } 
            });
            
            if (response.ok) {
                this.style.display = 'none';
                const msg = document.getElementById('questionSuccessMessage');
                if (msg) { 
                    msg.style.display = 'block'; 
                    msg.scrollIntoView({ behavior: 'smooth', block: 'center' }); 
                }
            } else {
                throw new Error('Ошибка сервера');
            }
        } catch (error) {
            console.error('Ошибка отправки формы:', error);
            alert('Не удалось отправить вопрос. Пожалуйста, напишите нам в WhatsApp или Telegram.');
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerText = originalText;
            }
        }
    });
}