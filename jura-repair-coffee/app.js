'use strict';

const $ = selector => document.querySelector(selector);
const categories = [
  {
    "name": "Диагностика",
    "image": "mirror",
    "services": [
      [
        "consult",
        "Диагностика кофемашины",
        1900,
        "Проверяем симптомы, ключевые узлы и объясняем, что стало причиной неисправности."
      ],
      [
        "checkup",
        "Диагностика на выезде",
        2500,
        "Формат и возможность выезда зависят от города, модели и нагрузки оборудования."
      ],
      [
        "scan",
        "Проверка давления и нагрева",
        2200,
        "Проверяем рабочие параметры профессиональной машины перед ремонтом или ТО."
      ]
    ]
  },
  {
    "name": "Техобслуживание",
    "image": "mirror",
    "services": [
      [
        "hygiene",
        "Комплексное ТО",
        4500,
        "Чистка гидросистемы, проверка расходников и настройка рабочих параметров."
      ],
      [
        "polish",
        "Декальцинация",
        2500,
        "Удаление накипи и проверка системы подачи воды по состоянию машины."
      ],
      [
        "maintenance",
        "Плановое обслуживание",
        3900,
        "Регламентная проверка для техники с регулярной нагрузкой."
      ]
    ]
  },
  {
    "name": "Ремонт",
    "image": "handpiece",
    "services": [
      [
        "caries",
        "Ремонт помпы и давления",
        3900,
        "Диагностика гидравлики и согласование работ после проверки узла."
      ],
      [
        "restoration",
        "Ремонт кофемолки",
        3200,
        "Проверяем жернова, привод и настройку помола. Запчасти согласовываются отдельно."
      ],
      [
        "endo",
        "Ремонт электроники",
        4500,
        "Проверяем плату, датчики и питание. Точный объём определяется после диагностики."
      ]
    ]
  },
  {
    "name": "Кофейни и рестораны",
    "image": "aligner",
    "services": [
      [
        "ortho",
        "Приоритетная диагностика",
        2900,
        "Формат для кофейни или ресторана, когда важно быстро понять причину сбоя."
      ],
      [
        "aligners",
        "Обслуживание группы",
        6500,
        "Проверка рабочих групп, пара, пролива и основных узлов профессиональной машины."
      ],
      [
        "retention",
        "Регламент для точки",
        3500,
        "Составляем понятный список ежедневного ухода и плановых проверок."
      ]
    ]
  },
  {
    "name": "Дом и офис",
    "image": "crown",
    "services": [
      [
        "prostho",
        "Осмотр бытовой машины",
        1500,
        "Проверяем распространённые причины: накипь, протечки, помол и нагрев."
      ],
      [
        "crown",
        "Ремонт домашней кофемашины",
        2500,
        "Работы согласовываются после диагностики модели и состояния деталей."
      ],
      [
        "temp",
        "Офисное обслуживание",
        2900,
        "Поддержка кофемашины в офисе с учётом удобного для команды времени."
      ]
    ]
  }
];

const initialMasters = [
  {
    "id": "d-0",
    "name": "Алексей Смирнов",
    "experience": "8 лет опыта",
    "role": "Диагностика и ремонт"
  },
  {
    "id": "d-1",
    "name": "Максим Волков",
    "experience": "12 лет опыта",
    "role": "Профессиональные кофемашины"
  },
  {
    "id": "d-2",
    "name": "Мария Ковалёва",
    "experience": "9 лет опыта",
    "role": "ТО и водоподготовка"
  },
  {
    "id": "d-3",
    "name": "Елена Орлова",
    "experience": "10 лет опыта",
    "role": "Бытовые и офисные машины"
  }
];

const storageKey = 'jura-repair-coffee-coffee-demo-v1';
const allServices = categories.flatMap(group => group.services);
const currency = new Intl.NumberFormat('ru-RU');
const dateFormat = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'short', timeStyle: 'short' });

function readState() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && Array.isArray(saved.masters) && Array.isArray(saved.requests) && saved.prices) return saved;
  } catch {}
  return { prices: {}, masters: initialMasters, requests: [] };
}

