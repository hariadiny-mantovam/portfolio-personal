document.addEventListener('DOMContentLoaded', () => {
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  const year = document.getElementById('year');
  if (year) {
    year.textContent = new Date().getFullYear();
  }

  const svg = document.getElementById('org-anim');
  if (svg) {
    const NS = 'http://www.w3.org/2000/svg';
    const N = 9;
    const LARG = 34;
    const VAO = 26;
    const BASE = 270;
    const X0 = (600 - (N * LARG + (N - 1) * VAO)) / 2 + LARG / 2;

    const el = (nome, attrs = {}, pai = svg) => {
      const elemento = document.createElementNS(NS, nome);
      for (const chave in attrs) elemento.setAttribute(chave, attrs[chave]);
      pai.appendChild(elemento);
      return elemento;
    };
    const rand = (a, b) => a + Math.random() * (b - a);

    for (let i = 1; i <= 4; i++) {
      el('line', { class: 'grade', x1: 40, x2: 560, y1: BASE - i * 55, y2: BASE - i * 55 });
    }
    el('line', { class: 'base', x1: 40, x2: 560, y1: BASE, y2: BASE });

    const linha = el('polyline', { class: 'linha' });
    const itens = Array.from({ length: N }, () => {
      const grupo = el('g');
      const barra = el('rect', { class: 'barra', x: -LARG / 2, width: LARG, rx: 2 }, grupo);
      const ponto = el('circle', { class: 'ponto', r: 4 });
      return { grupo, barra, ponto };
    });

    const ordenado = (variante) => Array.from({ length: N }, (_, i) => ({
      x: X0 + i * (LARG + VAO),
      y: BASE,
      r: 0,
      h: variante === 0 ? 50 + i * 24 : 55 + 190 * Math.pow(i / (N - 1), 1.5),
      o: 1
    }));
    const desordenado = () => ordenado(0).map((estado) => ({
      x: estado.x + rand(-45, 45),
      y: BASE + rand(-90, 15),
      r: rand(-30, 30),
      h: rand(50, 200),
      o: 0.35
    }));

    let atual = ordenado(0);

    function desenhar() {
      const pontos = [];
      atual.forEach((estado, i) => {
        const item = itens[i];
        item.grupo.setAttribute('transform', `translate(${estado.x} ${estado.y}) rotate(${estado.r})`);
        item.barra.setAttribute('y', -estado.h);
        item.barra.setAttribute('height', estado.h);
        item.barra.style.opacity = estado.o;
        item.ponto.setAttribute('cx', estado.x);
        item.ponto.setAttribute('cy', estado.y - estado.h);
        item.ponto.style.opacity = estado.o;
        pontos.push(`${estado.x},${estado.y - estado.h}`);
      });
      linha.setAttribute('points', pontos.join(' '));
      linha.style.opacity = 0.35 + 0.65 * atual[0].o;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      desenhar();
    } else {
      const suavizar = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms));

      const ir = (alvo, duracao) => new Promise((resolver) => {
        const de = atual.map((estado) => ({ ...estado }));
        const inicio = performance.now();
        const passo = (agora) => {
          const progresso = Math.min(1, (agora - inicio) / duracao);
          const curva = suavizar(progresso);
          atual = de.map((estado, i) => {
            const destino = alvo[i];
            return {
              x: estado.x + (destino.x - estado.x) * curva,
              y: estado.y + (destino.y - estado.y) * curva,
              r: estado.r + (destino.r - estado.r) * curva,
              h: estado.h + (destino.h - estado.h) * curva,
              o: estado.o + (destino.o - estado.o) * curva
            };
          });
          desenhar();
          if (progresso < 1) requestAnimationFrame(passo);
          else resolver();
        };
        requestAnimationFrame(passo);
      });

      (async function ciclo() {
        atual = desordenado();
        desenhar();
        await esperar(500);
        while (true) {
          await ir(ordenado(0), 2200);
          await esperar(900);
          await ir(ordenado(1), 1000);
          await esperar(1600);
          await ir(desordenado(), 1500);
          await esperar(300);
        }
      })();
    }
  }

  const timeline = document.getElementById('linha-tempo');
  if (timeline) {
    const timelineSteps = Array.from(timeline.querySelectorAll('.passo'));
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('visivel');
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.35 });
      timelineSteps.forEach((step) => observer.observe(step));
    } else {
      timelineSteps.forEach((step) => step.classList.add('visivel'));
    }

    let updatePending = false;
    const updateTimelineProgress = () => {
      updatePending = false;
      const bounds = timeline.getBoundingClientRect();
      const progress = (window.innerHeight * 0.55 - bounds.top) / bounds.height;
      timeline.style.setProperty('--p', Math.max(0, Math.min(1, progress)).toFixed(3));
    };
    const requestTimelineUpdate = () => {
      if (updatePending) return;
      updatePending = true;
      requestAnimationFrame(updateTimelineProgress);
    };

    if (reduceMotion) {
      timeline.style.setProperty('--p', '1');
      timelineSteps.forEach((step) => step.classList.add('visivel'));
    } else {
      window.addEventListener('scroll', requestTimelineUpdate, { passive: true });
      window.addEventListener('resize', requestTimelineUpdate);
      updateTimelineProgress();
    }
  }

  const revealItems = document.querySelectorAll('#por-que-bpo .revelar');
  if (revealItems.length && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visivel');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.15 });
    revealItems.forEach((item) => revealObserver.observe(item));
  }

  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
      navToggle.innerHTML = `<i data-lucide="${isOpen ? 'x' : 'menu'}"></i>`;
      if (typeof lucide !== 'undefined') {
        lucide.createIcons();
      }
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'Abrir menu');
        navToggle.innerHTML = '<i data-lucide="menu"></i>';
        if (typeof lucide !== 'undefined') {
          lucide.createIcons();
        }
      });
    });
  }

  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const question = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    if (!question || !answer) return;

    question.addEventListener('click', () => {
      const isOpen = item.classList.toggle('open');
      question.setAttribute('aria-expanded', String(isOpen));
      answer.style.maxHeight = isOpen ? `${answer.scrollHeight}px` : null;

      if (isOpen) {
        faqItems.forEach((other) => {
          if (other === item) return;
          other.classList.remove('open');
          const otherQuestion = other.querySelector('.faq-question');
          const otherAnswer = other.querySelector('.faq-answer');
          if (otherQuestion) otherQuestion.setAttribute('aria-expanded', 'false');
          if (otherAnswer) otherAnswer.style.maxHeight = null;
        });
      }
    });
  });

  const chatToggle = document.getElementById('isis-chat-toggle');
  const chatPanel = document.getElementById('isis-chat-panel');
  const chatClose = document.getElementById('isis-chat-close');
  const chatMessages = document.getElementById('isis-chat-messages');
  const chatForm = document.getElementById('isis-chat-form');
  const chatInput = document.getElementById('isis-chat-input');

  if (chatToggle && chatPanel && chatClose && chatMessages && chatForm && chatInput) {
    const setChatOpen = (isOpen) => {
      chatPanel.hidden = !isOpen;
      chatToggle.setAttribute('aria-expanded', String(isOpen));
      if (isOpen) chatInput.focus();
      else chatToggle.focus();
    };

    const normalizeQuestion = (question) => question
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const getAnswer = (question) => {
      const normalized = normalizeQuestion(question);
      if (/^(oi|ola|bom dia|boa tarde|boa noite|tudo bem)$/.test(normalized)) {
        return { text: 'Olá! Posso explicar como funciona o BPO, quais serviços estão incluídos, prazos, valores e outras dúvidas sobre o trabalho.' };
      }

      const answers = [
        {
          pattern: /\b(preco|valor|custa|custo|orcamento|investimento|mensalidade)\b/,
          text: 'O valor depende do tamanho da operação, do volume de movimentações, dos convênios e dos profissionais envolvidos. No diagnóstico gratuito, entendo o cenário e envio uma proposta.',
          contact: true
        },
        {
          pattern: /\b(prazo|quanto tempo|demora|tempo para estruturar)\b/,
          text: 'O prazo depende do ponto de partida da clínica. No diagnóstico gratuito, avalio o cenário e informo um prazo realista para estruturar o financeiro e iniciar a rotina mensal.',
          contact: true
        },
        {
          pattern: /\b(contador|contabilidade|contabil|parte fiscal|impostos)\b/,
          text: 'O BPO complementa o trabalho do contador: cuido da estrutura e da rotina financeira do dia a dia e entrego as informações organizadas para a contabilidade.'
        },
        {
          pattern: /\b(senha|seguranca|seguro|lgpd|confidencial|dados financeiros)\b/,
          text: 'Os dados são tratados com confidencialidade, prevista em contrato e de acordo com a LGPD. Trabalho apenas com as informações financeiras necessárias e com acesso restrito.'
        },
        {
          pattern: /\b(movimenta|movimentar|conta bancaria|acesso a conta|aprova|aprovacao|libera pagamentos|senha)\b/,
          text: 'Eu preparo os pagamentos e a rotina, mas a aprovação e a liberação final ficam com você ou com a pessoa que indicar. Você mantém o controle das senhas e autorizações.'
        },
        {
          pattern: /\b(repasse|repasses|honorarios|medicos e socios)\b/,
          text: 'Definimos juntos as regras de divisão, como produção, percentual ou valor fixo. Depois, calculo e documento os repasses mensalmente, com um relatório para cada profissional.'
        },
        {
          pattern: /\b(relatorio|relatorios|dre|lucro|resultado|indicadores|fluxo de caixa)\b/,
          text: 'Todo mês você recebe relatórios gerenciais, como fluxo de caixa e DRE por especialidade ou médico, além de uma conversa para explicar os números e apontar onde agir.'
        },
        {
          pattern: /\b(sistema|planilha|software|conta azul|dominio)\b/,
          text: 'Não necessariamente é preciso trocar de sistema ou planilha. O trabalho se adapta à ferramenta que a clínica já usa; melhorias podem ser sugeridas se fizerem sentido.'
        },
        {
          pattern: /\b(diagnostico|primeira conversa|comecar|comeco|inicio|proposta|agendar|contratar)\b/,
          text: 'Começamos com um diagnóstico gratuito para entender a rotina financeira e os pontos de atenção. A partir dele, alinhamos a estruturação, os processos e o início do acompanhamento mensal.',
          contact: true
        },
        {
          pattern: /\b(como funciona|como voces trabalham|metodologia|etapas|processo|rotina mensal|bpo)\b/,
          text: 'O trabalho acontece em três etapas: diagnóstico gratuito da clínica, estruturação das contas, do fluxo de caixa e das rotinas; depois, operação mensal com relatórios e explicação dos resultados.'
        },
        {
          pattern: /\b(quais servicos|servicos incluidos|o que inclui|o que esta incluido|o que faz|faz o bpo|glosa|convenio|conciliacao|contas a pagar|contas a receber|precificacao)\b/,
          text: 'O BPO pode incluir contas a pagar e receber, conciliação bancária, fluxo de caixa, controle de convênios e glosas, repasses, relatórios gerenciais e apoio à precificação.'
        },
        {
          pattern: /\b(clinica|clinicas|consultorio|consultorios|especialidade|medico|medicos)\b/,
          text: 'O trabalho é voltado à gestão financeira de clínicas, consultórios e médicos, com processos ajustados à rotina e às necessidades de cada operação.'
        }
      ];
      const match = answers.find((answer) => answer.pattern.test(normalized));
      return match || {
        text: 'Ainda não encontrei essa informação. Posso ajudar com metodologia, serviços, relatórios, repasses, prazo, valores, sistemas ou segurança dos dados. Se preferir, agende um diagnóstico gratuito.',
        contact: true
      };
    };

    const appendChatMessage = (text, speaker, includeContact = false) => {
      const message = document.createElement('div');
      message.className = `service-chat-message ${speaker}`;
      message.textContent = text;
      chatMessages.appendChild(message);

      if (includeContact) {
        const contactLink = document.createElement('a');
        contactLink.className = 'service-chat-contact';
        contactLink.href = '#contato';
        contactLink.textContent = 'Agendar diagnóstico gratuito';
        contactLink.addEventListener('click', () => setChatOpen(false));
        chatMessages.appendChild(contactLink);
      }

      chatMessages.scrollTop = chatMessages.scrollHeight;
    };

    const askIsis = (question) => {
      appendChatMessage(question, 'user');
      const answer = getAnswer(question);
      appendChatMessage(answer.text, 'assistant', answer.contact);
    };

    chatToggle.addEventListener('click', () => setChatOpen(chatPanel.hidden));
    chatClose.addEventListener('click', () => setChatOpen(false));
    chatMessages.addEventListener('click', (event) => {
      const suggestion = event.target.closest('[data-question]');
      if (suggestion) askIsis(suggestion.dataset.question);
    });
    chatForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const question = chatInput.value.trim();
      if (!question) return;
      chatInput.value = '';
      askIsis(question);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !chatPanel.hidden) setChatOpen(false);
    });
  }

  const leadForm = document.getElementById('lead-form');
  const formStatus = document.getElementById('form-status');
  const whatsappFallback = document.getElementById('whatsapp-fallback');

  if (leadForm && formStatus && whatsappFallback) {
    leadForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const formData = new FormData(leadForm);
      const priorities = formData.getAll('prioridades');
      const message = [
        'Olá! Gostaria de agendar um diagnóstico financeiro gratuito para minha clínica.',
        '',
        `Nome: ${formData.get('nome')}`,
        `Clínica: ${formData.get('clinica')}`,
        `WhatsApp: ${formData.get('whatsapp')}`,
        `Especialidade principal: ${formData.get('especialidade')}`,
        `Profissionais envolvidos nos repasses: ${formData.get('profissionais') || 'Não informado'}`,
        `Faturamento médio mensal: ${formData.get('faturamento') || 'Prefiro conversar'}`,
        `Pontos de atenção: ${priorities.length ? priorities.join(', ') : 'Não informado'}`,
        `Organização financeira atual: ${formData.get('contexto') || 'Não informado'}`
      ].join('\n');
      const whatsappUrl = `https://wa.me/5544999709549?text=${encodeURIComponent(message)}`;

      whatsappFallback.href = whatsappUrl;
      whatsappFallback.hidden = false;
      formStatus.textContent = 'Suas respostas estão prontas para enviar pelo WhatsApp. Se o WhatsApp não abrir, use o link abaixo.';
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    });
  }
});

document.getElementById("anos-atuacao").textContent = new Date().getFullYear() - 2020;