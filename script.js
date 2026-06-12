const API_BASE = window.location.origin.includes('localhost')
    ? 'http://localhost:3000/api'
    : 'https://backend-panzzstore.vercel.app/api';

let products = [];
let testimonials = [];
let games = [];
let selectedFiles = [];
let selectedTestimonialFile = null;
let editingProductId = null;
let deletingProductId = null;
let deletingTestimonialId = null;
let deletingGameId = null;

document.addEventListener('DOMContentLoaded', () => {
    initTabs();
    initDragDrop();
    initTestimonialDragDrop();
    loadGames();
    loadProducts();
    loadTestimonials();
    initForm();
    initGameForm();
    initTestimonialForm();
    initModals();
    initRefreshBtn();
});

function initTabs() {
    const navBtns = document.querySelectorAll('.nav-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    const pageTitle = document.getElementById('page-title');

    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tab = btn.getAttribute('data-tab');

            navBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            tabContents.forEach(content => content.style.display = 'none');
            document.getElementById(`${tab}-tab`).style.display = 'block';

            if (tab === 'products') pageTitle.textContent = 'Manajemen Produk';
            else if (tab === 'add') pageTitle.textContent = 'Tambah Produk';
            else if (tab === 'games') {
                pageTitle.textContent = 'Manajemen Game';
                loadGames();
            }
            else if (tab === 'testimonials') {
                pageTitle.textContent = 'Testimonial';
                loadTestimonials();
            }
        });
    });
}

async function loadGames() {
    try {
        const res = await fetch(`${API_BASE}/games`);
        games = await res.json();
        renderGames();
        populateGameSelects();
    } catch (err) {
        console.error('Error loading games:', err);
        games = [];
        renderGames();
    }
}

function renderGames() {
    const container = document.getElementById('gamesList');
    container.innerHTML = '';

    if (games.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-gamepad"></i><p>Belum ada game</p></div>';
        return;
    }

    games.forEach(game => {
        const card = document.createElement('div');
        card.className = 'game-card';
        card.innerHTML = `
            <div class="game-icon">
                <i class="${game.icon}"></i>
            </div>
            <div class="game-info">
                <h4>${game.name}</h4>
                <p class="game-code">Kode: ${game.code}</p>
            </div>
            <button class="btn-icon btn-delete" onclick="confirmDeleteGame('${game._id}')">
                <i class="fas fa-trash"></i>
            </button>
        `;
        container.appendChild(card);
    });
}

function populateGameSelects() {
    const productSelect = document.getElementById('game');
    const testimonialSelect = document.getElementById('testimonialGame');
    const testimonialSelectMain = document.getElementById('testimonialGame');

    // Populate product form
    if (productSelect) {
        productSelect.innerHTML = '<option value="">Pilih Game</option>';
        games.forEach(game => {
            productSelect.innerHTML += `<option value="${game.code}">${game.name}</option>`;
        });
    }

    // Populate testimonial form (admin)
    if (testimonialSelect) {
        testimonialSelect.innerHTML = '<option value="">Pilih Game</option>';
        games.forEach(game => {
            testimonialSelect.innerHTML += `<option value="${game.name}">${game.name}</option>`;
        });
    }
}

function initGameForm() {
    const form = document.getElementById('gameForm');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        await saveGame();
    });
}

async function saveGame() {
    try {
        const res = await fetch(`${API_BASE}/games`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: document.getElementById('gameName').value,
                code: document.getElementById('gameCode').value,
                icon: document.getElementById('gameIcon').value
            })
        });

        if (!res.ok) throw new Error('Failed to save game');

        alert('Game berhasil ditambahkan!');
        document.getElementById('gameForm').reset();
        document.getElementById('gameIcon').value = 'fas fa-gamepad';
        loadGames();
    } catch (err) {
        alert('Gagal menambah game: ' + err.message);
    }
}

function confirmDeleteGame(id) {
    deletingGameId = id;
    document.getElementById('deleteGameModal').classList.add('active');
}