function saveState(change) {
  const next = { ...readState(), ...change };
  localStorage.setItem(storageKey, JSON.stringify(next));
  return next;
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

function today() {
  const date = new Date();
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map(part => String(part).padStart(2, '0')).join('-');
}

function shortDate(value) {
  return value ? value.split('-').reverse().join('.') : '—';
}

let categoryIndex = 0;
let serviceIndex = 0;
let chosenMaster = null;
let adminTab = 'requests';
const categoryTabs = $('#categories');
const serviceList = $('#service-list');
const serviceDetail = $('#service-detail');
const motion = matchMedia('(prefers-reduced-motion: reduce)');

categoryTabs.innerHTML = categories.map((category, index) =>
  '<button type="button" data-index="' + index + '">' + category.name + '</button>'
).join('') + '<span class="category-indicator" aria-hidden="true"></span>';
const categoryButtons = Array.from(categoryTabs.querySelectorAll('button'));
const categoryIndicator = categoryTabs.querySelector('.category-indicator');

function positionCategoryIndicator(animate = false) {
  const active = categoryButtons[categoryIndex];
  categoryIndicator.classList.toggle('is-moving', animate && !motion.matches);
  categoryIndicator.style.width = active.offsetWidth + 'px';
  categoryIndicator.style.height = active.offsetHeight + 'px';
  categoryIndicator.style.transform = 'translate3d(' + active.offsetLeft + 'px,' + active.offsetTop + 'px,0)';
}

function updateCategoryTabs(animate = false) {
  categoryButtons.forEach((button, index) =>
    button.setAttribute('aria-pressed', String(index === categoryIndex))
  );
  positionCategoryIndicator(animate);
}

function renderCatalog() {
  const group = categories[categoryIndex];
  const [id, title, defaultPrice, description] = group.services[serviceIndex];
  const price = readState().prices[id] ?? defaultPrice;
  const count = group.services.length;
  serviceList.innerHTML = group.services.map((_, row) => {
    const index = (serviceIndex + row - 1 + count) % count;
    return '<button type="button" data-index="' + index + '" aria-pressed="' + (index === serviceIndex) + '">' +
      group.services[index][1] + '</button>';
  }).join('');
  $('#dial-counter').textContent = (serviceIndex + 1) + ' / ' + group.services.length;
  serviceDetail.innerHTML =
    '<div class="service-visual"><span class="dental-object object-' + group.image + '" aria-hidden="true"></span></div>' +
    '<h3>' + title + '</h3><p>' + description + '</p><div class="service-bottom"><strong>от ' + currency.format(price) + ' ₽</strong>' +
    '<a class="button dark" href="#booking" data-service="' + id + '">Записаться</a></div>';
}

function selectService(index, { direction = 0, moveFocus = false, categoryChanged = false } = {}) {
  const animate = direction && !motion.matches;
  const previous = animate && !categoryChanged
    ? new Map(Array.from(serviceList.children, (button, row) => [
      button.dataset.index, { row, top: button.getBoundingClientRect().top }
    ]))
    : null;
  const count = categories[categoryIndex].services.length;
  serviceIndex = (index + count) % count;
  renderCatalog();
  if (moveFocus) serviceList.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
  if (!animate) return;

  const timing = { duration: 360, easing: 'cubic-bezier(.22,.75,.25,1)' };
  const rows = Array.from(serviceList.children, (button, row) => {
    const from = previous?.get(button.dataset.index);
    const wraps = !from || Math.abs(row - from.row) > 1;
    return { button, wraps, offset: wraps ? 22 * direction : from.top - button.getBoundingClientRect().top };
  });
  for (const { button, wraps, offset } of rows) {
    button.animate([
      { transform: 'translateY(' + offset + 'px)', opacity: wraps ? 0 : 1 },
      { transform: 'translateY(0)', opacity: 1 }
    ], timing);
  }
  const ring = $('.dial-ring');
  ring.getAnimations().forEach(animation => animation.cancel());
  ring.animate([
    { transform: 'translate(-69%,-50%) rotate(' + (direction * 5) + 'deg)' },
    { transform: 'translate(-69%,-50%) rotate(0deg)' }
  ], timing);
  for (const child of serviceDetail.children) {
    child.animate([
      { transform: 'translateY(' + (direction * 10) + 'px)', opacity: .25 },
      { transform: 'translateY(0)', opacity: 1 }
    ], timing);
  }
}

categoryTabs.addEventListener('click', event => {
  const button = event.target.closest('button[data-index]');
  if (!button) return;
  const nextCategory = Number(button.dataset.index);
  if (nextCategory === categoryIndex) return;
  const direction = Math.sign(nextCategory - categoryIndex);
  categoryIndex = nextCategory;
  updateCategoryTabs(true);
  selectService(0, { direction, categoryChanged: true });
});
addEventListener('resize', () => positionCategoryIndicator());
document.fonts.ready.then(() => positionCategoryIndicator());
serviceList.addEventListener('click', event => {
  const button = event.target.closest('button[data-index]');
  if (!button || button.getAttribute('aria-pressed') === 'true') return;
  selectService(Number(button.dataset.index), {
    direction: button === serviceList.firstElementChild ? -1 : 1,
    moveFocus: true
  });
});
serviceList.addEventListener('keydown', event => {
  if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
  event.preventDefault();
  const direction = event.key === 'ArrowDown' ? 1 : -1;
  selectService(serviceIndex + direction, { direction, moveFocus: true });
});
$('#prev-service').addEventListener('click', () => selectService(serviceIndex - 1, { direction: -1 }));
$('#next-service').addEventListener('click', () => selectService(serviceIndex + 1, { direction: 1 }));

function renderTeam() {
  const { masters } = readState();
  $('#team-grid').innerHTML = masters.map(master =>
    '<article class="master"><div class="master-placeholder" aria-hidden="true"></div>' +
      '<p class="muted">' + escapeHtml(master.experience || 'Мастер') + '</p><h3>' + escapeHtml(master.name) + '</h3><p>' +
      escapeHtml(master.role) + '</p><a class="text-link" href="#booking" data-master="' + escapeHtml(master.id) + '">Записаться</a></article>'
  ).join('') || '<p>В этом демо пока нет мастеров.</p>';
}

function showChosenMaster(master) {
  chosenMaster = master;
  $('#chosen-master').hidden = !master;
  $('#chosen-master span').textContent = master ? 'Мастер · ' + master.name : '';
}

$('#remove-master').addEventListener('click', () => {
  showChosenMaster(null);
  $('#booking-form [name=name]').focus();
});
$('#booking-service').innerHTML = '<option value="">Нужна консультация</option>' + categories.map(group =>
  '<optgroup label="' + group.name + '">' + group.services.map(([id, name]) =>
    '<option value="' + id + '">' + name + '</option>'
  ).join('') + '</optgroup>'
).join('');
$('#booking-date').min = today();

document.addEventListener('click', event => {
  const serviceLink = event.target.closest('[data-service]');
  const masterLink = event.target.closest('[data-master]');
  if (serviceLink) $('#booking-service').value = serviceLink.dataset.service;
  if (masterLink) {
    showChosenMaster(readState().masters.find(master => master.id === masterLink.dataset.master) || null);
  }
  if (serviceLink || masterLink) $('#booking-status').textContent = '';
});

$('#booking-form').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const name = data.get('name').trim();
  const phone = data.get('phone').trim();
  const date = data.get('date');
  const status = $('#booking-status');
  if (!name || !/^[+\d()\s-]+$/.test(phone) || !/^\d{10,15}$/.test(phone.replace(/\D/g, ''))) {
    status.textContent = 'Укажите имя и телефон из 10–15 цифр.';
    return;
  }
  if (date && date < today()) {
    status.textContent = 'Выберите сегодняшнюю или будущую дату.';
    return;
  }
  const record = {
    name, phone, date,
    service: allServices.find(service => service[0] === data.get('service'))?.[1] || 'Консультация',
    master: chosenMaster?.name || '', note: data.get('note').trim(), created: Date.now()
  };
  try {
    saveState({ requests: [record, ...readState().requests] });
    const admin = document.createElement('button');
    admin.className = 'text-link';
    admin.type = 'button';
    admin.textContent = 'Открыть заявки';
    admin.addEventListener('click', openAdmin);
    status.replaceChildren('Тестовая заявка сохранена.', admin);
    form.reset();
    showChosenMaster(null);
  } catch {
    status.textContent = 'Браузер не сохранил заявку. Проверьте доступ к локальному хранилищу.';
  }
});

