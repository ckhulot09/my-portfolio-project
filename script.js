const root = document.documentElement;
const header = document.querySelector('.site-header');
const menu = document.querySelector('#navigation');
const menuButton = document.querySelector('.menu-toggle');
const themeButton = document.querySelector('.theme-toggle');
const navLinks = [...menu.querySelectorAll('a')];
const sections = navLinks.map(link => document.querySelector(link.hash));

root.classList.add('js');
document.querySelector('#year').textContent = new Date().getFullYear();
menuButton.hidden = false;
themeButton.hidden = false;

function setTheme(light) {
  root.dataset.theme = light ? 'light' : 'dark';
  themeButton.setAttribute('aria-pressed', light);
  themeButton.querySelector('use').setAttribute('href', light ? '#moon' : '#sun');
}

setTheme(root.dataset.theme === 'light');
themeButton.addEventListener('click', () => {
  setTheme(root.dataset.theme !== 'light');
  try {
    localStorage.setItem('portfolio-theme', root.dataset.theme);
  } catch { /* The current tab can still change themes. */ }
});

// Keep the heading and screen reader description stable while the visible role changes.
const typing = document.querySelector('.typing');
const roles = [typing.textContent, 'Full-Stack Developer', 'IT Infrastructure Specialist', 'Mobile App Developer'];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let timer;
let roleIndex = 0;
let heroVisible = true;

function typeRole() {
  const next = roles[roleIndex];
  let length = 0;
  function addLetter() {
    typing.textContent = next.slice(0, ++length);
    timer = length === next.length ? setTimeout(eraseRole, 3300) : setTimeout(addLetter, 67);
  }
  addLetter();
}

function eraseRole() {
  typing.textContent = typing.textContent.slice(0, -1);
  if (typing.textContent.length) {
    timer = setTimeout(eraseRole, 32);
  } else {
    roleIndex = (roleIndex + 1) % roles.length;
    timer = setTimeout(typeRole, 140);
  }
}

function syncTyping() {
  clearTimeout(timer);
  if (reducedMotion.matches) roleIndex = 0;
  typing.textContent = roles[roleIndex];
  if (heroVisible && !document.hidden && !reducedMotion.matches) timer = setTimeout(eraseRole, 3300);
}

reducedMotion.addEventListener('change', syncTyping);
document.addEventListener('visibilitychange', syncTyping);
new IntersectionObserver(([entry]) => {
  heroVisible = entry.isIntersecting;
  syncTyping();
}).observe(typing.parentElement);

function setMenu(open) {
  menu.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', open);
  menuButton.querySelector('use').setAttribute('href', open ? '#close' : '#menu');
}

menuButton.addEventListener('click', () => {
  const open = !menu.classList.contains('open');
  setMenu(open);
  if (open) navLinks[0].focus({ preventScroll: true });
});
document.addEventListener('click', event => {
  if (menu.classList.contains('open') && (!header.contains(event.target) || event.target.closest('a'))) {
    setMenu(false);
  }
});
header.addEventListener('focusout', event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  }
});
window.matchMedia('(max-width: 900px)').addEventListener('change', () => setMenu(false));

let currentSection;
function markCurrentSection() {
  const atBottom = window.scrollY + window.innerHeight >= root.scrollHeight - 2;
  const marker = header.offsetHeight + window.innerHeight * 0.24;
  const active = atBottom ? sections.length - 1 : sections.findLastIndex(section => section.getBoundingClientRect().top <= marker);
  if (active === currentSection) return;
  currentSection = active;
  navLinks.forEach((link, index) => {
    if (index === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

window.addEventListener('scroll', markCurrentSection, { passive: true });
window.addEventListener('resize', markCurrentSection);
document.querySelectorAll('details').forEach(panel => panel.addEventListener('toggle', markCurrentSection));
markCurrentSection();

const filters = document.querySelector('.filters');
const projects = document.querySelectorAll('.project');
filters.hidden = false;
filters.addEventListener('click', event => {
  const selected = event.target.closest('button');
  if (!selected) return;
  const category = selected.dataset.filter;
  for (const button of filters.children) button.setAttribute('aria-pressed', button === selected);
  for (const project of projects) {
    project.hidden = category !== 'all' && project.dataset.category !== category;
  }
  markCurrentSection();
});

const showcase = document.querySelector('#showcase');
if (showcase.showModal) {
  const previewLink = document.querySelector('.showcase-link');
  previewLink.setAttribute('aria-haspopup', 'dialog');
  previewLink.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showcase.showModal();
    showcase.scrollTop = 0;
  });
  showcase.addEventListener('click', event => {
    if (event.target === showcase) showcase.close();
  });
}

const copyButton = document.querySelector('.copy');
if (navigator.clipboard?.writeText) {
  copyButton.hidden = false;
  const message = document.querySelector('.copy-result');
  const email = document.querySelector('#email-address');
  let clearMessage;
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(email.textContent);
      message.textContent = 'Email copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(email);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      message.textContent = 'Email selected for copying';
    }
    clearTimeout(clearMessage);
    clearMessage = setTimeout(() => { message.textContent = ''; }, 2600);
  });
}
