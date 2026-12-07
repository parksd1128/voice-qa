'use strict';
if (window.self === window.top) {
  const footer = document.querySelector('[data-owner-footer]');
  const menu = footer?.querySelector('[data-owner-tools]');
  if (menu) {
    menu.setAttribute('data-footer-tools-mount', '');
    footer.hidden = false;
    window.dispatchEvent(new Event('matharchive:footer-tools-mount'));
  }
}
