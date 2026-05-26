/* ============================================================
   SIMPLIFY — interactions
   ============================================================ */

(function(){
  'use strict';

  /* ─────────────────────────────────────────────
     SCROLL REVEALS
     ───────────────────────────────────────────── */
  const revealTargets = [
    '.display',
    '.hero-side > *',
    '.stat',
    '.pullquote',
    '.section-title',
    '.section-lead',
    '.section-tag',
    '.pain-row',
    '.solution-tabs',
    '.sol-panel.is-active',
    '.roi-inputs',
    '.roi-out',
    '.benefit',
    '.price-card',
    '.price-aside',
    '.obj-card',
    '.guarantee-card',
    '.guarantee-l > *',
    '.faq-item',
    '.faq-l > *',
    '.final-h',
    '.final-p',
    '.final-cta',
    '.ps',
  ];
  const all = document.querySelectorAll(revealTargets.join(','));
  all.forEach(el => el.setAttribute('data-rv',''));

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

  all.forEach(el => io.observe(el));

  /* ─────────────────────────────────────────────
     HERO SUBTLE PARALLAX (on the side card)
     ───────────────────────────────────────────── */
  const heroSide = document.querySelector('.hero-side');
  const heroFoot = document.querySelector('.hero-foot');
  if (heroSide && heroFoot && !matchMedia('(max-width: 900px)').matches) {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const y = Math.max(0, Math.min(window.scrollY, 700));
          heroSide.style.transform = `translateY(${y * 0.06}px)`;
          heroFoot.style.transform = `translateY(${y * -0.04}px)`;
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  /* ─────────────────────────────────────────────
     SOLUTION TABS
     ───────────────────────────────────────────── */
  const tabs = document.querySelectorAll('.sol-tab');
  const panels = document.querySelectorAll('.sol-panel');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const t = tab.dataset.tab;
      tabs.forEach(x => {
        const on = x === tab;
        x.classList.toggle('is-active', on);
        x.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      panels.forEach(p => {
        const on = p.dataset.panel === t;
        p.classList.toggle('is-active', on);
        if (on && t === 'chat') restartChat();
      });
    });
  });

  /* ─────────────────────────────────────────────
     CHAT DEMO (loop)
     ───────────────────────────────────────────── */
  const chatBody = document.getElementById('chat-body');
  const chatTime = document.getElementById('chat-time');
  let chatTimer = null;
  let chatRunning = false;

  const conversation = [
    { from: 'from', text: 'Oi, vocês atendem direito tributário pra empresa de médio porte?', t: '23:47' },
    { from: 'to',   text: 'Olá, Carlos! Sim — atuamos em consultivo e contencioso tributário, inclusive recuperação de créditos. Quer agendar uma conversa de 30 min essa semana?', t: '23:47' },
    { from: 'from', text: 'Pode ser quinta de tarde?', t: '23:48' },
    { from: 'to',   text: 'Tenho 14h ou 16h30 disponíveis. Qual prefere? Já deixo agendado e te mando o link da reunião.', t: '23:48' },
    { from: 'from', text: '16h30, perfeito.', t: '23:49' },
    { from: 'to',   text: 'Agendado ✓ Te enviei um e-mail de confirmação e um WhatsApp 1h antes pra lembrete. Até quinta, Carlos.', t: '23:49' },
  ];

  function appendTyping(){
    const el = document.createElement('div');
    el.className = 'msg typing';
    el.innerHTML = '<i></i><i></i><i></i>';
    chatBody.appendChild(el);
    return el;
  }

  function appendMsg(m){
    const el = document.createElement('div');
    el.className = 'msg ' + m.from;
    el.innerHTML = `<span class="msg-text">${m.text}</span><span class="msg-time">${m.t}</span>`;
    chatBody.appendChild(el);
    return el;
  }

  function clearChat(){
    if (!chatBody) return;
    chatBody.innerHTML = '';
  }

  async function playChat(){
    if (!chatBody || chatRunning) return;
    chatRunning = true;
    clearChat();
    for (let i = 0; i < conversation.length; i++){
      const m = conversation[i];
      if (m.from === 'to'){
        const typing = appendTyping();
        await wait(900);
        typing.remove();
      } else {
        await wait(700);
      }
      appendMsg(m);
      if (chatTime) chatTime.textContent = m.t;
      await wait(m.from === 'to' ? 1200 : 900);
    }
    await wait(2200);
    chatRunning = false;
    restartChat();
  }

  function restartChat(){
    if (chatTimer) clearTimeout(chatTimer);
    chatTimer = setTimeout(playChat, 200);
  }

  function wait(ms){ return new Promise(r => setTimeout(r, ms)); }

  // Start chat when its panel becomes visible
  const chatPanel = document.querySelector('[data-panel="chat"]');
  if (chatPanel) {
    const chatIO = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting && chatPanel.classList.contains('is-active')) {
          restartChat();
        }
      });
    }, { threshold: 0.3 });
    chatIO.observe(chatPanel);
  }

  /* ─────────────────────────────────────────────
     ROI CALCULATOR
     ───────────────────────────────────────────── */
  const $leads  = document.getElementById('roi-leads');
  const $ticket = document.getElementById('roi-ticket');
  const $conv   = document.getElementById('roi-conv');
  const $leadsV  = document.getElementById('roi-leads-v');
  const $ticketV = document.getElementById('roi-ticket-v');
  const $convV   = document.getElementById('roi-conv-v');
  const $now     = document.getElementById('roi-now');
  const $with    = document.getElementById('roi-with');
  const $loss    = document.getElementById('roi-loss');
  const $year    = document.getElementById('roi-year');
  const $bar     = document.getElementById('roi-bar');

  const brl = n => 'R$ ' + Math.round(n).toLocaleString('pt-BR');
  const brlNum = n => Math.round(n).toLocaleString('pt-BR');

  function updateROI(){
    if (!$leads) return;
    const leads = +$leads.value;
    const ticket = +$ticket.value;
    const conv = +$conv.value / 100;

    // Improved conversion: clients with <1min response convert ~2.5x (capped at 35%)
    const newConv = Math.min(conv * 2.5, 0.35);

    const now  = leads * conv * ticket;
    const wit  = leads * newConv * ticket;
    const loss = Math.max(0, wit - now);

    $leadsV.textContent  = brlNum(leads);
    $ticketV.textContent = brlNum(ticket);
    $convV.textContent   = (+$conv.value);
    $now.textContent  = brl(now);
    $with.textContent = brl(wit);
    $loss.textContent = brlNum(loss);
    $year.textContent = brl(loss * 12);
    if ($bar) $bar.style.width = (wit ? (now / wit) * 100 : 0) + '%';
  }

  [$leads, $ticket, $conv].forEach(el => {
    if (el) el.addEventListener('input', updateROI);
  });
  updateROI();

  /* ─────────────────────────────────────────────
     FAQ ACCORDION
     ───────────────────────────────────────────── */
  document.querySelectorAll('.faq-item').forEach((item, idx) => {
    const btn = item.querySelector('.faq-q');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const open = item.classList.contains('is-open');
      // Close all (single open)
      document.querySelectorAll('.faq-item').forEach(x => x.classList.remove('is-open'));
      if (!open) item.classList.add('is-open');
    });
    if (idx === 0) item.classList.add('is-open');
  });

  /* ─────────────────────────────────────────────
     NAV — (ticker removed)
     ───────────────────────────────────────────── */

})();
