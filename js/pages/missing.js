import { title } from '../html.js';

export const missing = () => `${title('Page not found')}
  <p class="info">There is nothing at this address. Try the <a href="#about">About page</a>.</p>`;
