(function () {
  'use strict';

  const config = window.ZAITSEV_CONFIG || { contacts: {}, prices: {}, cases: [] };
  const pageLoadedAt = Date.now();

  /* ---------------------------------------------------------
   * 1. Синхронизация цен из конфига
   * --------------------------------------------------------- */
  function syncPrices() {
    const nodes = document.querySelectorAll('[data-price-key]');
    nodes.forEach((node) => {
      const key = node.getAttribute('data-price-key');
      if (config.prices && config.prices[key]) {
        node.textContent = config.prices[key];
      }
    });
  }

  /* ---------------------------------------------------------
   * 2. Мобильное меню
   * --------------------------------------------------------- */
  function initMobileNav() {
    const burger = document.querySelector('.header__burger');
    const nav = document.querySelector('.header__nav');
    if (!burger || !nav) return;

    const closeMenu = () => {
      nav.classList.remove('header__nav_open');
      burger.classList.remove('header__burger_open');
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-label', 'Открыть меню');
    };

    burger.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('header__nav_open');
      burger.classList.toggle('header__burger_open', isOpen);
      burger.setAttribute('aria-expanded', String(isOpen));
      burger.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
    });

    nav.querySelectorAll('.header__link').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (evt) => {
      if (evt.key === 'Escape' && nav.classList.contains('header__nav_open')) {
        closeMenu();
        burger.focus();
      }
    });
  }

  /* ---------------------------------------------------------
   * 3. Рендер кейсов и модальное окно с полной карточкой
   * --------------------------------------------------------- */
  function createCaseCard(item, showAll) {
    const article = document.createElement('article');
    article.className = 'cases__card';
    if (!item.primary && !showAll) {
      article.classList.add('cases__card_hidden');
    }
    article.setAttribute('data-case-id', item.id);

    const badge = document.createElement('div');
    badge.className = 'cases__badge';

    const nameEl = document.createElement('span');
    nameEl.className = 'cases__name';
    nameEl.textContent = item.name;

    const metricEl = document.createElement('span');
    metricEl.className = 'cases__metric';
    metricEl.textContent = item.metric;

    badge.append(nameEl, metricEl);

    const body = document.createElement('div');
    body.className = 'cases__body';

    const metaEl = document.createElement('p');
    metaEl.className = 'cases__meta';
    metaEl.textContent = item.meta;

    const summaryEl = document.createElement('p');
    summaryEl.className = 'cases__summary';
    summaryEl.textContent = item.summary;

    const btn = document.createElement('button');
    btn.className = 'cases__more';
    btn.type = 'button';
    btn.setAttribute('data-open-case', item.id);
    btn.textContent = 'Подробнее о кейсе';

    body.append(metaEl, summaryEl, btn);
    article.append(badge, body);
    return article;
  }

  function initCasesAndModal() {
    const grid = document.getElementById('cases-grid');
    const toggleBtn = document.getElementById('toggle-all-cases');
    const modal = document.getElementById('case-modal');
    if (!grid || !Array.isArray(config.cases) || config.cases.length === 0) return;

    let expanded = false;

    const render = () => {
      grid.innerHTML = '';
      config.cases.forEach((item) => {
        grid.appendChild(createCaseCard(item, expanded));
      });
      if (toggleBtn) {
        const extraCount = config.cases.filter((c) => !c.primary).length;
        if (extraCount === 0) {
          toggleBtn.hidden = true;
        } else {
          toggleBtn.setAttribute('aria-expanded', String(expanded));
          toggleBtn.textContent = expanded
            ? 'Свернуть дополнительные кейсы'
            : `Показать ещё ${extraCount} кейсов`;
        }
      }
    };

    render();

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        expanded = !expanded;
        render();
      });
    }

    if (!modal) return;

    const titleEl = document.getElementById('modal-title');
    const metricEl = document.getElementById('modal-metric');
    const metaEl = document.getElementById('modal-meta');
    const liftsEl = document.getElementById('modal-lifts');
    const notesEl = document.getElementById('modal-notes');
    const quoteEl = document.getElementById('modal-quote');
    const closePrimary = document.getElementById('modal-close');
    const closeSecondary = document.getElementById('modal-close-secondary');
    const ctaLink = document.getElementById('modal-cta');

    const openCase = (caseId) => {
      const item = config.cases.find((c) => c.id === caseId);
      if (!item) return;

      titleEl.textContent = item.name;
      metricEl.textContent = item.metric;
      metaEl.textContent = item.meta;
      liftsEl.innerHTML = '';
      item.lifts.forEach((line) => {
        const li = document.createElement('li');
        li.className = 'modal__lift-item';
        li.textContent = line;
        liftsEl.appendChild(li);
      });
      notesEl.textContent = item.notes || '';
      quoteEl.textContent = item.quote || '';

      if (typeof modal.showModal === 'function') {
        modal.showModal();
      } else {
        modal.setAttribute('open', 'open');
      }
    };

    const closeModal = () => {
      if (typeof modal.close === 'function') {
        modal.close();
      } else {
        modal.removeAttribute('open');
      }
    };

    grid.addEventListener('click', (evt) => {
      const trigger = evt.target.closest('[data-open-case]');
      if (!trigger) return;
      openCase(trigger.getAttribute('data-open-case'));
    });

    if (closePrimary) closePrimary.addEventListener('click', closeModal);
    if (closeSecondary) closeSecondary.addEventListener('click', closeModal);
    if (ctaLink) ctaLink.addEventListener('click', closeModal);

    modal.addEventListener('click', (evt) => {
      if (evt.target === modal) {
        closeModal();
      }
    });
  }

  /* ---------------------------------------------------------
   * 4. Быстрый выбор тарифа из карточек услуг
   * --------------------------------------------------------- */
  function initFormatPreselect() {
    const formatSelect = document.getElementById('client-format');
    if (!formatSelect) return;

    document.querySelectorAll('[data-select-format]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetFormat = btn.getAttribute('data-select-format');
        if (targetFormat) {
          formatSelect.value = targetFormat;
        }
      });
    });
  }

  /* ---------------------------------------------------------
   * 5. Форма заявки: валидация, антиспам, отправка и Telegram
   * --------------------------------------------------------- */
  function initSignupForm() {
    const form = document.getElementById('signup-form');
    const statusBox = document.getElementById('signup-status');
    if (!form || !statusBox) return;

    const setError = (fieldName, message) => {
      const errNode = form.querySelector(`[data-error-for="${fieldName}"]`);
      if (errNode) errNode.textContent = message;
    };

    const clearErrors = () => {
      form.querySelectorAll('[data-error-for]').forEach((node) => {
        node.textContent = '';
      });
    };

    form.addEventListener('submit', async (evt) => {
      evt.preventDefault();
      clearErrors();
      statusBox.classList.remove('signup__status_visible');
      statusBox.textContent = '';

      const formData = new FormData(form);
      const honeypot = String(formData.get('website') || '').trim();
      const elapsedMs = Date.now() - pageLoadedAt;

      // Антиспам-проверка: honeypot + защита от мгновенной бот-отправки
      if (honeypot !== '' || elapsedMs < 1500) {
        statusBox.textContent = 'Отправка заблокирована антиспам-фильтром. Попробуйте через пару секунд или напишите напрямую в Telegram.';
        statusBox.classList.add('signup__status_visible');
        return;
      }

      const name = String(formData.get('name') || '').trim();
      const contact = String(formData.get('contact') || '').trim();
      const goal = String(formData.get('goal') || '').trim();
      const format = String(formData.get('format') || '').trim();
      const comment = String(formData.get('comment') || '').trim();
      const consent = form.elements.consent && form.elements.consent.checked;

      let hasErrors = false;
      if (name.length < 2) {
        setError('name', 'Введите имя (минимум 2 символа).');
        hasErrors = true;
      }
      if (contact.length < 3) {
        setError('contact', 'Укажите Telegram, VK или email для связи.');
        hasErrors = true;
      }
      if (!goal) {
        setError('goal', 'Выберите цель и уровень подготовки.');
        hasErrors = true;
      }
      if (!format) {
        setError('format', 'Выберите формат занятий.');
        hasErrors = true;
      }
      if (!consent) {
        setError('consent', 'Подтвердите согласие на обработку данных.');
        hasErrors = true;
      }

      if (hasErrors) return;

      const payload = {
        name,
        contact,
        goal,
        format,
        comment,
        submittedAt: new Date().toISOString()
      };

      let deliveredViaEndpoint = false;
      if (config.contacts && config.contacts.formEndpoint) {
        try {
          const response = await fetch(config.contacts.formEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          deliveredViaEndpoint = response.ok;
        } catch (_err) {
          deliveredViaEndpoint = false;
        }
      }

      const tgHandle = (config.contacts && config.contacts.telegramHandle) || 'darknezzs';
      const tgTextLines = [
        'Заявка с сайта ZAITSEV.TEAM',
        `Имя: ${name}`,
        `Контакт: ${contact}`,
        `Цель: ${goal}`,
        `Формат: ${format}`
      ];
      if (comment) tgTextLines.push(`Комментарий: ${comment}`);

      const tgUrl = `https://t.me/${encodeURIComponent(tgHandle)}?text=${encodeURIComponent(tgTextLines.join('\n'))}`;

      statusBox.innerHTML = '';
      const heading = document.createElement('p');
      heading.style.margin = '0 0 8px';
      heading.style.fontWeight = '700';
      heading.textContent = deliveredViaEndpoint
        ? `Заявка отправлена, ${name}.`
        : `Заявка готова к отправке, ${name}.`;

      const details = document.createElement('p');
      details.style.margin = '0 0 10px';
      details.textContent = `Формат: ${format}. Обычно Василиса отвечает в течение часа днём.`;

      const link = document.createElement('a');
      link.href = tgUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = `Перейти в Telegram (@${tgHandle})`;

      statusBox.append(heading, details, link);
      statusBox.classList.add('signup__status_visible');
      form.reset();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    syncPrices();
    initMobileNav();
    initCasesAndModal();
    initFormatPreselect();
    initSignupForm();
  });
})();
