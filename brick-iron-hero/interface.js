/* Presentation only. Gameplay and saved state remain owned by the game loop. */
(() => {
  const title = document.querySelector('.iron-title');
  if (title && title.textContent.trim() === 'IRON HERO') {
    const accent = document.createElement('span');
    accent.className = 'title-accent';
    accent.textContent = 'HERO';
    title.replaceChildren(document.createTextNode('IRON '), accent);
  }

  // Monochrome graphics inherit the label color for hover, pad focus and disabled states.
  const symbols = {
    play: '<path d="m7 4 13 8-13 8z"/>',
    save: '<path d="M6 3h12v18l-6-4-6 4z"/>',
    levels: '<path d="m12 3 10 5-10 5L2 8zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
    film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M6 9l3-5m3 5 3-5m3 5 2-4m-10 7 4 2.5-4 2.5z"/>',
    settings: '<path d="M3 6h5m4 0h9M3 12h11m4 0h3M3 18h3m4 0h11"/><circle cx="10" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="8" cy="18" r="2"/>',
    back: '<path d="m11 5-7 7 7 7M4 12h16"/>',
    globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>'
  };
  const buttons = {
    play: '#start,#confirmNew,#resumeGame',
    save: '#continueGame,#saveReturn',
    levels: '#selectLevel', film: '#watchTrailer', settings: '#openOptions',
    back: '#menu [data-back]', globe: '#caveFree'
  };
  for (const [name, selector] of Object.entries(buttons)) {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + symbols[name] + '</svg>';
    const mask = 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
    document.querySelectorAll(selector).forEach(button => button.style.setProperty('--control-icon', mask));
  }

  const audio = document.getElementById('audioState');
  if (audio) {
    const reflectAudio = () => audio.classList.toggle('needs-touch', audio.textContent.includes('DOTKNIJ'));
    reflectAudio();
    new MutationObserver(reflectAudio).observe(audio, { childList:true, characterData:true, subtree:true });
    audio.title = 'Włącz dźwięk lub powtórz aktualną kwestię';
  }

  const heights = { obj: '--obj-height', scoreboard: '--score-height', starkStats: '--stats-height', actions: '--actions-height' };
  const root = document.documentElement;
  if (window.ResizeObserver) {
    const observer = new ResizeObserver(entries => {
      for (const entry of entries) {
        const height = entry.target.offsetHeight;
        if (height) root.style.setProperty(heights[entry.target.id], height + 'px');
      }
    });
    Object.keys(heights).forEach(id => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
  }
})();
