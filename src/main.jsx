import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './theme/index.css';
import './theme/workspace.css';
import './components/ui/skeleton/skeleton.css';

const Root =
  import.meta.env.DEV && __ROOM_PREVIEW__
    ? React.lazy(() => import('./preview/DiscoveryPreview'))
    : App;

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <React.Suspense fallback={null}>
      <Root />
    </React.Suspense>
  </React.StrictMode>,
);
