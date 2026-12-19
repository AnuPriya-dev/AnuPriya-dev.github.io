document.getElementById('year').textContent = new Date().getFullYear();

document.querySelectorAll('.matrix-rain').forEach((rain, groupIndex) => {
  const glyphs = '01APNETCLOUD';
  for (let columnIndex = 0; columnIndex < 22; columnIndex += 1) {
    const column = document.createElement('span');
    let stream = '';
    for (let rowIndex = 0; rowIndex < 24; rowIndex += 1) {
      stream += `${glyphs[(columnIndex * 3 + rowIndex * 7 + groupIndex) % glyphs.length]}\n`;
    }
    column.className = 'matrix-column';
    column.textContent = stream;
    column.style.setProperty('--fall-time', `${14 + (columnIndex % 7) * 2}s`);
    column.style.setProperty('--fall-delay', `${-((columnIndex * 3) % 17)}s`);
    rain.appendChild(column);
  }
});

const themeButton = document.getElementById('theme');
themeButton.addEventListener('click', () => {
  const isLight = document.body.classList.toggle('light');
  themeButton.setAttribute('aria-pressed', String(isLight));
});

const menuButton = document.getElementById('menu');
const navigation = document.getElementById('nav');
menuButton.addEventListener('click', () => {
  const isOpen = navigation.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
});
document.querySelectorAll('#nav a').forEach((link) => link.addEventListener('click', () => {
  navigation.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}));

function setupCarousel(name) {
  const track = document.querySelector(`[data-carousel="${name}"]`);
  const controls = document.querySelector(`[data-controls="${name}"]`);
  const slider = controls.querySelector('input[type="range"]');
  const status = controls.querySelector('[data-status]');
  const previous = controls.querySelector('[data-step="-1"]');
  const next = controls.querySelector('[data-step="1"]');
  const cards = Array.from(track.children);

  function getMetrics() {
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const step = cards[0].getBoundingClientRect().width + gap;
    const visible = Math.max(1, Math.round((track.clientWidth + gap) / step));
    return { gap, step, visible, max: Math.max(0, cards.length - visible) };
  }

  function goTo(index) {
    const { step, max } = getMetrics();
    const target = Math.max(0, Math.min(max, index));
    slider.value = String(target);
    track.scrollTo({ left: target * step, behavior: 'smooth' });
  }

  function update() {
    const { step, visible, max } = getMetrics();
    const current = Math.max(0, Math.min(max, Math.round(track.scrollLeft / step)));
    slider.max = String(max);
    slider.value = String(current);
    slider.setAttribute('aria-valuetext', `${current + 1} to ${Math.min(cards.length, current + visible)} of ${cards.length}`);
    status.textContent = visible > 1
      ? `${String(current + 1).padStart(2, '0')}–${String(Math.min(cards.length, current + visible)).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`
      : `${String(current + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`;
    previous.disabled = current === 0;
    next.disabled = current === max;
  }

  slider.addEventListener('input', () => goTo(Number(slider.value)));
  previous.addEventListener('click', () => goTo(Number(slider.value) - 1));
  next.addEventListener('click', () => goTo(Number(slider.value) + 1));
  track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  window.addEventListener('resize', update);
  update();
}

setupCarousel('skills');
setupCarousel('projects');
setupCarousel('architecture');

const resumeDialog = document.getElementById('resume-dialog');
const resumeOpen = document.getElementById('resume-open');
resumeOpen.addEventListener('click', () => resumeDialog.showModal());
document.getElementById('resume-close').addEventListener('click', () => resumeDialog.close());
resumeDialog.addEventListener('click', (event) => {
  if (event.target === resumeDialog) resumeDialog.close();
});

const skillGroups = [
  ['.NET technologies', 'C#, .NET Core 6/7/8, ASP.NET Core, ASP.NET MVC, ASP.NET Zero, Web Forms, Blazor, WinForms, EF Core, Dapper, ADO.NET, Swagger, multithreading, IIS 6/7'],
  ['Microservices & architecture', 'Microservices, service discovery, API gateway, load balancing, distributed systems, DDD, SOA, CQRS, Saga pattern, event sourcing, event-driven architecture; Clean Architecture (learning)'],
  ['Frontend & web', 'Angular 14, React.js, AngularJS, Umbraco v17, JavaScript, TypeScript, HTML5, CSS3, jQuery, Bootstrap, XSLT'],
  ['Cloud & DevOps', 'AWS (S3, EC2, ElastiCache, ELB), Microsoft Azure, Terraform, Azure DevOps, Jenkins, CI/CD, infrastructure as code'],
  ['Containers', 'Docker and containerization; Kubernetes is marked as conditional in the resume and should be confirmed before presenting as hands-on experience'],
  ['Databases & search', 'SQL Server, MongoDB, PostgreSQL, MySQL, Oracle, Cosmos DB, Elasticsearch'],
  ['Messaging & caching', 'Apache Kafka, Redis, Amazon ElastiCache'],
  ['APIs & middleware', 'REST APIs, GraphQL, SOAP services, API integration, API versioning'],
  ['Security', 'OAuth 2.0, OpenID Connect, JWT authentication, Keycloak, API security, TLS, AES, RSA encryption'],
  ['Design patterns', 'SOLID, dependency injection, IoC, MVC, MVVM, circuit breaker, bulkhead, retry pattern, clean code, refactoring'],
  ['System design & performance', 'High availability, scalability, fault tolerance, performance and database optimization, distributed caching'],
  ['AI & agentic AI', 'GitHub Copilot, AI-assisted development, generative AI, LLMs, agentic AI concepts, AI agents, prompt engineering'],
  ['Testing & monitoring', 'Unit testing, xUnit, NUnit, integration testing, Application Insights, New Relic, centralized logging, root-cause analysis'],
  ['Technical leadership', 'Solution design, technical ownership, architecture reviews, technical decision-making, code reviews, coding standards, technical documentation'],
  ['Team & delivery', 'Technical mentoring, developer guidance, task delegation, Agile/Scrum, sprint planning, effort estimation, delivery coordination, risk management, stakeholder communication'],
  ['Tools & version control', 'Visual Studio, VS Code, Git, GitHub, Bitbucket, TFS, Jira, Burp Suite, GitHub Copilot']
];

