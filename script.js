const calcForm = document.getElementById('calc-form');
const result = document.getElementById('result');

function calculate(event) {
    if (event) event.preventDefault();

    const length = parseFloat(document.getElementById('length').value.replace(',', '.'));
    const height = parseFloat(document.getElementById('height').value.replace(',', '.'));
    const unit = document.getElementById('unit').value;

    if (!Number.isFinite(length) || length <= 0 || !Number.isFinite(height) || height <= 0) {
        result.className = 'calc-result error';
        result.innerHTML = 'Укажите длину стен и высоту потолка больше нуля.';
        result.hidden = false;
        return;
    }

    const area = length * height;
    const panels = Math.ceil(length / 3.2);
    const unitName = unit === 'premium' ? 'Юнит Премиум' : 'Юнит Эконом';
    const panelHeight = height.toLocaleString('ru-RU', { maximumFractionDigits: 2 });

    result.className = 'calc-result';
    result.innerHTML =
        'Площадь стен: <strong>' + area.toLocaleString('ru-RU', { maximumFractionDigits: 1 }) + ' м²</strong><br>' +
        'Полотен шириной 3,2 м (высота ' + panelHeight + ' м): <strong>' + panels + ' шт.</strong><br>' +
        'Акустических юнитов «' + unitName + '»: <strong>' + panels + ' шт.</strong>' +
        '<small>Предварительная оценка. Точный комплект и стоимость — после замера.</small>';
    result.hidden = false;
}

calcForm.addEventListener('submit', calculate);

const burger = document.querySelector('.burger');
const mobileMenu = document.getElementById('mobile-menu');

function setMenu(open) {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    mobileMenu.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
}

burger.addEventListener('click', () => {
    setMenu(burger.getAttribute('aria-expanded') !== 'true');
});

mobileMenu.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setMenu(false);
});

document.addEventListener('click', (event) => {
    if (!event.target.closest('.header-inner')) setMenu(false);
});

const catalog = document.querySelector('.catalog');

if (catalog) {
    const track = catalog.querySelector('.catalog-track');
    const cards = Array.from(track.children);
    const filters = Array.from(catalog.querySelectorAll('.catalog-filter'));
    const prev = catalog.querySelector('.catalog-arrow[data-dir="-1"]');
    const next = catalog.querySelector('.catalog-arrow[data-dir="1"]');
    const counter = catalog.querySelector('.catalog-counter');
    let visibleCards = cards;

    const pad = (n) => String(n).padStart(2, '0');

    function stepSize() {
        const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
        return visibleCards[0].getBoundingClientRect().width + gap;
    }

    function updateCatalog() {
        const max = track.scrollWidth - track.clientWidth;
        prev.disabled = track.scrollLeft <= 2;
        next.disabled = track.scrollLeft >= max - 2;
        const step = stepSize();
        const current = step > 0 ? Math.min(visibleCards.length, Math.round(track.scrollLeft / step) + 1) : 1;
        counter.textContent = pad(current) + ' / ' + pad(visibleCards.length);
    }

    function showCollection(name) {
        filters.forEach((button) => {
            const active = button.dataset.filter === name;
            button.classList.toggle('is-active', active);
            button.setAttribute('aria-pressed', String(active));
        });
        cards.forEach((card) => {
            card.hidden = name !== 'all' && card.dataset.collection !== name;
        });
        visibleCards = cards.filter((card) => !card.hidden);
        track.scrollLeft = 0;
        updateCatalog();
    }

    filters.forEach((button) => {
        button.addEventListener('click', () => showCollection(button.dataset.filter));
    });

    [prev, next].forEach((button) => {
        button.addEventListener('click', () => {
            track.scrollBy({ left: Number(button.dataset.dir) * stepSize(), behavior: 'smooth' });
        });
    });

    track.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            event.preventDefault();
            track.scrollBy({ left: (event.key === 'ArrowRight' ? 1 : -1) * stepSize(), behavior: 'smooth' });
        }
    });

    let ticking = false;
    track.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                updateCatalog();
                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });

    window.addEventListener('resize', updateCatalog);
    showCollection('all');
}
