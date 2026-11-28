document.addEventListener('DOMContentLoaded', () => {
  // === CONFIGURACIÓN CENTRAL DE ABISOLUTIONS ===
  const CONFIG = {
    whatsappNumber: '5216863352202', // <-- Reemplaza por tu número de WhatsApp real (ej. 5216861234567)
    newsletterEndpoint: '' // <-- Opcional: pega aquí tu URL de Formspree o Google Apps Script para recibir correos
  };

  let currentLang = 'es';

  // Sincronizar botón flotante de WhatsApp con CONFIG
  const whatsappFloat = document.getElementById('whatsappFloat');
  if (whatsappFloat) {
    whatsappFloat.href = `https://wa.me/${CONFIG.whatsappNumber}?text=Hola%20AbiSolutions,%20quiero%20información%20sobre%20sus%20servicios`;
  }

  // 1. Buscador de servicios en tiempo real (index.html)
  const searchInput = document.getElementById('serviceSearch');
  const cards = document.querySelectorAll('.service-category-card');

  if (searchInput && cards.length > 0) {
    searchInput.addEventListener('input', (e) => {
      const term = e.target.value.toLowerCase().trim();
      cards.forEach(card => {
        const text = card.textContent.toLowerCase();
        card.style.display = text.includes(term) ? 'block' : 'none';
      });
    });
  }

  // 2. Menú hamburguesa responsivo
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      navLinks.classList.toggle('active');
    });

    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
      });
    });
  }

  // 3. Cambio de idioma Español <-> Inglés
  const langToggle = document.getElementById('langToggle');
  const langLabel = document.getElementById('langLabel');

  if (langToggle && langLabel) {
    langToggle.addEventListener('click', () => {
      currentLang = currentLang === 'es' ? 'en' : 'es';
      document.documentElement.lang = currentLang;
      langLabel.textContent = currentLang === 'es' ? 'EN' : 'ES';

      document.querySelectorAll('[data-es]').forEach(el => {
        el.innerHTML = el.getAttribute(`data-${currentLang}`);
      });

      document.querySelectorAll('[data-placeholder-es]').forEach(el => {
        el.setAttribute('placeholder', el.getAttribute(`data-placeholder-${currentLang}`));
      });
    });
  }

  // 4. Acordeón de Preguntas Frecuentes (FAQ)
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.parentElement;
      item.classList.toggle('open');
      const sign = btn.querySelector('span:last-child');
      if (sign) sign.textContent = item.classList.contains('open') ? '−' : '+';
    });
  });

  // 5. Botones de paquetes preseleccionan el servicio en el formulario
  document.querySelectorAll('.select-plan').forEach(btn => {
    btn.addEventListener('click', () => {
      const plan = btn.getAttribute('data-plan');
      const msgBox = document.getElementById('qMessage');
      if (msgBox) {
        msgBox.value = currentLang === 'es'
          ? `Hola, me interesa cotizar el paquete: ${plan}.`
          : `Hi, I would like a quote for the package: ${plan}.`;
      }
    });
  });

  // 6. Envío de formulario de cotización hacia WhatsApp
  const quoteForm = document.getElementById('quoteForm');
  if (quoteForm) {
    quoteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('qName').value.trim();
      const phone = document.getElementById('qPhone').value.trim();
      const email = document.getElementById('qEmail').value.trim();
      const service = document.getElementById('qService').value;
      const message = document.getElementById('qMessage').value.trim();

      const text = `Hola AbiSolutions, quiero cotizar:%0A• Nombre: ${encodeURIComponent(name)}%0A• Teléfono: ${encodeURIComponent(phone)}%0A• Correo: ${encodeURIComponent(email)}%0A• Servicio: ${encodeURIComponent(service)}%0A• Detalles: ${encodeURIComponent(message)}`;
      window.open(`https://wa.me/${CONFIG.whatsappNumber}?text=${text}`, '_blank');
    });
  }

  // 7. Newsletter con envío externo opcional + respaldo local
  const newsletterForm = document.getElementById('newsletterForm');
  const newsletterMsg = document.getElementById('newsletterMsg');

  if (newsletterForm && newsletterMsg) {
    newsletterForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('newsEmail').value.trim();
      if (!email) return;

      if (CONFIG.newsletterEndpoint) {
        try {
          await fetch(CONFIG.newsletterEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({ email })
          });
        } catch (err) {
          console.error(err);
        }
      }

      const subs = JSON.parse(localStorage.getItem('abi_newsletter') || '[]');
      if (!subs.includes(email)) subs.push(email);
      localStorage.setItem('abi_newsletter', JSON.stringify(subs));

      newsletterMsg.textContent = currentLang === 'es'
        ? `¡Gracias! ${email} ha sido suscrito al Newsletter de AbiSolutions.`
        : `Thank you! ${email} has been subscribed to the AbiSolutions Newsletter.`;
      newsletterForm.reset();
    });
  }

  // 8. Modal de Aviso de Privacidad
  const modal = document.getElementById('privacyModal');
  const openPrivacy = document.getElementById('openPrivacy');
  const closePrivacy = document.getElementById('closePrivacy');

  if (modal && openPrivacy && closePrivacy) {
    openPrivacy.addEventListener('click', () => modal.classList.add('open'));
    closePrivacy.addEventListener('click', () => modal.classList.remove('open'));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('open');
    });
  }

  // 9. Filtros y buscador por sectores en portafolio.html
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');
  const portfolioSearch = document.getElementById('portfolioSearch');

  if (projectCards.length > 0) {
    let activeFilter = 'all';

    const applyPortfolioFilters = () => {
      const query = portfolioSearch ? portfolioSearch.value.toLowerCase().trim() : '';
      projectCards.forEach(card => {
        const category = card.getAttribute('data-category');
        const matchesFilter = activeFilter === 'all' || category === activeFilter;
        const matchesSearch = !query || card.textContent.toLowerCase().includes(query);

        card.style.display = (matchesFilter && matchesSearch) ? 'flex' : 'none';
      });
    };

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeFilter = btn.getAttribute('data-filter');
        applyPortfolioFilters();
      });
    });

    if (portfolioSearch) {
      portfolioSearch.addEventListener('input', applyPortfolioFilters);
    }
  }
});
