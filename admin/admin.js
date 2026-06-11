// Check authentication status
async function checkAuth() {
    const isLoginPage = window.location.pathname.endsWith('login.html');
    try {
        const response = await fetch('../api/auth.php?action=check');
        const data = await response.json();

        if (data.authenticated) {
            if (isLoginPage) {
                window.location.href = 'index.html';
            }
        } else {
            if (!isLoginPage) {
                window.location.href = 'login.html';
            }
        }
    } catch (error) {
        console.error('Auth check error:', error);
        if (!isLoginPage) {
            window.location.href = 'login.html';
        }
    }
}

// Format date string
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

// Handle Login
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const errorMsg = document.getElementById('error-message');

        try {
            const response = await fetch('../api/auth.php?action=login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            if (response.ok) {
                window.location.href = 'index.html';
            } else {
                const data = await response.json();
                errorMsg.textContent = data.error || 'Login failed';
                errorMsg.style.display = 'block';
            }
        } catch (error) {
            errorMsg.textContent = 'Network error. Try again.';
            errorMsg.style.display = 'block';
        }
    });
}

// Handle Logout
const logoutBtn = document.getElementById('logout-btn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        await fetch('../api/auth.php?action=logout');
        window.location.href = 'login.html';
    });
}

// Load Posts for Admin List
async function loadAdminPosts() {
    const tbody = document.getElementById('admin-posts-list');
    if (!tbody) return;

    try {
        const response = await fetch('../api/posts.php');
        const posts = await response.json();

        if (posts.length === 0) {
            tbody.innerHTML = '<tr><td colspan="3">No posts found.</td></tr>';
            return;
        }

        let html = '';
        posts.forEach(post => {
            html += `
                <tr>
                    <td><strong><a href="editor.html?id=${post.id}">${escapeHtml(post.title)}</a></strong></td>
                    <td>${formatDate(post.created_at)}</td>
                    <td>
                        <a href="editor.html?id=${post.id}">Edit</a> |
                        <button onclick="deletePost(${post.id})" class="btn-danger">Delete</button>
                    </td>
                </tr>
            `;
        });
        tbody.innerHTML = html;
    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="3">Error loading posts.</td></tr>';
    }
}

// Delete Post
async function deletePost(id) {
    if (!confirm('Are you sure you want to delete this post?')) return;

    try {
        const response = await fetch(`../api/posts.php?id=${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            loadAdminPosts();
        } else {
            alert('Failed to delete post');
        }
    } catch (error) {
        alert('Error deleting post');
    }
}

// Editor functionality
async function initEditor() {
    const form = document.getElementById('editor-form');
    if (!form) return;

    const urlParams = new URLSearchParams(window.location.search);
    const postId = urlParams.get('id');
    const titleInput = document.getElementById('title');
    const contentInput = document.getElementById('content');
    const idInput = document.getElementById('post-id');
    const titleEl = document.getElementById('editor-title');

    // If editing existing post
    if (postId) {
        titleEl.textContent = 'Edit Post';
        try {
            const response = await fetch(`../api/posts.php?id=${postId}`);
            if (response.ok) {
                const post = await response.json();
                idInput.value = post.id;
                titleInput.value = post.title;
                contentInput.value = post.content;
            } else {
                showMessage('Post not found', 'error');
            }
        } catch (error) {
            showMessage('Error loading post', 'error');
        }
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = idInput.value;
        const title = titleInput.value;
        const content = contentInput.value;

        const method = id ? 'PUT' : 'POST';
        const url = id ? `../api/posts.php?id=${id}` : '../api/posts.php';

        try {
            const response = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, content })
            });

            if (response.ok) {
                showMessage('Post saved successfully!', 'success');
                if (!id) {
                    // Redirect to edit mode for new post
                    const data = await response.json();
                    setTimeout(() => {
                        window.location.href = `editor.html?id=${data.id}`;
                    }, 1000);
                }
            } else {
                showMessage('Failed to save post', 'error');
            }
        } catch (error) {
            showMessage('Network error while saving', 'error');
        }
    });
}

function showMessage(msg, type) {
    const msgContainer = document.getElementById('editor-messages');
    msgContainer.innerHTML = `<div class="${type === 'error' ? 'error-message' : 'success-message'}">${msg}</div>`;
    setTimeout(() => {
        msgContainer.innerHTML = '';
    }, 3000);
}

// Helper function to prevent XSS
function escapeHtml(unsafe) {
    if (!unsafe) return '';
    return unsafe
         .replace(/&/g, "&amp;")
         .replace(/</g, "&lt;")
         .replace(/>/g, "&gt;")
         .replace(/"/g, "&quot;")
         .replace(/'/g, "&#039;");
}