function initDragDrop() {
    const uploadArea = document.getElementById('uploadArea');
    const photoInput = document.getElementById('photoInput');
    const photoPreview = document.getElementById('photoPreview');

    uploadArea.addEventListener('click', () => photoInput.click());

    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = 'var(--primary)';
        uploadArea.style.background = 'rgba(124, 58, 237, 0.1)';
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.style.borderColor = 'rgba(124, 58, 237, 0.3)';
        uploadArea.style.background = 'transparent';
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = 'rgba(124, 58, 237, 0.3)';
        uploadArea.style.background = 'transparent';
        const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
        addFiles(files);
    });

    photoInput.addEventListener('change', () => {
        const files = Array.from(photoInput.files);
        addFiles(files);
    });

    function addFiles(files) {
        selectedFiles = [...selectedFiles, ...files];
        renderPreview();
    }

    function renderPreview() {
        photoPreview.innerHTML = '';
        selectedFiles.forEach((file, index) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const preview = document.createElement('div');
                preview.className = 'preview-item';
                preview.innerHTML = `
                    <img src="${e.target.result}" alt="Preview">
                    <button type="button" class="remove-btn" data-index="${index}">
                        <i class="fas fa-times"></i>
                    </button>
                `;
                photoPreview.appendChild(preview);
            };
            reader.readAsDataURL(file);
        });
    }

    photoPreview.addEventListener('click', (e) => {
        if (e.target.closest('.remove-btn')) {
            const index = parseInt(e.target.closest('.remove-btn').getAttribute('data-index'));
            selectedFiles.splice(index, 1);
            renderPreview();
        }
    });
}

function initTestimonialDragDrop() {
    const uploadArea = document.getElementById('testimonialUploadArea');
    const photoInput = document.getElementById('testimonialPhotoInput');
    const photoPreview = document.getElementById('testimonialPhotoPreview');

    uploadArea.addEventListener('click', () => photoInput.click());

    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = 'var(--primary)';
        uploadArea.style.background = 'rgba(124, 58, 237, 0.1)';
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.style.borderColor = 'rgba(124, 58, 237, 0.3)';
        uploadArea.style.background = 'transparent';
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = 'rgba(124, 58, 237, 0.3)';
        uploadArea.style.background = 'transparent';
        const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
        if (files.length > 0) {
            selectedTestimonialFile = files[0];
            renderTestimonialPreview();
        }
    });

    photoInput.addEventListener('change', () => {
        if (photoInput.files.length > 0) {
            selectedTestimonialFile = photoInput.files[0];
            renderTestimonialPreview();
        }
    });

    function renderTestimonialPreview() {
        photoPreview.innerHTML = '';
        if (selectedTestimonialFile) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const preview = document.createElement('div');
                preview.className = 'preview-item';
                preview.innerHTML = `
                    <img src="${e.target.result}" alt="Preview">
                    <button type="button" class="remove-btn">
                        <i class="fas fa-times"></i>
                    </button>
                `;
                photoPreview.appendChild(preview);
            };
            reader.readAsDataURL(selectedTestimonialFile);
        }
    }

    photoPreview.addEventListener('click', (e) => {
        if (e.target.closest('.remove-btn')) {
            selectedTestimonialFile = null;
            photoPreview.innerHTML = '';
            photoInput.value = '';
        }
    });
}

async function loadProducts() {
    try {
        const res = await fetch(`${API_BASE}/products`);
        products = await res.json();
        renderProducts();
    } catch (err) {
        console.error('Error loading products:', err);
        products = [];
        renderProducts();
    }
}

async function loadTestimonials() {
    try {
        const res = await fetch(`${API_BASE}/testimonials`);
        testimonials = await res.json();
        renderTestimonials();
    } catch (err) {
        console.error('Error loading testimonials:', err);
        testimonials = [];
        renderTestimonials();
    }
}

