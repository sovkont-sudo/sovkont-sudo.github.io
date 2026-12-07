// ===== ПЛАВНАЯ ПРОКРУТКА =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const headerOffset = 80;
            const elementPosition = target.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    });
});

// ===== FAQ АККОРДЕОН =====
document.querySelectorAll('.faq__question').forEach(question => {
    question.addEventListener('click', () => {
        const item = question.parentElement;
        const isActive = item.classList.contains('active');
        document.querySelectorAll('.faq__item').forEach(i => i.classList.remove('active'));
        if (!isActive) {
            item.classList.add('active');
        }
    });
});

// ===== МАСКА ТЕЛЕФОНА =====
const phoneInput = document.getElementById('phone');
if (phoneInput) {
    phoneInput.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value.startsWith('8')) {
            value = '7' + value.slice(1);
        }
        if (!value.startsWith('7') && value.length > 0) {
            value = '7' + value;
        }
        let formatted = '';
        if (value.length > 0) formatted = '+7';
        if (value.length > 1) formatted += ' (' + value.slice(1, 4);
        if (value.length >= 5) formatted += ') ' + value.slice(4, 7);
        if (value.length >= 8) formatted += '-' + value.slice(7, 9);
        if (value.length >= 10) formatted += '-' + value.slice(9, 11);
        e.target.value = formatted;
    });
}

// ===== ВЫБОР ТАРИФА ИЗ КАРТОЧЕК =====
function selectTariff(tariffValue) {
    const tariffRadios = document.querySelectorAll('input[name="tariff"]');
    tariffRadios.forEach(radio => {
        if (radio.value === tariffValue) {
            radio.checked = true;
        }
    });
    const registerSection = document.getElementById('register');
    if (registerSection) {
        registerSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// ===== КНОПКИ В ФОРМЕ РЕГИСТРАЦИИ =====
const registrationForm = document.getElementById('registrationForm');
if (registrationForm) {
    const btnRegister = document.getElementById('btnRegister');
    if (btnRegister) {
        btnRegister.addEventListener('click', function() {
            const subjectField = document.getElementById('formSubject');
            if (subjectField) {
                subjectField.value = 'Новая заявка на курс «Транспортный юрист»';
            }
        });
    }
    
    const btnInvoice = document.getElementById('btnInvoice');
    if (btnInvoice) {
        btnInvoice.addEventListener('click', function() {
            if (!registrationForm.checkValidity()) {
                registrationForm.reportValidity();
                return;
            }
            const subjectField = document.getElementById('formSubject');
            if (subjectField) {
                subjectField.value = '📄 ЗАПРОС СЧЁТА НА ОПЛАТУ — курс «Транспортный юрист»';
            }
            registrationForm.submit();
        });
    }
}

// ===== АНИМАЦИЯ ПРИ СКРОЛЛЕ =====
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);
document.querySelectorAll('.benefits__card, .audience__card, .program__module, .tariff__card').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
});

// ===== ПЛАВАЮЩЕЕ МЕНЮ СВЯЗИ =====
function toggleFloatingMenu() {
    const menu = document.querySelector('.floating-contact__menu');
    if (menu) {
        menu.classList.toggle('active');
    }
}

document.addEventListener('click', function(event) {
    const contact = document.querySelector('.floating-contact');
    const menu = document.querySelector('.floating-contact__menu');
    if (contact && menu && !contact.contains(event.target)) {
        menu.classList.remove('active');
    }
});

// ===== ОБРАБОТКА ФОРМЫ "ЗАДАТЬ ВОПРОС" =====
const questionForm = document.getElementById('questionForm');
if (questionForm) {
    questionForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const form = this;
        const formData = new FormData(form);
        
        fetch(form.action, {
            method: 'POST',
            body: formData,
            headers: { 'Accept': 'application/json' }
        })
        .then(response => {
            if (response.ok) {
                form.style.display = 'none';
                const msg = document.getElementById('questionSuccessMessage');
                if (msg) {
                    msg.style.display = 'block';
                    msg.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            } else {
                alert('Произошла ошибка при отправке. Пожалуйста, попробуйте еще раз или свяжитесь с нами по телефону.');
            }
        })
        .catch(error => {
            console.error('Ошибка:', error);
            alert('Произошла ошибка при отправке. Пожалуйста, попробуйте еще раз или свяжитесь с нами по телефону.');
        });
    });
}

// ===== ОБРАБОТКА ФОРМЫ РЕГИСТРАЦИИ =====
if (registrationForm) {
    registrationForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const form = this;
        const formData = new FormData(form);
        
        fetch(form.action, {
            method: 'POST',
            body: formData,
            headers: { 'Accept': 'application/json' }
        })
        .then(response => {
            if (response.ok) {
                form.style.display = 'none';
                const msg = document.getElementById('successMessage');
                if (msg) {
                    msg.style.display = 'block';
                    msg.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            } else {
                alert('Произошла ошибка при отправке. Пожалуйста, попробуйте еще раз или свяжитесь с нами по телефону.');
            }
        })
        .catch(error => {
            console.error('Ошибка:', error);
            alert('Произошла ошибка при отправке. Пожалуйста, попробуйте еще раз или свяжитесь с нами по телефону.');
        });
    });
}