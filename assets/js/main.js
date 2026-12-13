const body = document.body;
const themeToggle = document.querySelector('.theme-toggle');
const menuToggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#primary-navigation');
const currentYear = document.querySelector('#current-year');
const identityCard = document.querySelector('.identity-card');
const identityCardHolder = document.querySelector('.identity-card-holder');
const heroVisual = document.querySelector('.hero-visual');
const portraitReturn = document.querySelector('.portrait-return');
const heroNoteTop = document.querySelector('.note-top');
const suggestionForm = document.querySelector('#suggestion-form');
const suggestionStatus = document.querySelector('#suggestion-status');
const spotifyEmbed = document.querySelector('#spotify-embed');
const spotifyPlaceholder = document.querySelector('#spotify-placeholder');
const spotifyMessage = document.querySelector('#spotify-message');
const commentsBoard = document.querySelector('#comments-board');
const commentForm = document.querySelector('#comment-form');
const commentList = document.querySelector('#comment-list');
const commentStatus = document.querySelector('#comment-status');

const setTheme = (theme) => {
  const isLight = theme === 'light';
  body.dataset.theme = isLight ? 'light' : 'dark';
  themeToggle.setAttribute('aria-pressed', String(isLight));
  themeToggle.setAttribute('aria-label', isLight ? 'Aktifkan tema gelap' : 'Aktifkan tema terang');
  document.querySelector('meta[name="theme-color"]').setAttribute('content', isLight ? '#f3f6fc' : '#080d1a');
};

const savedTheme = localStorage.getItem('abdul-theme');
setTheme(savedTheme === 'light' ? 'light' : 'dark');

themeToggle.addEventListener('click', () => {
  const nextTheme = body.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(nextTheme);
  localStorage.setItem('abdul-theme', nextTheme);
});

const closeNavigation = () => {
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Buka navigasi');
  navigation.classList.remove('is-open');
};

menuToggle.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Buka navigasi' : 'Tutup navigasi');
  navigation.classList.toggle('is-open', !isOpen);
});

navigation.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', closeNavigation);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeNavigation();
});

currentYear.textContent = new Date().getFullYear();

const setIdentityCardVisible = (isVisible, moveFocus = true) => {
  const isBehind = !isVisible;
  identityCardHolder.classList.toggle('is-behind', isBehind);
  heroVisual.classList.toggle('is-card-behind', isBehind);
  identityCard.setAttribute('aria-pressed', String(isVisible));
  identityCard.setAttribute(
    'aria-label',
    isVisible ? 'Sembunyikan kartu identitas di belakang foto.' : 'Kartu berada di belakang foto.'
  );
  identityCard.tabIndex = isBehind ? -1 : 0;
  identityCardHolder.setAttribute('aria-hidden', String(isBehind));
  portraitReturn.hidden = isVisible;
  heroNoteTop.hidden = isVisible;

  if (moveFocus) {
    (isVisible ? identityCard : portraitReturn).focus({ preventScroll: true });
  }
};

identityCard.addEventListener('click', () => setIdentityCardVisible(false));
portraitReturn.addEventListener('click', () => setIdentityCardVisible(true));

const playlistMatch = spotifyEmbed.dataset.playlistUrl.trim().match(
  /^https:\/\/open\.spotify\.com\/playlist\/([A-Za-z0-9]+)\/?(?:[?#].*)?$/i
);

if (playlistMatch) {
  spotifyEmbed.src = `https://open.spotify.com/embed/playlist/${playlistMatch[1]}?utm_source=generator`;
  spotifyEmbed.hidden = false;
  spotifyPlaceholder.hidden = true;
} else if (spotifyEmbed.dataset.playlistUrl.trim()) {
  spotifyMessage.textContent = 'URL playlist belum valid. Gunakan link playlist dari open.spotify.com.';
}

const showSuggestionStatus = (message, status) => {
  suggestionStatus.textContent = message;
  suggestionStatus.className = `feedback-status is-${status}`;
  suggestionStatus.hidden = false;
};

suggestionForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const messageField = suggestionForm.elements.message;
  const message = messageField.value.trim();

  if (!message) {
    messageField.setCustomValidity('Pesan tidak boleh kosong.');
    messageField.reportValidity();
    return;
  }

  messageField.setCustomValidity('');
  if (!suggestionForm.reportValidity()) return;

  const endpoint = suggestionForm.dataset.endpoint.trim();
  if (!endpoint) {
    showSuggestionStatus(
      'Saran belum dikirim. Endpoint pengiriman belum dikonfigurasi, jadi pesan tidak disimpan.',
      'pending'
    );
    return;
  }

  const formData = new FormData(suggestionForm);
  const payload = {
    name: formData.get('name').trim(),
    email: formData.get('email').trim(),
    category: formData.get('category'),
    message
  };

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`Endpoint merespons dengan status ${response.status}.`);
    }

    showSuggestionStatus('Terima kasih, saran berhasil dikirim.', 'success');
    suggestionForm.reset();
  } catch (error) {
    showSuggestionStatus('Saran belum berhasil dikirim. Periksa koneksi atau coba lagi.', 'error');
    console.error('Gagal mengirim saran:', error);
  }
});