const chatPanel = document.getElementById('chat-panel');
const chatLauncher = document.getElementById('chat-launcher');
const chatInput = document.getElementById('chat-input');
const chatMessages = document.getElementById('chat-messages');

function toggleChat(open) {
  chatPanel.hidden = !open;
  chatLauncher.setAttribute('aria-expanded', String(open));
  if (open) chatInput.focus();
}

chatLauncher.addEventListener('click', () => toggleChat(chatPanel.hidden));
document.getElementById('chat-close').addEventListener('click', () => toggleChat(false));

function appendMessage(text, role) {
  const message = document.createElement('div');
  message.className = `message ${role}`;
  message.textContent = text;
  chatMessages.appendChild(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function appendSkills() {
  const message = document.createElement('div');
  message.className = 'message assistant skill-answer';
  const intro = document.createElement('p');
  intro.textContent = 'Here are the skill areas listed in Anusha’s 2026 resume:';
  message.appendChild(intro);
  const list = document.createElement('ul');
  skillGroups.forEach(([category, skills]) => {
    const item = document.createElement('li');
    const title = document.createElement('strong');
    title.textContent = `${category}: `;
    item.append(title, document.createTextNode(skills));
    list.appendChild(item);
  });
  message.appendChild(list);
  chatMessages.appendChild(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function answerQuestion(question) {
  const query = question.toLowerCase();
  if (query.includes('skill') || query.includes('technology') || query.includes('tech stack')) {
    appendSkills();
  } else if (query.includes('project') || query.includes('built') || query.includes('work on')) {
    appendMessage('Her resume highlights ContentHub and MarCom integration at AIT Global/Broadridge; NeST NPSS banking payment work at Nest Digital, including real-time and batch fund transfers, reversals/returns, and Strong Customer Authentication APIs with Keycloak; an e-prescription application; Hotelogic hotel reporting; DallasIndia tour booking; and earlier web and custom application development.', 'assistant');
  } else if (query.includes('experience') || query.includes('career') || query.includes('company') || query.includes('role')) {
    appendMessage('Anusha is a Technology Lead at AIT Global India, working with Broadridge (Jan 2025–present). Previously she was a Senior Software Engineer at Nest Digital (Dec 2022–Jan 2025), Lead Developer at Centauruss IT Services (Sep 2015–Nov 2022), Senior Software Developer at HCL cdc (Aug 2014–Jul 2015), a .NET Developer at Right Bright (Feb–Aug 2014), and a .NET Developer at NoahSoft (Mar 2010–Jan 2014).', 'assistant');
  } else if (query.includes('education') || query.includes('degree') || query.includes('study')) {
    appendMessage('She earned a Bachelor of Computer Science and Engineering from Srinivasan Engineering College in 2011. Her resume also lists Higher Secondary (Mathematics & Science, 2007) and Secondary School Certificate (2005).', 'assistant');
  } else if (query.includes('contact') || query.includes('email') || query.includes('phone')) {
    appendMessage('You can contact Anusha at jsanupriya@gmail.com or +91 9487719325. Her LinkedIn profile is linkedin.com/in/anusha-p-1a40573b/.', 'assistant');
  } else if (query.includes('who') || query.includes('summary') || query.includes('about') || query.includes('background')) {
    appendMessage('Anusha Priya.JS is a Technology Lead with 15+ years of experience building enterprise applications across banking, healthcare, hotel management and digital content platforms. Her resume emphasizes .NET, Web API, microservices, AWS, distributed systems, solution design and technical delivery leadership.', 'assistant');
  } else {
    appendMessage('I can answer questions about Anusha’s skills, projects, experience, education or contact details. I use information from the supplied 2026 resume; this demo does not connect to an external AI service.', 'assistant');
  }
}

document.getElementById('chat-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const question = chatInput.value.trim();
  if (!question) return;
  appendMessage(question, 'user');
  chatInput.value = '';
  answerQuestion(question);
});

document.querySelectorAll('.chat-suggestions button').forEach((button) => button.addEventListener('click', () => {
  const question = button.textContent;
  appendMessage(question, 'user');
  answerQuestion(question);
}));
