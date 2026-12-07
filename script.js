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
        
        // Закрыть все остальные
        document.querySelectorAll('.faq__item').forEach(i => i.classList.remove('active'));
        
        // Открыть текущий (если был закрыт)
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
function selectTariff(tariff) {
    // Прокрутить к форме
    document.getElementById('register').scrollIntoView({ behavior: 'smooth' });
    
    // Выбрать соответствующий радио-кнопку
    setTimeout(() => {
        const radio = document.querySelector(`input[name="tariff"][value="${tariff}"]`);
        if (radio) {
            radio.checked = true;
            // Подсветить выбранную радио-кнопку
            document.querySelectorAll('.form__radio').forEach(r => {
                r.style.borderColor = '#E5E7EB';
            });
            radio.parentElement.style.borderColor = '#FF8A00';
        }
    }, 600);
}

// ===== ОБРАБОТКА ФОРМЫ =====
// ===== ОБРАБОТКА ФОРМЫ =====
const form = document.getElementById('registrationForm');
if (form) {

    // Кнопка "Записаться" — стандартная отправка формы
    const btnRegister = document.getElementById('btnRegister');
    if (btnRegister) {
        btnRegister.addEventListener('click', function(e) {
            // Сбрасываем тему на стандартную (на случай если ранее меняли)
            const subjectField = document.getElementById('formSubject');
            if (subjectField) {
                subjectField.value = 'Новая заявка на курс «Транспортный юрист»';
            }
            // Форма отправится сама через action формы
        });
    }

    // Кнопка "Выписать счёт на оплату"
    const btnInvoice = document.getElementById('btnInvoice');
    if (btnInvoice) {
        btnInvoice.addEventListener('click', function() {
            // Валидация перед отправкой
            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }

            // Меняем тему письма, чтобы вы сразу видели — это запрос счёта
            const subjectField = document.getElementById('formSubject');
            if (subjectField) {
                subjectField.value = '📄 ЗАПРОС СЧЁТА НА ОПЛАТУ — курс «Транспортный юрист»';
            }

            // Отправляем форму
            form.submit();
        });
    }
}

// ===== ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ =====
function getTariffPrice(tariff) {
    const prices = {
        'standard': 28000,
        'vip': 33000
    };
    return prices[tariff] || 0;
}

function getTariffName(tariff) {
    const names = {
        'standard': 'Стандарт — 28 000 ₽',
        'vip': 'VIP — 33 000 ₽'
    };
    return names[tariff] || 'Не выбран';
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

// Плавающее меню связи
function toggleFloatingMenu() {
    const menu = document.querySelector('.floating-contact__menu');
    menu.classList.toggle('active');
}

// Закрытие меню при клике вне него
document.addEventListener('click', function(event) {
    const contact = document.querySelector('.floating-contact');
    const menu = document.querySelector('.floating-contact__menu');
    if (contact && menu && !contact.contains(event.target)) {
        menu.classList.remove('active');
    }
// ===== ОБРАБОТКА ФОРМЫ "ЕСТЬ ВОПРОС" =====
// Обработка формы регистрации
// Обработка формы "Задать вопрос"
document.getElementById('questionForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const form = this;
    const formData = new FormData(form);
    
    const xhr = new XMLHttpRequest();
    xhr.open('POST', form.action, true);
    xhr.setRequestHeader('Accept', 'application/json');
    
    xhr.onreadystatechange = function() {
        if (xhr.readyState === 4) {
            if (xhr.status === 200) {
                form.style.display = 'none';
                document.getElementById('questionSuccessMessage').style.display = 'block';
                document.getElementById('questionSuccessMessage').scrollIntoView({ behavior: 'smooth', block: 'center' });
            } else {
                alert('Произошла ошибка при отправке. Пожалуйста, попробуйте еще раз или свяжитесь с нами по телефону.');
            }
        }
    };
    
    xhr.send(formData);
});
// Функция выбора тарифа
function selectTariff(tariffValue) {
    // Находим все radio-кнопки с именем "tariff"
    const tariffRadios = document.querySelectorAll('input[name="tariff"]');
    
    // Перебираем их и устанавливаем checked для нужного тарифа
    tariffRadios.forEach(radio => {
        if (radio.value === tariffValue) {
            radio.checked = true;
        }
    });
    
    // Прокручиваем страницу к форме регистрации
    const registerSection = document.getElementById('register');
    if (registerSection) {
        registerSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}
// Обработка формы регистрации
document.getElementById('registrationForm').addEventListener('submit', function(e) {
    e.preventDefault(); // Отменяем стандартную отправку формы
    
    const form = this;
    const formData = new FormData(form);
    
    // Отправляем данные через XMLHttpRequest (более совместимый способ)
    const xhr = new XMLHttpRequest();
    xhr.open('POST', form.action, true);
    xhr.setRequestHeader('Accept', 'application/json');
    
    xhr.onreadystatechange = function() {
        if (xhr.readyState === 4) {
            if (xhr.status === 200) {
                // Скрываем форму
                form.style.display = 'none';
                
                // Показываем сообщение об успехе
                document.getElementById('successMessage').style.display = 'block';
                
                // Прокручиваем к сообщению
                document.getElementById('successMessage').scrollIntoView({ behavior: 'smooth', block: 'center' });
            } else {
                alert('Произошла ошибка при отправке. Пожалуйста, попробуйте еще раз или свяжитесь с нами по телефону.');
            }
        }
    };
    
    xhr.send(formData);
});

==============================
    .then(response => {
        if (response.ok) {
            // Скрываем форму
            form.style.display = 'none';
            
            // Показываем сообщение об успехе
            document.getElementById('successMessage').style.display = 'block';
            
            // Прокручиваем к сообщению
            document.getElementById('successMessage').scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else {
            alert('Произошла ошибка при отправке. Пожалуйста, попробуйте еще раз или свяжитесь с нами по телефону.');
        }
    })
    .catch(error => {
        console.error('Ошибка:', error);
        alert('Произошла ошибка при отправке. Пожалуйста, попробуйте еще раз или свяжитесь с нами по телефону.');
    });
});
// Обработка формы "Задать вопрос"
document.getElementById('questionForm').addEventListener('submit', function(e) {
    e.preventDefault(); // Отменяем стандартную отправку формы
    
    const form = this;
    const formData = new FormData(form);
    
    // Отправляем данные на formsubmit.co через fetch
    fetch(form.action, {
        method: 'POST',
        body: formData
    })
    .then(response => {
        if (response.ok) {
            // Скрываем форму
            form.style.display = 'none';
            
            // Показываем сообщение об успехе
            document.getElementById('questionSuccessMessage').style.display = 'block';
            
            // Прокручиваем к сообщению
            document.getElementById('questionSuccessMessage').scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else {
            alert('Произошла ошибка при отправке. Пожалуйста, попробуйте еще раз или свяжитесь с нами по телефону.');
        }
    })
    .catch(error => {
        console.error('Ошибка:', error);
        alert('Произошла ошибка при отправке. Пожалуйста, попробуйте еще раз или свяжитесь с нами по телефону.');
    });
});