suggestionForm.elements.message.addEventListener('input', (event) => {
  event.currentTarget.setCustomValidity('');
});

suggestionForm.addEventListener('input', () => {
  suggestionStatus.hidden = true;
});

suggestionForm.addEventListener('change', () => {
  suggestionStatus.hidden = true;
});

const showCommentStatus = (message, status) => {
  commentStatus.textContent = message;
  commentStatus.className = `feedback-status is-${status}`;
  commentStatus.hidden = false;
};

const showCommentPlaceholder = (message) => {
  commentList.replaceChildren();
  const placeholder = document.createElement('p');
  placeholder.className = 'comment-empty';
  placeholder.textContent = message;
  commentList.append(placeholder);
};

const renderComments = (comments) => {
  commentList.replaceChildren();
  const validComments = comments.filter((comment) => (
    comment
    && typeof comment.name === 'string'
    && typeof comment.message === 'string'
    && comment.name.trim()
    && comment.message.trim()
  ));

  if (!validComments.length) {
    showCommentPlaceholder('Belum ada komentar. Jadilah yang pertama berbagi.');
    return;
  }

  validComments.forEach((comment) => {
    const item = document.createElement('article');
    item.className = 'comment-item';

    const header = document.createElement('div');
    header.className = 'comment-item-header';
    const name = document.createElement('strong');
    name.textContent = comment.name.trim();
    header.append(name);

    if (typeof comment.createdAt === 'string' && !Number.isNaN(Date.parse(comment.createdAt))) {
      const time = document.createElement('time');
      time.dateTime = comment.createdAt;
      time.textContent = new Date(comment.createdAt).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
      header.append(time);
    }

    const message = document.createElement('p');
    message.textContent = comment.message.trim();
    item.append(header, message);
    commentList.append(item);
  });
};

const loadComments = async () => {
  const endpoint = commentsBoard.dataset.endpoint.trim();
  if (!endpoint) return;

  try {
    const response = await fetch(endpoint, { headers: { Accept: 'application/json' } });
    if (!response.ok) {
      throw new Error(`Endpoint komentar merespons dengan status ${response.status}.`);
    }

    const result = await response.json();
    const comments = Array.isArray(result) ? result : result.comments;
    if (!Array.isArray(comments)) {
      throw new Error('Format daftar komentar dari endpoint tidak sesuai.');
    }
    renderComments(comments);
  } catch (error) {
    showCommentPlaceholder('Komentar tidak dapat dimuat saat ini. Silakan coba lagi nanti.');
    console.error('Gagal memuat komentar publik:', error);
  }
};

commentForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const nameField = commentForm.elements.name;
  const messageField = commentForm.elements.message;
  const name = nameField.value.trim();
  const message = messageField.value.trim();

  nameField.setCustomValidity(name ? '' : 'Nama wajib diisi agar pengunjung tahu siapa yang berkomentar.');
  messageField.setCustomValidity(message ? '' : 'Komentar tidak boleh kosong.');
  if (!commentForm.reportValidity()) return;

  const endpoint = commentsBoard.dataset.endpoint.trim();
  if (!endpoint) {
    showCommentStatus(
      'Komentar belum dikirim. Endpoint publik belum dikonfigurasi, jadi komentar belum tersimpan atau terlihat oleh pengunjung lain.',
      'pending'
    );
    return;
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, message })
    });

    if (!response.ok) {
      throw new Error(`Endpoint komentar merespons dengan status ${response.status}.`);
    }

    commentForm.reset();
    showCommentStatus('Komentar berhasil dikirim.', 'success');
    await loadComments();
  } catch (error) {
    showCommentStatus('Komentar belum berhasil dikirim. Periksa koneksi atau coba lagi.', 'error');
    console.error('Gagal mengirim komentar:', error);
  }
});

commentForm.addEventListener('input', () => {
  commentStatus.hidden = true;
});

commentForm.addEventListener('change', () => {
  commentStatus.hidden = true;
});

loadComments();
