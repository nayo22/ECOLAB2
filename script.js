class PostsApp {
	constructor() {
		this.apiUrl = 'http://localhost:3004';
		this.currentView = 'posts';
		this.init();
	}

	init() {
		this.bindEvents();
		this.loadPosts();
	}

	bindEvents() {
		document.getElementById('createPostBtn').addEventListener('click', () => this.showCreateView());
		document.getElementById('backToListBtn').addEventListener('click', () => this.showPostsView());

		document.getElementById('createPostForm').addEventListener('submit', (e) => this.handleCreatePost(e));
	}

	async loadPosts() {
		try {
			this.showLoading();
			const response = await fetch(`${this.apiUrl}/posts`);

			if (!response.ok) {
				throw new Error(`HTTP error! status: ${response.status}`);
			}

			const posts = await response.json();
			this.renderPosts(posts);
		} catch (error) {
			console.error('Error loading posts:', error);
			this.showError('Error loading posts. Please check if the server is running.');
		}
	}

	renderPosts(posts) {
		const postsList = document.getElementById('postsList');

		if (posts.length === 0) {
			postsList.innerHTML = `
                <div class="empty-state">
                    <h3>no hay</h3>
                    <p>Create your first post</p>
                </div>
            `;
			return;
		}

		postsList.innerHTML = posts
			.map(
				(post) => `
            <div class="post-card" data-id="${post.id}">
                <img src="${post.imageUrl || 'https://via.placeholder.com/300x200?text=No+Image'}"
                     alt="${post.title}"
                     class="post-image"
                     onerror="this.src='https://via.placeholder.com/300x200?text=Image+Error'">
                <div class="post-content">
                    <h3 class="post-title">${post.title}</h3>
                    <p class="post-description">${post.description}</p>
                    <div class="post-actions">
                        <button class="btn btn-danger" onclick="postsApp.deletePost(${post.id})">
                            DELETE
                        </button>
                    </div>
                </div>
            </div>
        `
			)
			.join('');
	}

	async deletePost(postId) {
		if (!confirm('¿Estás seguro de que quieres eliminar este post?')) {
			return;
		}

		try {
			const response = await fetch(`${this.apiUrl}/posts/${postId}`, {
				method: 'DELETE',
			});

			if (!response.ok) {
				if (response.status === 404) {
					throw new Error('Post no encontrado');
				} else if (response.status === 500) {
					throw new Error('Error del servidor');
				} else {
					throw new Error(`Error HTTP: ${response.status}`);
				}
			}


			const postElement = document.querySelector(`[data-id="${postId}"]`);
			if (postElement) {
				postElement.remove();
			}


			const remainingPosts = document.querySelectorAll('.post-card');
			if (remainingPosts.length === 0) {
				this.renderPosts([]);
			}


			console.log('Post eliminado');
		} catch (error) {
			console.error('Error deleting post:', error);
			alert(`Error al eliminar el post: ${error.message}`);
		}
	}

	async handleCreatePost(event) {
		event.preventDefault();

		const formData = new FormData(event.target);
		const postData = {
			imageUrl: formData.get('imageUrl'),
			title: formData.get('title'),
			description: formData.get('description'),
		};

		try {
			const response = await fetch(`${this.apiUrl}/posts`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify(postData),
			});

			if (!response.ok) {
				throw new Error(`HTTP error! status: ${response.status}`);
			}

			const newPost = await response.json();

			event.target.reset();

			alert('Post created successfully!');
			this.showPostsView();
			this.loadPosts();
		} catch (error) {
			console.error('Error creating post:', error);
			alert('Error creating post. Please try again.');
		}
	}

	showCreateView() {
		document.getElementById('postsView').style.display = 'none';
		document.getElementById('createView').style.display = 'block';
		this.currentView = 'create';
	}

	showPostsView() {
		document.getElementById('createView').style.display = 'none';
		document.getElementById('postsView').style.display = 'block';
		this.currentView = 'posts';
	}

	showLoading() {
		const postsList = document.getElementById('postsList');
		postsList.innerHTML = `
            <div class="loading">
                <p>Loading posts...</p>
            </div>
        `;
	}

	showError(message) {
		const postsList = document.getElementById('postsList');
		postsList.innerHTML = `
            <div class="empty-state">
                <h3>Error</h3>
                <p>${message}</p>
                <button class="btn btn-primary" onclick="postsApp.loadPosts()">Retry</button>
            </div>
        `;
	}
}

document.addEventListener('DOMContentLoaded', () => {
	window.postsApp = new PostsApp();
});
