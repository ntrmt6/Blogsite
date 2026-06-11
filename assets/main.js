// Format date string
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

// Load all posts on the homepage
async function loadPosts() {
    const container = document.getElementById('posts-container');

    try {
        const response = await fetch('api/posts.php');
        if (!response.ok) throw new Error('Failed to fetch posts');

        const posts = await response.json();

        if (posts.length === 0) {
            container.innerHTML = '<p>No posts found.</p>';
            return;
        }

        let html = '';
        posts.forEach(post => {
            html += `
                <article class="post">
                    <h2 class="post-title"><a href="post.html?id=${post.id}">${escapeHtml(post.title)}</a></h2>
                    <div class="post-meta">
                        Published on <time datetime="${post.created_at}">${formatDate(post.created_at)}</time>
                    </div>
                    <div class="post-excerpt">
                        <p>${escapeHtml(post.excerpt)}${post.excerpt.length >= 150 ? '...' : ''}</p>
                    </div>
                    <a href="post.html?id=${post.id}" class="read-more">Read More &raquo;</a>
                </article>
            `;
        });

        container.innerHTML = html;
    } catch (error) {
        console.error('Error:', error);
        container.innerHTML = '<p>Error loading posts. Please try again later.</p>';
    }
}

// Load a single post on the post page
async function loadSinglePost() {
    const container = document.getElementById('single-post');
    const urlParams = new URLSearchParams(window.location.search);
    const postId = urlParams.get('id');

    if (!postId) {
        container.innerHTML = '<p>Post not found.</p>';
        return;
    }

    try {
        const response = await fetch(`api/posts.php?id=${postId}`);

        if (response.status === 404) {
            container.innerHTML = '<h1>Post not found</h1><p>The post you are looking for does not exist.</p>';
            return;
        }

        if (!response.ok) throw new Error('Failed to fetch post');

        const post = await response.json();

        // Simple line break replacement for content rendering
        const formattedContent = escapeHtml(post.content).replace(/\n/g, '<br>');

        container.innerHTML = `
            <h1>${escapeHtml(post.title)}</h1>
            <div class="post-meta">
                Published on <time datetime="${post.created_at}">${formatDate(post.created_at)}</time>
            </div>
            <div class="post-body">
                <p>${formattedContent}</p>
            </div>
        `;

        document.title = `${post.title} - My Blog`;
    } catch (error) {
        console.error('Error:', error);
        container.innerHTML = '<p>Error loading post. Please try again later.</p>';
    }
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