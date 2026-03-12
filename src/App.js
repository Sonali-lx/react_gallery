import React, { useState } from 'react';
import './App.css';
import Gallery from './components/Gallery';

function App() {
  const [view, setView] = useState('all');
  return (
    <div className="App">
      <header className="app-header">
        <h1>picsart</h1>
        <div className="header-actions">
          <button onClick={() => setView('all')} className={view === 'all' ? 'active' : ''}>All</button>
          <button onClick={() => setView('favorites')} className={view === 'favorites' ? 'active' : ''}>Favorites</button>
        </div>
      </header>
      <Gallery view={view} setView={setView} />
    </div>
  );
}

export default App;