$('#route').addEventListener('click', event => {
  const button = event.currentTarget;
  const open = button.getAttribute('aria-expanded') === 'true';
  button.setAttribute('aria-expanded', String(!open));
  button.textContent = open ? 'Показать схему заезда' : 'Скрыть описание заезда';
  $('#route-info').hidden = open;
  $('.map-path').classList.toggle('active', !open);
});

const requestColumns = ['Получена', 'Клиент', 'Телефон', 'Услуга и мастер', 'Желаемая дата', 'Комментарий'];

function renderRequestRow(request) {
  const service = [request.service, request.master].filter(Boolean).map(escapeHtml).join('<br>');
  const values = [
    escapeHtml(dateFormat.format(request.created)), escapeHtml(request.name), escapeHtml(request.phone),
    service, escapeHtml(shortDate(request.date)), escapeHtml(request.note || '—')
  ];
  return '<tr role="row">' + values.map((value, index) =>
    '<td role="cell"><span class="request-label" aria-hidden="true">' + requestColumns[index] + '</span><span>' + value + '</span></td>'
  ).join('') + '</tr>';
}

function renderRequests(query = '') {
  const needle = query.trim().toLowerCase();
  const digits = needle.replace(/\D/g, '');
  const requests = readState().requests.filter(request =>
    request.name.toLowerCase().includes(needle) ||
    (digits && request.phone.replace(/\D/g, '').includes(digits))
  );
  $('#request-count').textContent = 'Заявок: ' + requests.length;
  $('#request-table').innerHTML = requests.length
    ? '<table role="table"><thead role="rowgroup"><tr role="row">' +
      requestColumns.map(label => '<th scope="col" role="columnheader">' + label + '</th>').join('') +
      '</tr></thead><tbody role="rowgroup">' + requests.map(renderRequestRow).join('') + '</tbody></table>'
    : '<p>' + (needle ? 'Заявок по запросу нет.' : 'Оставьте тестовую заявку через форму на сайте.') + '</p>';
}

