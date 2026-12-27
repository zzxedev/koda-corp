{
  // ---------- Where the installers are ----------
  // Leave DOWNLOADS_URL empty in these two cases:
  //  - on github.io, the page finds the latest release of its own repository;
  //  - on any other host, it uses the "downloads" folder next to this file.
  // With your own domain on GitHub Pages, write the address here, for example:
  // 'https://github.com/NAME/REPOSITORY/releases/latest/download/'
  const DOWNLOADS_URL = '';

  const APPS = {
    koda: { name: 'Koda', file: 'Koda-Setup-1.1.0.exe' },
    web: { name: 'Koda Web', file: 'Koda-Web-Setup-1.1.0.exe' },
  };

  const folder = () => {
    if (DOWNLOADS_URL) return DOWNLOADS_URL.replace(/\/?$/, '/');
    const { hostname, pathname } = location;
    if (!hostname.endsWith('.github.io')) return 'downloads/';
    const owner = hostname.split('.')[0];
    const repo = pathname.split('/')[1] || hostname;
    return `https://github.com/${owner}/${repo}/releases/latest/download/`;
  };

  const $ = (id) => document.getElementById(id);
  const note = $('note');
  const go = $('note-go');
  const copyLink = $('note-copy');
  const base = folder();
  const preview = 'preview' in document.documentElement.dataset;
  const platform = navigator.userAgentData?.platform || navigator.userAgent;
  const onWindows = /windows/i.test(platform);

  const show = (title, text, { href, label, file, copy } = {}) => {
    $('note-title').textContent = title;
    $('note-text').textContent = text;
    go.hidden = !href;
    if (href) {
      go.href = href;
      go.textContent = label;
      if (file) go.setAttribute('download', file); else go.removeAttribute('download');
    }
    copyLink.hidden = !copy;
    copyLink.textContent = 'Copy page link';
    note.hidden = true;
    void note.offsetWidth; // restarts the entrance when the message changes
    note.hidden = false;
  };

  for (const link of document.querySelectorAll('[data-get]')) {
    const app = APPS[link.dataset.get];
    const href = base + app.file;
    link.href = href;
    link.addEventListener('click', (e) => {
      if (preview) {
        e.preventDefault();
        show('This is a preview of the site', `The ${app.name} installer will download from here once the site is online.`);
      } else if (!onWindows) {
        e.preventDefault();
        show(`${app.name} needs a Windows PC`, 'Open this page on your PC to install it, or save the installer now and move it there.', { href, label: 'Download anyway', file: app.file, copy: true });
      } else {
        show(`${app.name} is downloading`, `When ${app.file} is ready, open it and follow the three steps.`, { href: '#install', label: 'See the steps' });
      }
    });
  }

  const copy = async (button, text) => {
    const label = button.textContent;
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = 'Copied';
    } catch {
      button.textContent = 'Copy blocked, select the text';
    }
    setTimeout(() => { button.textContent = label; }, 2200);
  };
  for (const b of document.querySelectorAll('[data-copy]')) b.addEventListener('click', () => copy(b, b.dataset.copy));
  copyLink.addEventListener('click', () => copy(copyLink, location.href.split('#')[0]));

  const close = () => { note.hidden = true; };
  $('note-close').addEventListener('click', close);
  go.addEventListener('click', close);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

  // Marks the part of the page you are reading in the header.
  const links = [...document.querySelectorAll('.top nav a')];
  const seen = new IntersectionObserver((list) => {
    for (const s of list) links.find((a) => a.hash === '#' + s.target.id)?.classList.toggle('on', s.isIntersecting);
  }, { rootMargin: '-45% 0px -50%' });
  for (const a of links) seen.observe(document.querySelector(a.hash));
}
