import { createRoot } from 'react-dom/client';
import './index.css';
import './i18n/config';
import App from './App';
import '@fontsource/inter';

const container = document.getElementById('root');

if (container) {
  const root = createRoot(container as HTMLElement);
  root.render(<App />);
} else {
  console.error('Failed to find the root element');
}
