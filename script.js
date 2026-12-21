const root = document.documentElement;
const header = document.querySelector('.site-header');
const menu = document.querySelector('#navigation');
const menuButton = document.querySelector('.menu-toggle');
const themeButton = document.querySelector('.theme-toggle');
const navLinks = [...menu.querySelectorAll('a'), header.querySelector('.button-contact')];
const sections = navLinks.map(link => document.querySelector(link.hash));

root.classList.add('js');
document.querySelector('#year').textContent = new Date().getFullYear();
menuButton.hidden = false;
themeButton.hidden = false;
themeButton.setAttribute('aria-pressed', root.dataset.theme === 'dark');

themeButton.addEventListener('click', () => {
  const dark = root.dataset.theme !== 'dark';
  root.dataset.theme = dark ? 'dark' : 'light';
  themeButton.setAttribute('aria-pressed', dark);
  try {
    localStorage.setItem('theme', root.dataset.theme);
  } catch { /* Still allow switching themes in this tab. */ }
});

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
  if (!header.contains(event.target) || event.target.closest('a')) setMenu(false);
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
window.matchMedia('(max-width: 780px)').addEventListener('change', () => setMenu(false));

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
  const email = document.querySelector('.email-row a');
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
