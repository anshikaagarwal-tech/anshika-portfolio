/* =================================================================
   ANSHIKA AGARWAL — ADMIN PANEL SCRIPT — admin.js
   Dynamic API Integration, CRUD operations & Auth flows
================================================================= */

(function () {
  'use strict';

  const API_BASE = window.PORTFOLIO_API_BASE || 'http://localhost:5000/api';
  
  // App State
  const state = {
    token: localStorage.getItem('token'),
    user: null,
    activeTab: 'overview',
    messages: [],
    projects: [],
    metrics: {
      totalMessages: 0,
      unreadMessages: 0,
      totalProjects: 0
    }
  };

  // DOM Elements
  const pageLoader = document.getElementById('pageLoader');
  const loginContainer = document.getElementById('loginContainer');
  const dashboardContainer = document.getElementById('dashboardContainer');
  const loginForm = document.getElementById('loginForm');
  const loginStatus = document.getElementById('loginStatus');
  const loginSubmit = document.getElementById('loginSubmit');
  const adminUsername = document.getElementById('adminUsername');
  const logoutBtn = document.getElementById('logoutBtn');
  const tabTitle = document.getElementById('tabTitle');
  const navItems = document.querySelectorAll('.nav-item');
  const tabPanes = document.querySelectorAll('.tab-pane');
  
  // Overview Tab elements
  const metricTotalMessages = document.getElementById('metricTotalMessages');
  const metricUnreadMessages = document.getElementById('metricUnreadMessages');
  const metricTotalProjects = document.getElementById('metricTotalProjects');
  const sysServerUrl = document.getElementById('sysServerUrl');
  const sysEnv = document.getElementById('sysEnv');
  const unreadBadge = document.getElementById('unreadBadge');
  const btnQuickNewProject = document.getElementById('btnQuickNewProject');
  
  // Table Lists
  const messagesList = document.getElementById('messagesList');
  const projectsList = document.getElementById('projectsList');
  
  // Modals
  const messageModal = document.getElementById('messageModal');
  const projectModal = document.getElementById('projectModal');
  const closeMsgModal = document.getElementById('closeMsgModal');
  const closeProjModal = document.getElementById('closeProjModal');
  
  // Message Modal details
  const msgModalSubject = document.getElementById('msgModalSubject');
  const msgModalSender = document.getElementById('msgModalSender');
  const msgModalEmail = document.getElementById('msgModalEmail');
  const msgModalDate = document.getElementById('msgModalDate');
  const msgModalIpAgent = document.getElementById('msgModalIpAgent');
  const msgModalBody = document.getElementById('msgModalBody');
  const btnModalArchive = document.getElementById('btnModalArchive');
  const btnModalReply = document.getElementById('btnModalReply');
  const btnModalDelete = document.getElementById('btnModalDelete');
  
  // Project Modal details
  const projectForm = document.getElementById('projectForm');
  const projModalTitle = document.getElementById('projModalTitle');
  const projId = document.getElementById('projId');
  const projTitle = document.getElementById('projTitle');
  const projCategory = document.getElementById('projCategory');
  const projDescription = document.getElementById('projDescription');
  const projTags = document.getElementById('projTags');
  const projDemoUrl = document.getElementById('projDemoUrl');
  const projGithubUrl = document.getElementById('projGithubUrl');
  const projImageUrl = document.getElementById('projImageUrl');
  const projSvgMarkup = document.getElementById('projSvgMarkup');
  const projFormStatus = document.getElementById('projFormStatus');
  const btnAddProject = document.getElementById('btnAddProject');
  const btnCancelProj = document.getElementById('btnCancelProj');

  // Network request wrapper with Authorization header
  async function fetchAPI(endpoint, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (state.token) {
      headers['Authorization'] = `Bearer ${state.token}`;
    }

    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers,
      });

      const data = await res.json().catch(() => ({}));
      
      if (!res.ok) {
        throw new Error(data.message || `Request failed with status ${res.status}`);
      }

      return data;
    } catch (err) {
      console.error(`[API error] ${endpoint}:`, err.message);
      throw err;
    }
  }

  // Escape HTML helper
  function escapeHtml(str = '') {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  /* ---------------------------------------------------------
     AUTH FLOW
  --------------------------------------------------------- */
  async function checkAuth() {
    showLoader(true);
    if (!state.token) {
      showLogin(true);
      showLoader(false);
      return;
    }

    try {
      const data = await fetchAPI('/auth/me');
      if (data.success && data.user) {
        state.user = data.user;
        adminUsername.textContent = state.user.username;
        showLogin(false);
        await initDashboard();
      } else {
        logout();
      }
    } catch (err) {
      logout(); // token invalid or expired
    } finally {
      showLoader(false);
    }
  }

  function showLogin(show) {
    if (show) {
      loginContainer.classList.remove('is-hidden');
      dashboardContainer.classList.add('is-hidden');
    } else {
      loginContainer.classList.add('is-hidden');
      dashboardContainer.classList.remove('is-hidden');
    }
  }

  function logout() {
    state.token = null;
    state.user = null;
    localStorage.removeItem('token');
    showLogin(true);
  }

  // Handle Login form
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      loginStatus.textContent = '';
      
      const username = loginForm.username.value.trim();
      const password = loginForm.password.value;

      if (!username || !password) {
        loginStatus.textContent = 'Please fill out all fields.';
        return;
      }

      loginSubmit.disabled = true;
      loginSubmit.classList.add('is-loading');

      try {
        const data = await fetchAPI('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ username, password })
        });

        if (data.success && data.token) {
          state.token = data.token;
          state.user = data.user;
          localStorage.setItem('token', data.token);
          adminUsername.textContent = state.user.username;
          showLogin(false);
          await initDashboard();
        }
      } catch (err) {
        loginStatus.textContent = err.message || 'Login failed. Verify credentials.';
      } finally {
        loginSubmit.disabled = false;
        loginSubmit.classList.remove('is-loading');
      }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', logout);
  }

  /* ---------------------------------------------------------
     DASHBOARD INITIALIZATION & TAB SWITCHING
  --------------------------------------------------------- */
  async function initDashboard() {
    sysServerUrl.textContent = API_BASE;
    sysEnv.textContent = 'production';
    
    // Fetch metrics and active tab content
    await refreshMetrics();
    await switchTab(state.activeTab);
  }

  async function refreshMetrics() {
    try {
      const messagesData = await fetchAPI('/contact');
      const projectsData = await fetchAPI('/projects');

      state.messages = messagesData.data || [];
      state.projects = projectsData.data || [];

      state.metrics.totalMessages = state.messages.length;
      state.metrics.unreadMessages = state.messages.filter(m => m.status === 'new').length;
      state.metrics.totalProjects = state.projects.length;

      // Render Overview metrics
      metricTotalMessages.textContent = state.metrics.totalMessages;
      metricUnreadMessages.textContent = state.metrics.unreadMessages;
      metricTotalProjects.textContent = state.metrics.totalProjects;

      // Update Sidebar notification badge
      if (state.metrics.unreadMessages > 0) {
        unreadBadge.textContent = state.metrics.unreadMessages;
        unreadBadge.classList.remove('is-hidden');
      } else {
        unreadBadge.classList.add('is-hidden');
      }
    } catch (err) {
      console.error('[metrics] Load failed:', err.message);
    }
  }

  async function switchTab(tabId) {
    state.activeTab = tabId;
    
    // UI active states
    navItems.forEach(item => {
      item.classList.toggle('is-active', item.dataset.tab === tabId);
    });

    tabPanes.forEach(pane => {
      pane.classList.toggle('is-active', pane.id === `tab-${tabId}`);
    });

    // Header Title
    tabTitle.textContent = tabId.charAt(0).toUpperCase() + tabId.slice(1);

    // Fetch tab data
    if (tabId === 'messages') {
      await loadMessagesTable();
    } else if (tabId === 'projects') {
      await loadProjectsTable();
    } else if (tabId === 'overview') {
      await refreshMetrics();
    }
  }

  // Setup tab click listeners
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      switchTab(item.dataset.tab);
    });
  });

  /* ---------------------------------------------------------
     TAB 2: MESSAGES CONTROL
  --------------------------------------------------------- */
  async function loadMessagesTable(filter = 'all') {
    messagesList.innerHTML = '<tr><td colspan="5" class="table-loading">Fetching messages...</td></tr>';
    
    try {
      await refreshMetrics();
      
      let filtered = state.messages;
      if (filter === 'new') {
        filtered = state.messages.filter(m => m.status === 'new');
      } else if (filter === 'archived') {
        filtered = state.messages.filter(m => m.status === 'archived');
      }

      if (filtered.length === 0) {
        messagesList.innerHTML = `<tr><td colspan="5" class="table-loading">No messages found.</td></tr>`;
        return;
      }

      messagesList.innerHTML = '';
      
      filtered.forEach(m => {
        const tr = document.createElement('tr');
        if (m.status === 'new') {
          tr.className = 'unread-row';
        }
        
        const dateStr = new Date(m.createdAt).toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });

        let badgeClass = 'badge--success';
        if (m.status === 'new') badgeClass = 'badge--info';
        if (m.status === 'archived') badgeClass = 'badge--danger';
        if (m.status === 'replied') badgeClass = 'badge--warning';

        tr.innerHTML = `
          <td>
            <div style="font-weight: 600;">${escapeHtml(m.name)}</div>
            <div style="font-size: 0.8rem; color: var(--color-text-muted);">${escapeHtml(m.email)}</div>
          </td>
          <td>${escapeHtml(m.subject)}</td>
          <td>${dateStr}</td>
          <td><span class="badge ${badgeClass}">${m.status}</span></td>
          <td class="table-actions">
            <button class="btn btn--outline btn--small btn-view-msg" data-id="${m._id}">View</button>
            <button class="btn btn--danger btn--small btn-delete-msg" data-id="${m._id}">Delete</button>
          </td>
        `;
        
        // click to view row
        tr.querySelector('.btn-view-msg').addEventListener('click', (e) => {
          e.stopPropagation();
          openMessageModal(m);
        });

        // click to delete
        tr.querySelector('.btn-delete-msg').addEventListener('click', (e) => {
          e.stopPropagation();
          deleteMessage(m._id);
        });

        messagesList.appendChild(tr);
      });
    } catch (err) {
      messagesList.innerHTML = `<tr><td colspan="5" class="table-loading error-msg">Failed to load messages.</td></tr>`;
    }
  }

  // Setup message list filter tabs
  const msgFilters = document.querySelectorAll('[data-filter-msg]');
  msgFilters.forEach(btn => {
    btn.addEventListener('click', () => {
      msgFilters.forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      loadMessagesTable(btn.dataset.filterMsg);
    });
  });

  async function openMessageModal(msg) {
    msgModalSubject.textContent = msg.subject;
    msgModalSender.textContent = msg.name;
    msgModalEmail.textContent = msg.email;
    msgModalEmail.href = `mailto:${msg.email}?subject=Re: ${encodeURIComponent(msg.subject)}`;
    msgModalDate.textContent = new Date(msg.createdAt).toLocaleString();
    msgModalIpAgent.textContent = `IP: ${msg.ip || 'Unknown'} | User-Agent: ${msg.userAgent || 'Unknown'}`;
    msgModalBody.textContent = msg.message;

    // Manage buttons based on status
    if (msg.status === 'archived') {
      btnModalArchive.textContent = 'Unarchive Message';
      btnModalArchive.onclick = () => updateMessageStatus(msg._id, 'read');
    } else {
      btnModalArchive.textContent = 'Archive Message';
      btnModalArchive.onclick = () => updateMessageStatus(msg._id, 'archived');
    }

    btnModalDelete.onclick = () => {
      closeModal(messageModal);
      deleteMessage(msg._id);
    };

    btnModalReply.onclick = () => {
      window.location.href = `mailto:${msg.email}?subject=Re: ${encodeURIComponent(msg.subject)}`;
      updateMessageStatus(msg._id, 'replied');
    };

    openModal(messageModal);

    // If message is new, mark as read
    if (msg.status === 'new') {
      try {
        await fetchAPI(`/contact/${msg._id}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: 'read' })
        });
        refreshMetrics(); // update sidebar counters in background
      } catch (err) {
        console.error('[contact] Mark read failed:', err.message);
      }
    }
  }

  async function updateMessageStatus(id, status) {
    showLoader(true);
    try {
      await fetchAPI(`/contact/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      closeModal(messageModal);
      await loadMessagesTable();
    } catch (err) {
      alert('Failed to update message status: ' + err.message);
    } finally {
      showLoader(false);
    }
  }

  async function deleteMessage(id) {
    if (!confirm('Are you sure you want to delete this message permanently?')) return;
    showLoader(true);
    try {
      await fetchAPI(`/contact/${id}`, {
        method: 'DELETE'
      });
      await loadMessagesTable();
    } catch (err) {
      alert('Failed to delete message: ' + err.message);
    } finally {
      showLoader(false);
    }
  }

  /* ---------------------------------------------------------
     TAB 3: PROJECTS CONTROL
  --------------------------------------------------------- */
  async function loadProjectsTable() {
    projectsList.innerHTML = '<tr><td colspan="5" class="table-loading">Fetching projects...</td></tr>';
    
    try {
      await refreshMetrics();

      if (state.projects.length === 0) {
        projectsList.innerHTML = `<tr><td colspan="5" class="table-loading">No projects found. Click Add Project to start.</td></tr>`;
        return;
      }

      projectsList.innerHTML = '';
      
      state.projects.forEach(p => {
        const tr = document.createElement('tr');
        const tagsHtml = (p.tags || []).map(t => `<span>${escapeHtml(t)}</span>`).join('');
        const dateStr = new Date(p.createdAt).toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        });

        tr.innerHTML = `
          <td style="font-weight: 600;">${escapeHtml(p.title)}</td>
          <td><span class="badge badge--info">${p.category}</span></td>
          <td><div class="tag-list">${tagsHtml}</div></td>
          <td>${dateStr}</td>
          <td class="table-actions">
            <button class="btn btn--outline btn--small btn-edit-proj" data-id="${p._id}">Edit</button>
            <button class="btn btn--danger btn--small btn-delete-proj" data-id="${p._id}">Delete</button>
          </td>
        `;

        tr.querySelector('.btn-edit-proj').addEventListener('click', () => openProjectFormModal(p));
        tr.querySelector('.btn-delete-proj').addEventListener('click', () => deleteProject(p._id));

        projectsList.appendChild(tr);
      });
    } catch (err) {
      projectsList.innerHTML = `<tr><td colspan="5" class="table-loading error-msg">Failed to load projects.</td></tr>`;
    }
  }

  function openProjectFormModal(project = null) {
    projectForm.reset();
    projFormStatus.textContent = '';
    
    if (project) {
      projModalTitle.textContent = 'Edit Project';
      projId.value = project._id;
      projTitle.value = project.title;
      projCategory.value = project.category;
      projDescription.value = project.description;
      projTags.value = (project.tags || []).join(', ');
      projDemoUrl.value = project.demoUrl || '';
      projGithubUrl.value = project.githubUrl || '';
      projImageUrl.value = project.imageUrl || '';
      projSvgMarkup.value = project.svgMarkup || '';
    } else {
      projModalTitle.textContent = 'Add Project';
      projId.value = '';
    }
    
    openModal(projectModal);
  }

  async function deleteProject(id) {
    if (!confirm('Are you sure you want to delete this project permanently?')) return;
    showLoader(true);
    try {
      await fetchAPI(`/projects/${id}`, {
        method: 'DELETE'
      });
      await loadProjectsTable();
    } catch (err) {
      alert('Failed to delete project: ' + err.message);
    } finally {
      showLoader(false);
    }
  }

  // Project Form submission (create/update)
  if (projectForm) {
    projectForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      projFormStatus.textContent = '';
      
      const id = projId.value;
      const title = projTitle.value.trim();
      const category = projCategory.value;
      const description = projDescription.value.trim();
      const tagsRaw = projTags.value;
      const demoUrl = projDemoUrl.value.trim();
      const githubUrl = projGithubUrl.value.trim();
      const imageUrl = projImageUrl.value.trim();
      const svgMarkup = projSvgMarkup.value.trim();

      if (!title || !category || !description || !tagsRaw) {
        projFormStatus.textContent = 'Please fill out all required fields (*)';
        return;
      }

      // Convert tags comma string to array
      const tags = tagsRaw.split(',').map(t => t.trim()).filter(Boolean);

      const payload = {
        title,
        category,
        description,
        tags,
        demoUrl,
        githubUrl,
        imageUrl,
        svgMarkup
      };

      const submitBtnEl = document.getElementById('btnSubmitProj');
      submitBtnEl.disabled = true;

      try {
        let res;
        if (id) {
          // Update
          res = await fetchAPI(`/projects/${id}`, {
            method: 'PUT',
            body: JSON.stringify(payload)
          });
        } else {
          // Create
          res = await fetchAPI('/projects', {
            method: 'POST',
            body: JSON.stringify(payload)
          });
        }

        if (res.success) {
          closeModal(projectModal);
          await loadProjectsTable();
        }
      } catch (err) {
        projFormStatus.textContent = err.message || 'Error processing request.';
      } finally {
        submitBtnEl.disabled = false;
      }
    });
  }

  /* ---------------------------------------------------------
     MODAL CONTROLS & LISTENERS
  --------------------------------------------------------- */
  function openModal(modalEl) {
    modalEl.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(modalEl) {
    modalEl.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  [closeMsgModal, messageModal?.querySelector('.modal__backdrop')].forEach(el => {
    el?.addEventListener('click', () => closeModal(messageModal));
  });

  [closeProjModal, btnCancelProj, projectModal?.querySelector('.modal__backdrop')].forEach(el => {
    el?.addEventListener('click', () => closeModal(projectModal));
  });

  // Attach button triggers
  if (btnAddProject) {
    btnAddProject.addEventListener('click', () => openProjectFormModal());
  }
  if (btnQuickNewProject) {
    btnQuickNewProject.addEventListener('click', () => {
      switchTab('projects').then(() => openProjectFormModal());
    });
  }

  // Loader helpers
  function showLoader(show) {
    if (pageLoader) {
      pageLoader.classList.toggle('is-hidden', !show);
    }
  }

  // Start app
  checkAuth();

})();
