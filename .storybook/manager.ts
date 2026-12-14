import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';

const style = document.createElement('style');
style.textContent = `
  .sidebar-header a {
    display: inline-flex !important;
    align-items: center !important;
    gap: 8px !important;
    text-decoration: none !important;
  }
  .sidebar-header img {
    max-height: 24px !important;
    max-width: 50px !important;
    width: auto !important;
    height: auto !important;
    object-fit: contain;
  }
  .ivlabs-brand-label {
    color: #f8fafc;
    font-size: 14px;
    font-weight: 600;
    line-height: 1.2;
    white-space: nowrap;
  }
`;
document.head.appendChild(style);

const ensureBrandText = () => {
  const link = document.querySelector('.sidebar-header div > a');
  if (link && !link.querySelector('.ivlabs-brand-label')) {
    const label = document.createElement('span');
    label.className = 'ivlabs-brand-label';
    label.textContent = 'Interactive Video Labs';
    link.appendChild(label);
  }
};

const observer = new MutationObserver(ensureBrandText);
observer.observe(document.body, { childList: true, subtree: true });
window.addEventListener('DOMContentLoaded', ensureBrandText);

addons.setConfig({
  theme: create({
    base: 'dark',
    brandTitle: 'Interactive Video Labs',
    brandUrl: 'https://interactive-video-labs.github.io',
    brandImage: 'https://interactive-video-labs.github.io/img/logo.svg',
    brandTarget: '_self',
  }),
});