function renderProducts() {
    const container = document.getElementById('productsList');
    container.innerHTML = '';

    if (products.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-box-open"></i><p>Belum ada produk</p></div>';
        return;
    }

    products.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card-admin';
        card.innerHTML = `
            <img src="${product.photos[0] || 'https://via.placeholder.com/150'}" alt="${product.title}">
            <div class="product-info">
                <h3>${product.title}</h3>
                <span class="game-badge">${product.game}</span>
                <p class="price">${product.price}</p>
            </div>
            <div class="product-actions">
                <button class="btn-icon btn-edit" onclick="editProduct('${product._id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-icon btn-delete" onclick="confirmDeleteProduct('${product._id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        container.appendChild(card);
    });
}

function renderTestimonials() {
    const container = document.getElementById('testimonialsList');
    container.innerHTML = '';

    if (testimonials.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-star"></i><p>Belum ada testimonial</p></div>';
        return;
    }

    testimonials.forEach(testimonial => {
        const card = document.createElement('div');
        card.className = 'testimonial-card-admin';
        card.innerHTML = `
            ${testimonial.photo ? `<img src="${testimonial.photo}" class="testimonial-admin-photo" alt="Testimonial">` : ''}
            <div class="testimonial-info">
                <div class="stars">
                    ${Array(testimonial.rating).fill('<i class="fas fa-star"></i>').join('')}
                </div>
                <h4>${testimonial.name}</h4>
                <p class="game">${testimonial.game}</p>
                <p class="text">${testimonial.text}</p>
                <span class="admin-badge">${testimonial.isAdmin ? 'Admin' : 'User'}</span>
            </div>
            <button class="btn-icon btn-delete" onclick="confirmDeleteTestimonial('${testimonial._id}')">
                <i class="fas fa-trash"></i>
            </button>
        `;
        container.appendChild(card);
    });
}

function initForm() {
    const form = document.getElementById('productForm');
    const cancelBtn = document.getElementById('cancelBtn');

    cancelBtn.addEventListener('click', () => {
        resetForm();
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        await saveProduct();
    });
}

function initTestimonialForm() {
    const form = document.getElementById('testimonialForm');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        await saveTestimonial();
    });
}

async function saveProduct() {
    const formData = new FormData();
    selectedFiles.forEach(file => formData.append('productPhotos', file));

    const data = {
        title: document.getElementById('title').value,
        game: document.getElementById('game').value,
        badge: document.getElementById('badge').value,
        icon: document.getElementById('icon').value,
        price: document.getElementById('price').value,
        priceNum: document.getElementById('priceNum').value,
        features: document.getElementById('features').value,
        spec: document.getElementById('spec').value,
        minus: document.getElementById('minus').value,
        photosText: document.getElementById('photos').value,
        email: document.getElementById('email').value,
        passwordEmail: document.getElementById('passwordEmail').value,
        passwordAccount: document.getElementById('passwordAccount').value,
        server: document.getElementById('server').value,
        securityQuestion: document.getElementById('securityQuestion').value,
        securityAnswer: document.getElementById('securityAnswer').value
    };

    for (const key in data) {
        formData.append(key, data[key]);
    }

    console.log('Saving product to:', API_BASE);
    console.log('Form data:', data);

    try {
        const url = editingProductId
            ? `${API_BASE}/products/${editingProductId}`
            : `${API_BASE}/products`;
        const method = editingProductId ? 'PUT' : 'POST';

        const res = await fetch(url, {
            method,
            body: formData
        });

        console.log('Response status:', res.status);
        if (!res.ok) {
            const errorData = await res.json().catch(() => ({ error: 'Unknown error' }));
            console.error('Error response:', errorData);
            throw new Error(errorData.error || 'Failed to save product');
        }

        alert(editingProductId ? 'Produk berhasil diupdate!' : 'Produk berhasil ditambahkan!');
        resetForm();
        loadProducts();
        switchTab('products');
    } catch (err) {
        console.error('Save error:', err);
        alert('Gagal menyimpan produk: ' + err.message);
    }
}

async function saveTestimonial() {
    const formData = new FormData();
    if (selectedTestimonialFile) {
        formData.append('testimonialPhoto', selectedTestimonialFile);
    }

    formData.append('name', document.getElementById('testimonialName').value);
    formData.append('game', document.getElementById('testimonialGame').value);
    formData.append('rating', document.getElementById('testimonialRating').value);
    formData.append('text', document.getElementById('testimonialText').value);

    console.log('Saving testimonial to:', API_BASE);

    try {
        const res = await fetch(`${API_BASE}/admin/testimonials`, {
            method: 'POST',
            body: formData
        });

        console.log('Response status:', res.status);
        if (!res.ok) {
            const errorData = await res.json().catch(() => ({ error: 'Unknown error' }));
            console.error('Error response:', errorData);
            throw new Error(errorData.error || 'Failed to save testimonial');
        }

        alert('Testimonial berhasil ditambahkan!');
        resetTestimonialForm();
        loadTestimonials();
    } catch (err) {
        console.error('Save error:', err);
        alert('Gagal menyimpan testimonial: ' + err.message);
    }
}

function resetForm() {
    document.getElementById('productForm').reset();
    selectedFiles = [];
    document.getElementById('photoPreview').innerHTML = '';
    editingProductId = null;
}

function resetTestimonialForm() {
    document.getElementById('testimonialForm').reset();
    selectedTestimonialFile = null;
    document.getElementById('testimonialPhotoPreview').innerHTML = '';
}

function editProduct(id) {
    const product = products.find(p => p._id === id);
    if (!product) return;

    editingProductId = id;
    document.getElementById('title').value = product.title;
    document.getElementById('game').value = product.game;
    document.getElementById('badge').value = product.badge || '';
    document.getElementById('icon').value = product.icon || '';
    document.getElementById('price').value = product.price;
    document.getElementById('priceNum').value = product.priceNum;
    document.getElementById('features').value = product.features.join('\n');
    document.getElementById('spec').value = product.spec.join('\n');
    document.getElementById('minus').value = product.minus.join('\n');
    document.getElementById('photos').value = product.photos.join('\n');
    document.getElementById('email').value = product.accountData?.email || '';
    document.getElementById('passwordEmail').value = product.accountData?.passwordEmail || '';
    document.getElementById('passwordAccount').value = product.accountData?.passwordAccount || '';
    document.getElementById('server').value = product.accountData?.server || '';
    document.getElementById('securityQuestion').value = product.accountData?.securityQuestion || '';
    document.getElementById('securityAnswer').value = product.accountData?.securityAnswer || '';

    selectedFiles = [];
    document.getElementById('photoPreview').innerHTML = '';

    switchTab('add');
}

function confirmDeleteProduct(id) {
    deletingProductId = id;
    document.getElementById('deleteModal').classList.add('active');
}

function confirmDeleteTestimonial(id) {
    deletingTestimonialId = id;
    document.getElementById('deleteTestimonialModal').classList.add('active');
}

function initModals() {
    // Delete Product Modal
    document.getElementById('closeDeleteModal').addEventListener('click', () => {
        document.getElementById('deleteModal').classList.remove('active');
    });

    document.getElementById('cancelDelete').addEventListener('click', () => {
        document.getElementById('deleteModal').classList.remove('active');
    });

    document.getElementById('confirmDelete').addEventListener('click', async () => {
        if (deletingProductId) {
            try {
                console.log('Deleting product:', deletingProductId);
                const res = await fetch(`${API_BASE}/products/${deletingProductId}`, { method: 'DELETE' });
                if (!res.ok) throw new Error('Failed to delete product');
                alert('Produk berhasil dihapus!');
                loadProducts();
            } catch (err) {
                console.error('Delete error:', err);
                alert('Gagal menghapus produk: ' + err.message);
            }
        }
        document.getElementById('deleteModal').classList.remove('active');
    });

    // Delete Testimonial Modal
    document.getElementById('closeDeleteTestimonialModal').addEventListener('click', () => {
        document.getElementById('deleteTestimonialModal').classList.remove('active');
    });

    document.getElementById('cancelDeleteTestimonial').addEventListener('click', () => {
        document.getElementById('deleteTestimonialModal').classList.remove('active');
    });

    document.getElementById('confirmDeleteTestimonial').addEventListener('click', async () => {
        if (deletingTestimonialId) {
            try {
                console.log('Deleting testimonial:', deletingTestimonialId);
                const res = await fetch(`${API_BASE}/admin/testimonials/${deletingTestimonialId}`, { method: 'DELETE' });
                if (!res.ok) throw new Error('Failed to delete testimonial');
                alert('Testimonial berhasil dihapus!');
                loadTestimonials();
            } catch (err) {
                console.error('Delete error:', err);
                alert('Gagal menghapus testimonial: ' + err.message);
            }
        }
        document.getElementById('deleteTestimonialModal').classList.remove('active');
    });

    // Delete Game Modal
    document.getElementById('closeDeleteGameModal').addEventListener('click', () => {
        document.getElementById('deleteGameModal').classList.remove('active');
    });

    document.getElementById('cancelDeleteGame').addEventListener('click', () => {
        document.getElementById('deleteGameModal').classList.remove('active');
    });

    document.getElementById('confirmDeleteGame').addEventListener('click', async () => {
        if (deletingGameId) {
            try {
                await fetch(`${API_BASE}/games/${deletingGameId}`, { method: 'DELETE' });
                alert('Game berhasil dihapus! Semua produk terkait juga dihapus.');
                loadGames();
                loadProducts();
            } catch (err) {
                alert('Gagal menghapus game');
            }
        }
        document.getElementById('deleteGameModal').classList.remove('active');
    });

    // Edit Modal (if needed)
    document.getElementById('closeEditModal').addEventListener('click', () => {
        document.getElementById('editModal').classList.remove('active');
    });

    // Close modals on overlay click
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            e.target.closest('.modal').classList.remove('active');
        });
    });
}

function switchTab(tab) {
    const navBtns = document.querySelectorAll('.nav-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    const pageTitle = document.getElementById('page-title');

    navBtns.forEach(b => b.classList.remove('active'));
    document.querySelector(`[data-tab="${tab}"]`).classList.add('active');

    tabContents.forEach(content => content.style.display = 'none');
    document.getElementById(`${tab}-tab`).style.display = 'block';

    if (tab === 'products') pageTitle.textContent = 'Manajemen Produk';
    else if (tab === 'add') pageTitle.textContent = 'Tambah Produk';
    else if (tab === 'games') pageTitle.textContent = 'Manajemen Game';
    else if (tab === 'testimonials') pageTitle.textContent = 'Testimonial';
}

function initRefreshBtn() {
    document.getElementById('refreshBtn').addEventListener('click', () => {
        const activeTab = document.querySelector('.nav-btn.active').getAttribute('data-tab');
        if (activeTab === 'products') loadProducts();
        else if (activeTab === 'games') loadGames();
        else if (activeTab === 'testimonials') loadTestimonials();
    });
}