function renderAdmin() {
  for (const button of $('#admin-tabs').children) {
    button.setAttribute('aria-pressed', String(button.dataset.tab === adminTab));
  }
  $('#admin-status').textContent = '';
  const panel = $('#admin-content');
  if (adminTab === 'requests') {
    $('#admin-title').textContent = 'Заявки';
    panel.innerHTML = '<input class="admin-search" type="search" aria-label="Поиск по имени или телефону" placeholder="Имя или телефон"><p id="request-count" class="muted" role="status"></p><div id="request-table" class="table-wrap"></div>';
    panel.querySelector('input').addEventListener('input', event => renderRequests(event.target.value));
    renderRequests();
    return;
  }
  if (adminTab === 'prices') {
    $('#admin-title').textContent = 'Цены';
    const { prices } = readState();
    panel.innerHTML = '<form id="price-form"><div class="admin-prices">' + allServices.map(([id, name, price]) =>
      '<label class="price-row"><span>' + name + '</span><span><input type="number" name="' + id + '" min="0" max="1000000" required step="1" value="' +
      (prices[id] ?? price) + '"> ₽</span></label>'
    ).join('') + '</div><button class="button dark">Сохранить цены</button></form>';
    $('#price-form').addEventListener('submit', event => {
      event.preventDefault();
      try {
        saveState({ prices: Object.fromEntries(Array.from(new FormData(event.currentTarget), ([id, value]) => [id, Number(value)])) });
        renderCatalog();
        $('#admin-status').textContent = 'Цены обновлены в каталоге.';
      } catch {
        $('#admin-status').textContent = 'Браузер не сохранил изменения.';
      }
    });
    return;
  }
  $('#admin-title').textContent = 'Мастера';
  panel.innerHTML = '<form class="admin-form" id="master-form">' +
    '<label>Имя<input name="name" maxlength="80" required></label><label>Специализация<input name="role" maxlength="100" required></label>' +
    '<label>Стаж<input name="experience" maxlength="50" placeholder="Например, 7 лет опыта"></label><button class="button dark">Добавить мастера</button></form>' +
    readState().masters.map(master => '<div class="admin-master"><div><strong>' + escapeHtml(master.name) +
      '</strong><p class="muted">' + escapeHtml(master.role) + '</p></div><button class="text-link" type="button" data-remove="' +
      escapeHtml(master.id) + '" aria-label="Удалить мастера ' + escapeHtml(master.name) + '">Удалить</button></div>'
    ).join('');
  $('#master-form').addEventListener('submit', event => {
    event.preventDefault();
    const entries = new FormData(event.currentTarget);
    const name = entries.get('name').trim();
    const role = entries.get('role').trim();
    if (!name || !role) {
      $('#admin-status').textContent = 'Укажите имя и специализацию.';
      return;
    }
    updateMasters([...readState().masters, {
      id: 'm-' + Date.now(), name, role, experience: entries.get('experience').trim()
    }], 'Мастер добавлен на сайт.');
  });
}

