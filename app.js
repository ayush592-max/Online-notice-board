'use strict';

const $ = id => document.getElementById(id);
const cats = ['Examination', 'Events', 'Placement', 'Academic', 'Holidays', 'General'];

for (const category of cats) {
  for (const id of ['filter', 'category']) {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    $(id).append(option);
  }
}

let db = null;
let editing = null;
let adminId = null;
let notices = [];

const msg = (message, type = 'info') => {
  const node = $('message');
  node.textContent = message;
  node.dataset.type = type;
};
const clearMsg = () => msg('');
const todayISO = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};
const makeElement = (tag, text, className) => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
};
const makeButton = (label, handler, className = '') => {
  const button = makeElement('button', label, className);
  button.type = 'button';
  button.addEventListener('click', handler);
  return button;
};

function page(name = 'board') {
  const isAdminPage = name === 'admin';
  const isLoginPage = name === 'login';
  $('home').hidden = isAdminPage || isLoginPage;
  $('notices-section').hidden = isAdminPage || isLoginPage;
  $('academics').hidden = isAdminPage || isLoginPage;
  $('about').hidden = isAdminPage || isLoginPage;
  $('login').hidden = !isLoginPage;
  $('admin').hidden = !isAdminPage;
  $('home').hidden = isAdminPage || isLoginPage;
  $('notices-section').hidden = isAdminPage || isLoginPage;
  $('academics').hidden = isAdminPage || isLoginPage;
  $('about').hidden = isAdminPage || isLoginPage;
  document.querySelector('.quick-stats').hidden = isAdminPage || isLoginPage;
  clearMsg();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showError(error) {
  console.error(error);
  msg(error?.message || 'Something went wrong. Please try again.', 'error');
}

function render() {
  const query = $('search').value.trim().toLowerCase();
  const category = $('filter').value;
  const visible = notices.filter(notice => {
    const searchable = `${notice.title || ''} ${notice.description || ''}`.toLowerCase();
    return searchable.includes(query) && (!category || notice.category === category);
  });

  $('count').textContent = `${visible.length} notice${visible.length === 1 ? '' : 's'}`;
  const root = $('notices');
  root.replaceChildren();

  if (!visible.length) {
    root.append(makeElement('p', 'No matching notices. Try another search or category.', 'empty-state'));
    return;
  }

  for (const notice of visible) {
    const card = makeElement('article', undefined, 'notice-card');
    card.append(
      makeElement('span', notice.category, 'tag'),
      makeElement('h3', notice.title),
      makeElement('span', `Published ${notice.publish_date} · Until ${notice.expiry_date}`, 'meta')
    );
    const detail = makeElement('p', notice.description, 'notice-description');
    detail.hidden = true;
    const read = makeButton('Read full notice →', () => {
      detail.hidden = !detail.hidden;
      read.textContent = detail.hidden ? 'Read full notice →' : 'Close notice ↑';
    }, 'read-btn');
    card.append(read, detail);
    root.append(card);
  }
}

async function loadBoard() {
  if (!db) return;
  const { data, error } = await db.from('notices')
    .select('*')
    .eq('status', 'published')
    .lte('publish_date', todayISO())
    .gte('expiry_date', todayISO())
    .order('publish_date', { ascending: false })
    .order('notice_id', { ascending: false });

  if (error) throw error;
  notices = data || [];
  render();
}

async function isAdmin() {
  if (!db) return false;
  const { data: { user }, error } = await db.auth.getUser();
  if (error || !user) {
    adminId = null;
    return false;
  }

  const { data, error: adminError } = await db.from('admins')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle();

  if (adminError || !data) {
    adminId = null;
    return false;
  }
  adminId = user.id;
  return true;
}

function updateAdminStats(rows) {
  const all = rows || [];
  const today = todayISO();
  const published = all.filter(item => item.status === 'published');
  const drafts = all.filter(item => item.status === 'draft');
  const expired = published.filter(item => item.expiry_date < today);

  $('statTotal').textContent = String(all.length);
  $('statPublished').textContent = String(published.length);
  $('statDrafts').textContent = String(drafts.length);
  $('statExpired').textContent = String(expired.length);
}

async function loadManage() {
  const { data, error } = await db.from('notices')
    .select('*')
    .order('notice_id', { ascending: false });

  if (error) throw error;
  const rows = data || [];
  updateAdminStats(rows);

  const root = $('manage');
  root.replaceChildren();
  if (!rows.length) {
    root.append(makeElement('p', 'No notices yet. Select “New notice” to publish your first announcement.'));
    return;
  }

  for (const notice of rows) {
    const card = makeElement('article', undefined, 'admin-card');
    card.append(
      makeElement('span', `${notice.category} · ${notice.status}`, 'tag'),
      makeElement('h3', notice.title),
      makeElement('span', `${notice.publish_date} to ${notice.expiry_date}`, 'meta')
    );
    const actions = makeElement('div', undefined, 'actions');
    actions.append(
      makeButton('Edit', () => openEditor(notice)),
      makeButton('Delete', async () => {
        if (!confirm('Delete this notice permanently?')) return;
        try {
          const { error: deleteError } = await db.from('notices')
            .delete().eq('notice_id', notice.notice_id);
          if (deleteError) throw deleteError;
          await loadManage();
          await loadBoard();
          msg('Notice deleted successfully.');
        } catch (error) {
          showError(error);
        }
      }, 'danger')
    );
    card.append(actions);
    root.append(card);
  }
}

function openEditor(notice) {
  editing = notice?.notice_id ?? null;
  $('editorTitle').textContent = notice ? 'Edit notice' : 'New notice';
  $('title').value = notice?.title || '';
  $('description').value = notice?.description || '';
  $('category').value = notice?.category || cats[0];
  $('status').value = notice?.status || 'published';
  $('publish').value = notice?.publish_date || todayISO();
  $('expiry').value = notice?.expiry_date || todayISO();
  $('editor').hidden = false;
  $('title').focus();
  $('editor').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function showAdmin() {
  if (!db) return;
  try {
    if (await isAdmin()) {
      page('admin');
      $('logout').hidden = false;
      $('adminNav').textContent = 'Dashboard';
      $('editor').hidden = true;
      await loadManage();
    } else {
      page('login');
    }
  } catch (error) {
    showError(error);
  }
}

$('adminNav').addEventListener('click', showAdmin);
$('backToSite').addEventListener('click', () => page('board'));

$('logout').addEventListener('click', async () => {
  try {
    const { error } = await db.auth.signOut();
    if (error) throw error;
    adminId = null;
    $('logout').hidden = true;
    $('adminNav').textContent = 'Admin Login';
    page('board');
    await loadBoard();
  } catch (error) {
    showError(error);
  }
});

$('loginForm').addEventListener('submit', async event => {
  event.preventDefault();
  try {
    const { error } = await db.auth.signInWithPassword({
      email: $('email').value.trim(),
      password: $('password').value
    });
    if (error) throw error;
    if (!await isAdmin()) {
      await db.auth.signOut();
      throw new Error('This account is not an authorized administrator.');
    }
    $('password').value = '';
    await showAdmin();
  } catch (error) {
    showError(error);
  }
});

$('newNotice').addEventListener('click', () => openEditor(null));
$('cancel').addEventListener('click', () => {
  $('editor').hidden = true;
  editing = null;
});

$('noticeForm').addEventListener('submit', async event => {
  event.preventDefault();
  try {
    if (!await isAdmin()) throw new Error('Admin access required. Please sign in again.');
    if ($('expiry').value < $('publish').value) {
      throw new Error('Expiry date must be on or after the publication date.');
    }

    const title = $('title').value.trim();
    const description = $('description').value.trim();
    if (!title || !description) throw new Error('Title and description are required.');

    const row = {
      title,
      description,
      category: $('category').value,
      status: $('status').value,
      publish_date: $('publish').value,
      expiry_date: $('expiry').value
    };

    const result = editing !== null
      ? await db.from('notices').update(row).eq('notice_id', editing)
      : await db.from('notices').insert({ ...row, created_by: adminId });

    if (result.error) throw result.error;
    $('editor').hidden = true;
    editing = null;
    await loadManage();
    await loadBoard();
    msg('Notice saved successfully.');
  } catch (error) {
    showError(error);
  }
});

$('search').addEventListener('input', render);
$('filter').addEventListener('change', render);

(async function initialise() {
  try {
    const config = window.NOTICE_CONFIG;
    if (!config?.url || !config?.key ||
        config.url.startsWith('YOUR_') || config.key.startsWith('YOUR_')) {
      throw new Error('Setup required: add your existing Supabase project URL and public key in config.js.');
    }
    if (!window.supabase) {
      throw new Error('Supabase library could not load. Check your internet connection and refresh.');
    }

    db = window.supabase.createClient(config.url, config.key);
    await loadBoard();

    if (await isAdmin()) {
      $('logout').hidden = false;
      $('adminNav').textContent = 'Dashboard';
    }
  } catch (error) {
    showError(error);
  }
})();