function updateMasters(masters, message) {
  try {
    saveState({ masters });
    if (chosenMaster && !masters.some(master => master.id === chosenMaster.id)) showChosenMaster(null);
    renderTeam();
    renderAdmin();
    $('#admin-status').textContent = message;
  } catch {
    $('#admin-status').textContent = 'Браузер не сохранил изменения.';
  }
}

function openAdmin() {
  adminTab = 'requests';
  renderAdmin();
  $('#admin').showModal();
}

$('#open-admin').addEventListener('click', openAdmin);
$('#admin-tabs').addEventListener('click', event => {
  const button = event.target.closest('[data-tab]');
  if (!button || button.dataset.tab === adminTab) return;
  adminTab = button.dataset.tab;
  renderAdmin();
});
$('#admin-content').addEventListener('click', event => {
  const button = event.target.closest('[data-remove]');
  if (!button) return;
  updateMasters(readState().masters.filter(master => master.id !== button.dataset.remove), 'Мастер удалён с сайта.');
});
window.addEventListener('storage', event => {
  if (event.key !== storageKey) return;
  renderCatalog();
  renderTeam();
  if ($('#admin').open && adminTab === 'requests') renderRequests($('.admin-search').value);
});

const hero = $('.hero');
const heroStage = $('.hero-sticky');
const message = $('.hero-message');
let scheduled = false;
function animateHero() {
  scheduled = false;
  const top = hero.getBoundingClientRect().top;
  const progress = Math.max(0, Math.min(1, -top / (innerWidth <= 620 ? 122 : 170)));
  const reveal = Math.max(0, (progress - .23) / .77);
  const rise = Math.min(innerWidth <= 620 ? 118 : 175, heroStage.clientHeight * .25);
  const styles = {
    '--hero-shift': progress, '--hero-exit': progress * .96, '--hero-reveal': reveal,
    '--hero-rise': (progress * rise) + 'px',
    '--hero-scale': 1 - progress * .57, '--hero-copy': ((1 - reveal) * 32) + 'px',
    '--hero-header-offset': Math.max(0, top) + 'px'
  };
  for (const [property, value] of Object.entries(styles)) hero.style.setProperty(property, value);
  message.inert = !motion.matches && reveal < .2;
}
function scheduleHero() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(animateHero);
}
addEventListener('scroll', scheduleHero, { passive: true });
addEventListener('resize', scheduleHero);
motion.addEventListener('change', scheduleHero);
animateHero();
updateCategoryTabs();
renderCatalog();
renderTeam();

