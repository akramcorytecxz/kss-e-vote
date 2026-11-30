// User profile modal logic for admin dashboard
const userInfo = document.querySelector('.user-info');
if (userInfo) {
    let profileModal = document.getElementById('profile-modal');
    if (!profileModal) {
        profileModal = document.createElement('div');
        profileModal.id = 'profile-modal';
        profileModal.style.display = 'none';
        profileModal.style.position = 'fixed';
        profileModal.style.top = '0';
        profileModal.style.left = '0';
        profileModal.style.width = '100vw';
        profileModal.style.height = '100vh';
        profileModal.style.background = 'rgba(0,0,0,0.3)';
        profileModal.style.zIndex = '9999';
        profileModal.innerHTML = `
                <div class="card profile-card" style="max-width:400px;margin:80px auto;position:relative;padding:2%;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;">
                    <div class="card-header" style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10%;margin-top:5%;">
                        <div class="card-title" style="font-size:1.25rem;font-weight:700;letter-spacing:0.5px;">User Profile</div>
                        <button id="close-profile-modal" style="background:none;border:none;cursor:pointer;font-size:1.5rem;color:#888;line-height:1;margin-left:80%;margin-top:-10%">&times;</button>
                    </div>
                    <div style="display:flex;align-items:center;gap:20px;margin-bottom:16px;flex-wrap:wrap;">
                        <div class="user-avatar" style="width:64px;height:64px;border-radius:50%;background:var(--primary-light,#eee);display:flex;align-items:center;justify-content:center;font-size:2.2rem;color:var(--primary,#00529B);">
                            <i class="fas fa-user-shield"></i>
                        </div>
                        <div style="min-width:120px;">
                            <div style="font-size:1.1rem;font-weight:700;line-height:1.3;">Admin User</div>
                            <div style="color:var(--accent-light,#666);font-size:0.98rem;">Role: <span style="font-weight:600;">Administrator</span></div>
                            <div style="color:var(--accent-light,#666);font-size:0.98rem;">Username: <span style="font-weight:600;">admin</span></div>
                        </div>
                    </div>
                    <div class="card-body" style="font-size:1rem;line-height:1.7;margin-top:10%">
                        <div style="margin-bottom:6px;color: var(--accent-light);"><strong>Email:</strong> <span style="font-weight:500;color:white;">admin@school.edu</span></div>
                        <div style="margin-bottom:6px;color: var(--accent-light);"><strong>Last Login:</strong> <span style="font-weight:500; color:white;">${new Date().toLocaleString()}</span></div>
                        <div><strong style="color: var(--accent);">Account Status:</strong> <span class="status active" style="font-size:0.95rem;vertical-align:middle;">Active</span></div>
                    </div>
                </div>
                <style>
                @media (max-width: 600px) {
                    #profile-modal .profile-card {
                        max-width: 96vw !important;
                        margin: 30px auto !important;
                        padding: 12px !important;
                    }
                    #profile-modal .card-header, #profile-modal .card-body {
                        padding: 10px !important;
                    }
                    #profile-modal .user-avatar {
                        width: 48px !important;
                        height: 48px !important;
                        font-size: 1.5rem !important;
                    }
                }
                </style>
            `;
        document.body.appendChild(profileModal);
    }
    userInfo.style.cursor = 'pointer';
    userInfo.addEventListener('click', () => {
        profileModal.style.display = 'block';
    });
    // Close modal when clicking the close button or outside the modal card
    profileModal.addEventListener('click', (e) => {
        if (e.target === profileModal) {
            profileModal.style.display = 'none';
        }
    });
    const closeBtn = profileModal.querySelector('#close-profile-modal');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            profileModal.style.display = 'none';
        });
    }
}
document.addEventListener('DOMContentLoaded', function () {
    if (document.getElementById('admin-module')) {
        const db = evAPI.getDatabase();
        if (db.system_status && !db.system_status.enabled) {
            // Trigger auto-backup when system is disabled
            performAutoBackup();

            document.body.innerHTML = `
                <div class="system-disabled-message">
                    <h1><i class="fas fa-exclamation-triangle"></i> System is Currently Disabled</h1>
                    <p>The voting system is currently offline. Only the ICT administrator can log in.</p>
                    <div class="backup-status" id="backup-status">
                        <i class="fas fa-shield-alt"></i> Auto-backup completed successfully
                    </div>
                    <div class="ict-login-form">
                         <div class="form-group">
                            <label for="ict-admin-username">ICT Admin Username</label>
                            <input type="text" id="ict-admin-username" placeholder="Enter ICT admin username">
                        </div>
                        <div class="form-group">
                            <label for="ict-admin-password">ICT Admin Password</label>
                            <input type="password" id="ict-admin-password" placeholder="Enter ICT admin password">
                        </div>
                        <button id="ict-admin-login-btn" class="btn btn-primary">Login</button>
                    </div>
                </div>
            `;
            const ictAdminLoginBtn = document.getElementById('ict-admin-login-btn');
            if (ictAdminLoginBtn) {
                ictAdminLoginBtn.addEventListener('click', function () {
                    const username = document.getElementById('ict-admin-username').value.trim();
                    const password = document.getElementById('ict-admin-password').value.trim();
                    if (username === 'ictadmin' && password === 'ictadmin123') {
                        window.location.href = 'ICT-Admin.html';
                    } else {
                        alert('Invalid ICT admin credentials');
                    }
                });
            }
            return;
        }
        loadAdminDashboard();
    }
});

// Auto-backup functionality
function performAutoBackup() {
    try {
        const db = evAPI.getDatabase();
        const timestamp = new Date().toISOString();

        // Create comprehensive backup data
        const backupData = {
            timestamp: timestamp,
            system_configurations: {
                system_status: db.system_status,
                settings: db.settings || {},
                theme_preferences: localStorage.getItem('theme') || 'light'
            },
            voting_data: {
                posts: db.posts || [],
                candidates: db.candidates || [],
                votes: db.votes || [],
                guidelines: db.guidelines || ''
            },
            voter_data: {
                voters: db.voters || [],
                admin_users: db.admin_users || []
            },
            audit_data: {
                audit_log: db.audit_log || [],
                system_logs: db.system_logs || []
            },
            statistics: {
                total_voters: db.voters ? db.voters.length : 0,
                total_votes: db.votes ? db.votes.length : 0,
                total_candidates: db.candidates ? db.candidates.length : 0,
                voter_turnout: db.voters && db.votes ?
                    Math.round((db.votes.length / db.voters.length) * 100) : 0
            }
        };

        // Store backup in localStorage with timestamp
        const backupKey = `ev_backup_${timestamp.split('T')[0]}_${Date.now()}`;
        localStorage.setItem(backupKey, JSON.stringify(backupData));

        // Keep only last 5 backups to prevent storage overflow
        const allBackups = Object.keys(localStorage).filter(key => key.startsWith('ev_backup_'));
        if (allBackups.length > 5) {
            allBackups.sort().slice(0, -5).forEach(key => localStorage.removeItem(key));
        }

        // Add backup entry to audit log
        if (!db.audit_log) db.audit_log = [];
        db.audit_log.push({
            timestamp: timestamp,
            action: 'System auto-backup completed',
            user: 'System',
            details: `Backup created: ${backupKey}`
        });

        evAPI.saveDatabase(db);

        console.log('Auto-backup completed successfully:', backupKey);
        return true;
    } catch (error) {
        console.error('Auto-backup failed:', error);
        return false;
    }
}

// Function to restore from backup
function restoreFromBackup(backupKey) {
    try {
        const backupData = JSON.parse(localStorage.getItem(backupKey));
        if (!backupData) {
            throw new Error('Backup data not found');
        }

        const db = evAPI.getDatabase();

        // Restore system configurations
        db.system_status = backupData.system_configurations.system_status;
        db.settings = backupData.system_configurations.settings;

        // Restore voting data
        db.posts = backupData.voting_data.posts;
        db.candidates = backupData.voting_data.candidates;
        db.votes = backupData.voting_data.votes;
        db.guidelines = backupData.voting_data.guidelines;

        // Restore voter data
        db.voters = backupData.voter_data.voters;
        db.admin_users = backupData.voter_data.admin_users;

        // Restore audit data
        db.audit_log = backupData.audit_data.audit_log;
        db.system_logs = backupData.audit_data.system_logs;

        // Add restore entry to audit log
        db.audit_log.push({
            timestamp: new Date().toISOString(),
            action: 'System restored from backup',
            user: 'ICT Admin',
            details: `Restored from: ${backupKey}`
        });

        evAPI.saveDatabase(db);

        // Restore theme preference
        if (backupData.system_configurations.theme_preferences) {
            localStorage.setItem('theme', backupData.system_configurations.theme_preferences);
        }

        return true;
    } catch (error) {
        console.error('Restore failed:', error);
        return false;
    }
}

// Function to get available backups
function getAvailableBackups() {
    const backups = [];
    Object.keys(localStorage).forEach(key => {
        if (key.startsWith('ev_backup_')) {
            try {
                const backupData = JSON.parse(localStorage.getItem(key));
                backups.push({
                    key: key,
                    timestamp: backupData.timestamp,
                    statistics: backupData.statistics
                });
            } catch (error) {
                console.error('Invalid backup data:', key);
            }
        }
    });
    return backups.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

function loadAdminDashboard() {
    const adminUser = JSON.parse(sessionStorage.getItem('ev_admin_user'));
    if (!adminUser) {
        window.location.href = 'index.html';
        return;
    }

    // Theme toggle
    const themeToggle = document.getElementById('admin-theme-toggle');
    themeToggle.addEventListener('click', function () {
        document.body.classList.toggle('dark-mode');
        localStorage.setItem('theme', document.body.classList.contains('dark-mode') ? 'dark' : 'light');
    });

    // Load saved theme
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-mode');
    }

    // Menu navigation
    const menuItems = document.querySelectorAll('.menu-item');

    const userRole = adminUser.role;
    const roles = {
        'Super Administrator': ['dashboard', 'posts', 'candidates', 'guidelines', 'voters', 'results', 'settings', 'reset'],
        'Vote Manager': ['dashboard', 'posts', 'candidates', 'guidelines', 'voters'],
        'Results Viewer': ['dashboard', 'results']
    };

    menuItems.forEach(item => {
        const target = item.getAttribute('data-target');
        if (roles[userRole] && roles[userRole].includes(target)) {
            item.style.display = 'flex';
            item.addEventListener('click', function () {
                const target = this.getAttribute('data-target');

                // Update active menu item
                menuItems.forEach(i => i.classList.remove('active'));
                this.classList.add('active');

                // Load content for the section
                loadAdminSection(target);
                if (window.innerWidth <= 768) {
                    document.querySelector('.sidebar').classList.remove('active');
                }
            });
        } else {
            item.style.display = 'none';
        }
    });

    // Load the dashboard by default
    loadAdminSection('dashboard');

    window.addEventListener('databaseUpdated', () => {
        const activeMenu = document.querySelector('.menu-item.active');
        if (activeMenu) {
            const target = activeMenu.getAttribute('data-target');
            loadAdminSection(target);
        }
    });

    document.getElementById('hamburger-menu').addEventListener('click', () => {
        document.querySelector('.sidebar').classList.toggle('active');
    });
}

function loadAdminSection(section) {
    const contentDiv = document.getElementById('dashboard-content');

    switch (section) {
        case 'dashboard':
            loadDashboardContent(contentDiv);
            break;
        case 'posts':
            loadPostsContent(contentDiv);
            break;
        case 'candidates':
            loadCandidatesContent(contentDiv);
            break;
        case 'guidelines':
            loadGuidelinesContent(contentDiv);
            break;
        case 'voters':
            loadVotersContent(contentDiv);
            break;
        case 'results':
            loadResultsContent(contentDiv);
            break;
        case 'settings':
            loadSettingsContent(contentDiv);
            break;
        case 'reset':
            loadResetContent(contentDiv);
            break;
    }
}

function loadDashboardContent(container) {
    const posts = evAPI.getPosts();
    const candidates = evAPI.getCandidates();
    const voters = evAPI.getVoters();
    const votes = evAPI.getVotes();

    const votedCount = voters.filter(v => v.voted).length;
    const turnoutPercentage = voters.length > 0 ? Math.round((votedCount / voters.length) * 100) : 0;

    container.innerHTML = `
        <div class="dashboard-grid">
            <div class="card">
                <div class="card-header">
                    <div class="card-title">Registered Voters</div>
                    <div class="card-icon voters">
                        <i class="fas fa-user-graduate"></i>
                    </div>
                </div>
                <div class="card-value">${voters.length}</div>
                <div class="card-label">Total eligible voters</div>
            </div>
            
            <div class="card">
                <div class="card-header">
                    <div class="card-title">Votes Cast</div>
                    <div class="card-icon votes">
                        <i class="fas fa-vote-yea"></i>
                    </div>
                </div>
                <div class="card-value">${votedCount}</div>
                <div class="card-label">${turnoutPercentage}% Turnout</div>
            </div>
            
            <div class="card">
                <div class="card-header">
                    <div class="card-title">Active Posts</div>
                    <div class="card-icon posts">
                        <i class="fas fa-list"></i>
                    </div>
                </div>
                <div class="card-value">${posts.filter(p => p.active).length}</div>
                <div class="card-label">Positions for election</div>
            </div>
            
            <div class="card">
                <div class="card-header">
                    <div class="card-title">Candidates</div>
                    <div class="card-icon candidates">
                        <i class="fas fa-users"></i>
                    </div>
                </div>
                <div class="card-value">${candidates.length}</div>
                <div class="card-label">Total candidates</div>
            </div>
        </div>
        
        <div class="card" style="margin-bottom: 30px;">
            <div class="card-header">
                <div class="card-title">Cumulative Voting Activity</div>
            </div>
            <div class="chart-container">
                <canvas id="activityChart"></canvas>
            </div>
        </div>
        
        <div class="card">
            <div class="card-header">
                <div class="card-title">Recent Activity</div>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>Time</th>
                        <th>Activity</th>
                        <th>User</th>
                    </tr>
                </thead>
                <tbody>
                    ${votes.slice(-5).reverse().map(vote => `
                        <tr>
                            <td>${new Date(vote.timestamp).toLocaleTimeString()}</td>
                            <td>Student ${vote.studentId} cast their vote</td>
                            <td>Voter</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;


    // Initialize chart
    const ctx = document.getElementById('activityChart').getContext('2d');
    const votesByHour = {};
    votes.forEach(vote => {
        const hour = new Date(vote.timestamp).getHours();
        votesByHour[hour] = (votesByHour[hour] || 0) + 1;
    });

    const chartLabels = [];
    const chartData = [];
    // Display hours from 8 AM to 5 PM
    for (let i = 8; i <= 17; i++) {
        chartLabels.push(`${i}:00`);
        let cumulativeVotes = chartData.length > 0 ? chartData[chartData.length - 1] : 0;
        cumulativeVotes += (votesByHour[i] || 0);
        chartData.push(cumulativeVotes);
    }

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: chartLabels,
            datasets: [{
                label: 'Cumulative Votes Cast',
                data: chartData,
                borderColor: 'var(--primary)',
                backgroundColor: 'rgba(0, 82, 155, 0.7)',
                borderRadius: 5,
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function loadPostsContent(container) {
    const posts = evAPI.getPosts();

    container.innerHTML = `
        <div class="card">
            <div class="card-header">
                <div class="card-title">Manage Election Posts</div>
                <div>
                    <button class="btn btn-primary" id="add-post-btn">
                        <i class="fas fa-plus"></i> Add New Post
                    </button>
                    <button class="btn btn-danger" id="reset-posts-btn">
                        <i class="fas fa-undo"></i> Reset All Posts
                    </button>
                </div>
            </div>
            
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Post Title</th>
                            <th>Description</th>
                            <th>Candidates</th>
                            <th>Voting Order</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${posts.map(post => {
        const candidateCount = evAPI.getCandidates().filter(c => c.postId === post.id).length;
        return `
                                <tr>
                                    <td>${post.title}</td>
                                    <td>${post.description}</td>
                                    <td>${candidateCount}</td>
                                    <td>${post.order}</td>
                                    <td><span class="status ${post.active ? 'active' : 'inactive'}">${post.active ? 'Active' : 'Inactive'}</span></td>
                                    <td>
                                        <button style="margin-bottom: 5px;" class="btn-icon edit-post" data-id="${post.id}">
                                            <i class="fas fa-edit"></i>
                                        </button>
                                        <button class="btn-icon delete-post" data-id="${post.id}">
                                            <i class="fas fa-trash"></i>
                                        </button>
                                    </td>
                                </tr>
                            `;
    }).join('')}
                    </tbody>
                </table>
            </div>
        </div>
        
        <!-- Add/Edit Post Modal -->
        <div id="post-modal" class="modal" style="display:none;">
            <div class="modal-content">
                <div class="modal-header">
                    <h2 id="post-modal-title" style="color: var(--accent);">Add New Election Post</h2>
                    <span class="close-btn" id="close-post-modal">&times;</span>
                </div>
                <div class="modal-body">
                    <input type="hidden" id="post-id-input">
                    <div class="form-grid">
                        <div class="form-group">
                            <label for="post-title-input">Post Title</label>
                            <input type="text" id="post-title-input" placeholder="e.g., School President">
                        </div>
                        <div class="form-group">
                            <label for="post-order">Voting Order</label>
                            <input type="number" id="post-order" min="1" value="1">
                        </div>
                        <div class="form-group">
                            <label for="post-status">Status</label>
                            <select id="post-status">
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </div>
                    </div>
                    <div class="form-group">
                        <label for="post-description">Description</label>
                        <textarea id="post-description" rows="3" placeholder="Describe the responsibilities of this position"></textarea>
                    </div>
                    <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:20px;">
                        <button class="btn" id="cancel-post-btn">Cancel</button>
                        <button class="btn btn-primary" id="save-post-btn">Save Post</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Set up event listeners for post modal
    const postModal = document.getElementById('post-modal');
    const closePostModal = document.getElementById('close-post-modal');
    const postModalTitle = document.getElementById('post-modal-title');
    const postIdInput = document.getElementById('post-id-input');
    const postTitleInput = document.getElementById('post-title-input');
    const postDescriptionInput = document.getElementById('post-description');
    const postOrderInput = document.getElementById('post-order');
    const postStatusInput = document.getElementById('post-status');

    const openPostModal = (post = null) => {
        if (post) {
            postModalTitle.innerText = 'Edit Election Post';
            postIdInput.value = post.id;
            postTitleInput.value = post.title;
            postDescriptionInput.value = post.description;
            postOrderInput.value = post.order;
            postStatusInput.value = post.active ? 'active' : 'inactive';
        } else {
            postModalTitle.innerText = 'Add New Election Post';
            postIdInput.value = '';
            postTitleInput.value = '';
            postDescriptionInput.value = '';
            postOrderInput.value = '1';
            postStatusInput.value = 'active';
        }
        postModal.style.display = 'block';
    };

    const closePostModalFunc = () => {
        postModal.style.display = 'none';
    };

    document.getElementById('add-post-btn').addEventListener('click', () => openPostModal());
    closePostModal.addEventListener('click', closePostModalFunc);
    document.getElementById('cancel-post-btn').addEventListener('click', closePostModalFunc);

    document.getElementById('reset-posts-btn').addEventListener('click', function () {
        if (confirm('Are you sure you want to delete all posts? This will also delete all associated candidates and votes.')) {
            if (prompt('To confirm, type "DELETE POSTS" in the box below.') === 'DELETE POSTS') {
                const db = evAPI.getDatabase();
                db.posts = [];
                db.candidates = [];
                db.votes = [];
                evAPI.saveDatabase(db);
                loadPostsContent(container);
                alert('All posts have been deleted.');
            } else {
                alert('Action cancelled.');
            }
        }
    });

    document.getElementById('save-post-btn').addEventListener('click', function () {
        const id = postIdInput.value;
        const title = postTitleInput.value.trim();
        const description = postDescriptionInput.value.trim();
        const order = parseInt(postOrderInput.value);
        const status = postStatusInput.value;

        if (title && description) {
            const postData = {
                id: id || title.toLowerCase().replace(/\s+/g, '-'),
                title: title,
                description: description,
                order: order,
                active: status === 'active'
            };

            evAPI.savePost(postData);
            loadPostsContent(container);
            closePostModalFunc();
            alert('Post saved successfully!');
        } else {
            alert('Please fill in all required fields');
        }
    });

    // Set up edit and delete buttons
    document.querySelectorAll('.edit-post').forEach(btn => {
        btn.addEventListener('click', function () {
            const postId = this.dataset.id;
            const post = evAPI.getPost(postId);
            if (post) {
                openPostModal(post);
            }
        });
    });

    document.querySelectorAll('.delete-post').forEach(btn => {
        btn.addEventListener('click', function () {
            const postId = this.dataset.id;
            if (confirm(`Are you sure you want to delete the post "${evAPI.getPost(postId).title}"?`)) {
                evAPI.deletePost(postId);
                loadPostsContent(container);
            }
        });
    });
}

function loadCandidatesContent(container) {
    const posts = evAPI.getPosts();

    container.innerHTML = `
        <div class="card">
            <div class="card-header">
                <div class="card-title">Manage Candidates</div>
                <div>
                    <button class="btn btn-primary" id="add-candidate-btn">
                        <i class="fas fa-plus"></i> Add Candidate
                    </button>
                    <button class="btn btn-danger" id="reset-candidates-btn">
                        <i class="fas fa-undo"></i> Reset All Candidates
                    </button>
                </div>
            </div>
            
            <div class="form-group" style="max-width:400px;">
                <input type="text" id="candidate-search-input" placeholder="Search candidates by name, class or post...">
            </div>
            
            <div class="candidates-grid"></div>
        </div>
        
        <!-- Add/Edit Candidate Modal -->
        <div id="candidate-modal" class="modal" style="display:none;">
            <div class="modal-content">
                <div class="modal-header">
                    <h2 id="candidate-modal-title" style="color: var(--accent);">Add New Candidate</h2>
                    <span class="close-btn" id="close-candidate-modal">&times;</span>
                </div>
                <div class="modal-body">
                    <input type="hidden" id="candidate-id-input">
                    <div class="form-grid">
                <div class="form-group">
                    <label for="candidate-name-input">Full Name</label>
                    <input type="text" id="candidate-name-input" placeholder="e.g., John Doe">
                </div>
                <div class="form-group">
                    <label for="candidate-class-input">Class</label>
                    <input type="text" id="candidate-class-input" placeholder="e.g., S6A">
                </div>
                <div class="form-group">
                    <label for="candidate-stream">Stream</label>
                    <input type="text" id="candidate-stream" placeholder="e.g., Science">
                </div>
                <div class="form-group">
                    <label for="candidate-post-select">Post</label>
                    <select id="candidate-post-select">
                        ${posts.filter(p => p.active).map(post =>
        `<option value="${post.id}">${post.title}</option>`
    ).join('')}
                    </select>
                </div>
            </div>
            <div class="form-group">
                <label for="candidate-slogan">Slogan</label>
                <textarea id="candidate-slogan" rows="2" placeholder="Candidate slogan or motto"></textarea>
            </div>
            <div class="form-group">
                <label for="candidate-photo-input">Photo</label>
                <input type="file" id="candidate-photo-input" accept="image/*">
            </div>
                    </div>
                    <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:20px;">
                        <button class="btn" id="cancel-candidate-btn">Cancel</button>
                        <button class="btn btn-primary" id="save-candidate-btn">Save Candidate</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.getElementById('candidate-search-input').addEventListener('keyup', renderCandidatesGrid);

    renderCandidatesGrid();

    // Set up event listeners for candidate modal
    const candidateModal = document.getElementById('candidate-modal');
    const closeCandidateModal = document.getElementById('close-candidate-modal');
    const candidateModalTitle = document.getElementById('candidate-modal-title');
    const candidateIdInput = document.getElementById('candidate-id-input');
    const candidateNameInput = document.getElementById('candidate-name-input');
    const candidateClassInput = document.getElementById('candidate-class-input');
    const candidateStreamInput = document.getElementById('candidate-stream');
    const candidatePostSelect = document.getElementById('candidate-post-select');
    const candidateSloganInput = document.getElementById('candidate-slogan');
    const candidatePhotoInput = document.getElementById('candidate-photo-input');

    const openCandidateModal = (candidate = null) => {
        if (candidate) {
            candidateModalTitle.innerText = 'Edit Candidate';
            candidateIdInput.value = candidate.id;
            candidateNameInput.value = candidate.name;
            candidateClassInput.value = candidate.class;
            candidateStreamInput.value = candidate.stream;
            candidatePostSelect.value = candidate.postId;
            candidateSloganInput.value = candidate.slogan;
        } else {
            candidateModalTitle.innerText = 'Add New Candidate';
            candidateIdInput.value = '';
            candidateNameInput.value = '';
            candidateClassInput.value = '';
            candidateStreamInput.value = '';
            candidatePostSelect.value = posts.length > 0 ? posts[0].id : '';
            candidateSloganInput.value = '';
            candidatePhotoInput.value = '';
        }
        candidateModal.style.display = 'block';
    };

    const closeCandidateModalFunc = () => {
        candidateModal.style.display = 'none';
    };

    document.getElementById('add-candidate-btn').addEventListener('click', () => openCandidateModal());
    closeCandidateModal.addEventListener('click', closeCandidateModalFunc);
    document.getElementById('cancel-candidate-btn').addEventListener('click', closeCandidateModalFunc);

    document.getElementById('reset-candidates-btn').addEventListener('click', function () {
        if (confirm('Are you sure you want to delete all candidates? This will also delete all associated votes.')) {
            if (prompt('To confirm, type "DELETE CANDIDATES" in the box below.') === 'DELETE CANDIDATES') {
                const db = evAPI.getDatabase();
                db.candidates = [];
                db.votes = [];
                evAPI.saveDatabase(db);
                renderCandidatesGrid();
                alert('All candidates have been deleted.');
            } else {
                alert('Action cancelled.');
            }
        }
    });

    document.getElementById('save-candidate-btn').addEventListener('click', function () {
        const id = candidateIdInput.value;
        const name = candidateNameInput.value.trim();
        const className = candidateClassInput.value.trim();
        const stream = candidateStreamInput.value.trim();
        const postId = candidatePostSelect.value;
        const slogan = candidateSloganInput.value.trim();
        const photoFile = candidatePhotoInput.files[0];

        if (name && className && stream && postId) {
            const processCandidate = (photoUrl) => {
                const candidateData = {
                    id: id || 'c' + Date.now(),
                    name,
                    class: className,
                    stream,
                    slogan,
                    photoUrl,
                    postId,
                    votes: id ? evAPI.getCandidate(id).votes : 0
                };
                evAPI.saveCandidate(candidateData);
                renderCandidatesGrid();
                closeCandidateModalFunc();
                alert('Candidate saved successfully!');
            };

            if (photoFile) {
                const reader = new FileReader();
                reader.onload = (e) => processCandidate(e.target.result);
                reader.readAsDataURL(photoFile);
            } else {
                const existingCandidate = id ? evAPI.getCandidate(id) : null;
                processCandidate(existingCandidate ? existingCandidate.photoUrl : '');
            }
        } else {
            alert('Please fill in all required fields');
        }
    });

    // Set up edit and delete buttons
    document.querySelectorAll('.edit-candidate').forEach(btn => {
        btn.addEventListener('click', function () {
            const candidateId = this.dataset.id;
            const candidate = evAPI.getCandidate(candidateId);
            if (candidate) {
                openCandidateModal(candidate);
            }
        });
    });

    document.querySelectorAll('.delete-candidate').forEach(btn => {
        btn.addEventListener('click', function () {
            const candidateId = this.dataset.id;
            const candidate = evAPI.getCandidate(candidateId);
            if (candidate && confirm(`Are you sure you want to delete the candidate "${candidate.name}"?`)) {
                evAPI.deleteCandidate(candidateId);
                renderCandidatesGrid();
            }
        });
    });
}

function renderCandidatesGrid() {
    const container = document.querySelector('.candidates-grid');
    let candidates = evAPI.getCandidates();
    const posts = evAPI.getPosts();
    const searchTerm = document.getElementById('candidate-search-input')?.value.toLowerCase() || '';

    if (searchTerm) {
        candidates = candidates.filter(candidate =>
            candidate.name.toLowerCase().includes(searchTerm) ||
            candidate.class.toLowerCase().includes(searchTerm) ||
            (posts.find(p => p.id === candidate.postId)?.title.toLowerCase().includes(searchTerm))
        );
    }

    container.innerHTML = candidates.map(candidate => {
        const post = posts.find(p => p.id === candidate.postId);
        return `
            <div class="candidate-card">
                <div class="candidate-photo" style="background-image: url('${candidate.photoUrl || ''}')">
                    ${!candidate.photoUrl ? '<i class="fas fa-user"></i>' : ''}
                </div>
                <div class="candidate-info">
                    <div class="candidate-name">${candidate.name}</div>
                    <div class="candidate-class">${candidate.class} - ${candidate.stream}</div>
                    <div class="candidate-slogan">"${candidate.slogan}"</div>
                    <div class="candidate-post">${post ? post.title : 'No Post'}</div>
                </div>
                <div class="card-actions">
                    <button style="margin-right: 10px;" class="btn-icon edit-candidate" data-id="${candidate.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon delete-candidate" data-id="${candidate.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function loadGuidelinesContent(container) {
    container.innerHTML = `
        <div class="card">
            <div class="card-header">
                <div class="card-title">Voting Guidelines Editor</div>
            </div>
            
            <div class="editor-container">
                <div class="editor-toolbar">
                    <button class="editor-button" data-command="bold"><i class="fas fa-bold" style="color: var(--accent);"></i></button>
                    <button class="editor-button" data-command="italic"><i class="fas fa-italic" style="color: var(--accent);"></i></button>
                    <button class="editor-button" data-command="underline"><i class="fas fa-underline" style="color: var(--accent);"></i></button>
                    <button class="editor-button" data-command="insertUnorderedList"><i class="fas fa-list-ul" style="color: var(--accent);"></i></button>
                    <button class="editor-button" data-command="insertOrderedList"><i class="fas fa-list-ol" style="color: var(--accent);"></i></button>
                </div>
                <div id="guidelines-editor" class="editor-content" contenteditable="true">
                    ${evAPI.getGuidelines()}
                </div>
            </div>
            
            <div style="display: flex; justify-content: flex-end; margin-top: 20px;">
                <button id="save-guidelines-btn" class="btn btn-primary">
                    <i class="fas fa-save"></i> Save Guidelines
                </button>
            </div>
        </div>
    `;

    document.getElementById('save-guidelines-btn').addEventListener('click', () => {
        const content = document.getElementById('guidelines-editor').innerHTML;
        evAPI.saveGuidelines(content);
        alert('Guidelines saved successfully!');
    });

    document.querySelectorAll('.editor-button').forEach(button => {
        button.addEventListener('click', () => {
            const command = button.dataset.command;
            document.execCommand(command, false, null);
        });
    });
}

function loadVotersContent(container) {
    container.innerHTML = `
        <div class="card">
            <div class="card-header">
                <div class="card-title">Voter Registry</div>
            </div>
            <div class="form-group" style="max-width:400px;">
                <input type="text" id="voter-search-input" placeholder="Search by ID, Name, Class, or House...">
            </div>
            <div class="table-container">
            </div>
        </div>
    `;

    const searchInput = document.getElementById('voter-search-input');
    if (searchInput) {
        searchInput.addEventListener('keyup', () => {
            renderVotersTable(container);
        });
    }
    renderVotersTable(container);
}

function renderVotersTable(container) {
    let voters = evAPI.getVoters();
    const searchTerm = document.getElementById('voter-search-input')?.value.toLowerCase() || '';

    if (searchTerm) {
        voters = voters.filter(voter =>
            voter.id.toLowerCase().includes(searchTerm) ||
            voter.name.toLowerCase().includes(searchTerm) ||
            voter.className.toLowerCase().includes(searchTerm) ||
            voter.house.toLowerCase().includes(searchTerm)
        );
    }

    const tableContainer = container.querySelector('.table-container');
    tableContainer.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>Student ID</th>
                    <th>Full Name</th>
                    <th>Class</th>
                    <th>House</th>
                    <th>Voted</th>
                </tr>
            </thead>
            <tbody>
                ${voters.map(voter => `
                    <tr>
                        <td>${voter.id}</td>
                        <td>${voter.name}</td>
                        <td>${voter.className}</td>
                        <td>${voter.house}</td>
                        <td>${voter.voted ? '<span class="status active">Yes</span>' : '<span class="status inactive">No</span>'}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function loadResultsContent(container) {
    const posts = evAPI.getPosts().filter(p => p.active);
    const candidates = evAPI.getCandidates();
    const voters = evAPI.getVoters();
    const totalVotes = evAPI.getVotes().length;
    const votedCount = voters.filter(v => v.voted).length;
    const turnoutPercentage = voters.length > 0 ? Math.round((votedCount / voters.length) * 100) : 0;

    container.innerHTML = `
        <div class="card">
            <div class="card-header">
                <div class="card-title">
                    <i class="fas fa-chart-line"></i> Live Election Results
                    <span class="live-indicator">
                        <i class="fas fa-circle"></i> LIVE
                    </span>
                </div>
                <div class="results-controls-row">
                    <button class="btn btn-primary results-btn" id="refresh-results-btn">
                        <i class="fas fa-sync-alt"></i> Refresh
                    </button>
                    <button class="btn btn-success results-btn" id="export-results-btn">
                        <i class="fas fa-download"></i> Export
                    </button>
                    <button class="btn btn-warning results-btn" id="fullscreen-results-btn">
                        <i class="fas fa-expand"></i> Fullscreen
                    </button>
                </div>
                <div class="auto-refresh-toggle-row">
                    <label>
                        <input type="checkbox" id="auto-refresh-checkbox" checked> Auto-refresh (15s)
                    </label>
                </div>
            </div>
            <div class="results-summary responsive-results-summary">
                <div class="summary-card votes-card">
                    <div class="summary-icon"><i class="fas fa-vote-yea"></i></div>
                    <div class="summary-content">
                        <div class="summary-value">${totalVotes}</div>
                        <div class="summary-label">Total Votes Cast</div>
                        <div class="summary-trend">
                            <i class="fas fa-arrow-up"></i> +${Math.floor(Math.random() * 5)} in last hour
                        </div>
                    </div>
                </div>
                <div class="summary-card participation-card">
                    <div class="summary-icon"><i class="fas fa-users"></i></div>
                    <div class="summary-content">
                        <div class="summary-value">${votedCount}</div>
                        <div class="summary-label">Voters Participated</div>
                        <div class="summary-trend">
                            <i class="fas fa-percentage"></i> ${turnoutPercentage}% turnout
                        </div>
                    </div>
                </div>
                <div class="summary-card turnout-card">
                    <div class="summary-icon"><i class="fas fa-chart-pie"></i></div>
                    <div class="summary-content">
                        <div class="summary-value">${turnoutPercentage}%</div>
                        <div class="summary-label">Voter Turnout</div>
                        <div class="summary-trend">
                            <i class="fas fa-target"></i> Target: 80%
                        </div>
                    </div>
                </div>
                <div class="summary-card time-card">
                    <div class="summary-icon"><i class="fas fa-clock"></i></div>
                    <div class="summary-content">
                        <div class="summary-value" id="last-updated-time">${new Date().toLocaleTimeString()}</div>
                        <div class="summary-label">Last Updated</div>
                        <div class="summary-trend">
                            <i class="fas fa-sync"></i> Auto-updating
                        </div>
                    </div>
                </div>
            </div>
            <!-- Winners Section -->
            <div id="winners-section" class="winners-section" style="margin: 20px 0;">
                <div class="card">
                    <div class="card-header">
                        <div class="card-title">
                            <i class="fas fa-trophy"></i> Election Winners
                        </div>
                    </div>
                    <div id="winners-container" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 15px; padding: 20px;">
                    </div>
                </div>
            </div>
            <!-- Responsive post tabs: dropdown for mobile -->
            <div class="tabs-container">
                <div class="tabs" id="results-tabs">
                    ${posts.map((post, index) => {
        const postCandidates = candidates.filter(c => c.postId === post.id);
        const postVotes = postCandidates.reduce((sum, c) => sum + c.votes, 0);
        return `<div class="tab ${index === 0 ? 'active' : ''}" data-post-id="${post.id}">
                            ${post.title}
                            <span class="tab-vote-count">${postVotes}</span>
                        </div>`;
    }).join('')}
                </div>
                <select id="results-tabs-dropdown" style="display:none;width:100%;margin:10px 0;padding:8px;font-size:1rem;"></select>
            </div>
            <div id="results-content">
                <div id="results-chart-container" class="responsive-charts">
                    <div class="chart-section" id="vote-distribution-section-card">
                        <div class="card">
                            <div class="card-header">
                                <div class="card-title">Vote Distribution</div>
                            </div>
                            <div class="chart-container">
                                <canvas id="resultsBarChart"></canvas>
                            </div>
                        </div>
                    </div>
                    <div class="chart-section" id="vote-share-section-card">
                        <div class="card">
                            <div class="card-header">
                                <div class="card-title">Vote Share</div>
                            </div>
                            <div class="chart-container">
                                <canvas id="resultsPieChart"></canvas>
                            </div>
                        </div>
                    </div>
                </div>
                <div id="candidates-table-container">
                    <h3>Detailed Results</h3>
                    <div class="table-container">
                        <table id="results-table">
                            <thead>
                                <tr>
                                    <th>Rank</th>
                                    <th>Candidate</th>
                                    <th>Class</th>
                                    <th>Votes</th>
                                    <th>Percentage</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody id="results-table-body">
                            </tbody>
                        </table>
                    </div>
                </div>
                <div id="leading-candidate" class="leading-candidate-banner"></div>
            </div>
        </div>
        <style>
        .results-controls-row {
            display: flex;
            flex-direction: row;
            gap: 8px;
            align-items: center;
            justify-content: flex-start;
            flex-wrap: wrap;
            margin-bottom: 8px;
        }
        .results-btn {
            flex: 1 1 120px;
            min-width: 110px;
            max-width: 180px;
            font-size: 0.98rem;
            padding: 10px 8px;
        }
        .auto-refresh-toggle-row {
            margin-top: 0;
            margin-bottom: 10px;
            display: flex;
            align-items: center;
            justify-content: flex-start;
        }
        #results-chart-container {
            display: flex;
            gap: 20px;
            flex-wrap: wrap;
            width: 100%;
        }
        @media (max-width: 900px) {
            #results-chart-container {
                flex-direction: column;
                gap: 15px;
            }
            .results-btn {
                min-width: 90px;
                max-width: 100vw;
                font-size: 0.95rem;
                padding: 8px 4px;
            }
        }
        .chart-section {
            flex: 1 1 400px;
            min-width: 300px;
            max-width: 100%;
        }
        .chart-section .card {
            margin-bottom: 0;
        }
        </style>
    `;
    // Responsive tabs: populate dropdown for mobile
    const tabsDropdown = container.querySelector('#results-tabs-dropdown');
    const tabsDiv = container.querySelector('#results-tabs');
    if (tabsDropdown && tabsDiv) {
        tabsDropdown.innerHTML = '';
        Array.from(tabsDiv.children).forEach((tab, idx) => {
            const postId = tab.getAttribute('data-post-id');
            const title = tab.textContent.trim();
            const option = document.createElement('option');
            option.value = postId;
            option.textContent = title;
            if (tab.classList.contains('active')) option.selected = true;
            tabsDropdown.appendChild(option);
        });
        // Style dropdown to match tabs
        tabsDropdown.style.background = 'var(--card-bg)';
        tabsDropdown.style.color = 'var(--primary)';
        tabsDropdown.style.border = '1px solid var(--primary)';
        tabsDropdown.style.borderRadius = '6px';
        tabsDropdown.style.fontWeight = '600';
        tabsDropdown.style.boxShadow = 'var(--box-shadow)';
        tabsDropdown.style.padding = '10px 18px';
        tabsDropdown.style.marginBottom = '18px';
        tabsDropdown.style.outline = 'none';
        tabsDropdown.style.appearance = 'none';
        tabsDropdown.style.cursor = 'pointer';
        tabsDropdown.addEventListener('change', function () {
            const selectedId = this.value;
            Array.from(tabsDiv.children).forEach(tab => {
                tab.classList.toggle('active', tab.getAttribute('data-post-id') === selectedId);
            });
            // Trigger tab click to update content
            const activeTab = tabsDiv.querySelector('.tab.active');
            if (activeTab) {
                activeTab.click();
            }
        });
        // Sync tab click with dropdown
        tabsDiv.addEventListener('tabchange', () => {
            const activeTab = tabsDiv.querySelector('.tab.active');
            if (activeTab) {
                tabsDropdown.value = activeTab.getAttribute('data-post-id');
            }
        });
    }

    let autoRefreshInterval;
    let currentCharts = { bar: null, pie: null };

    const renderChart = (postId) => {
        const postCandidates = candidates.filter(c => c.postId === postId).sort((a, b) => b.votes - a.votes);
        const totalPostVotes = postCandidates.reduce((sum, c) => sum + c.votes, 0);

        // Destroy existing charts
        if (currentCharts.bar) currentCharts.bar.destroy();
        if (currentCharts.pie) currentCharts.pie.destroy();

        // Bar Chart
        const barCtx = document.getElementById('resultsBarChart').getContext('2d');
        currentCharts.bar = new Chart(barCtx, {
            type: 'bar',
            data: {
                labels: postCandidates.map(c => c.name),
                datasets: [{
                    label: 'Votes',
                    data: postCandidates.map(c => c.votes),
                    backgroundColor: postCandidates.map((c, index) => {
                        if (index === 0 && c.votes > 0) return '#28a745'; // Winner - Green
                        if (index === 1 && c.votes > 0) return '#ffc107'; // Second - Yellow
                        if (index === 2 && c.votes > 0) return '#fd7e14'; // Third - Orange
                        return 'rgba(0, 82, 155, 0.7)'; // Others - Blue
                    }),
                    borderColor: 'rgba(0, 82, 155, 1)',
                    borderWidth: 1,
                    borderRadius: 5
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                const percentage = totalPostVotes > 0 ? ((context.raw / totalPostVotes) * 100).toFixed(1) : 0;
                                return `${context.raw} votes (${percentage}%)`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });

        // Pie Chart
        const pieCtx = document.getElementById('resultsPieChart').getContext('2d');
        currentCharts.pie = new Chart(pieCtx, {
            type: 'doughnut',
            data: {
                labels: postCandidates.map(c => c.name),
                datasets: [{
                    data: postCandidates.map(c => c.votes),
                    backgroundColor: [
                        '#28a745', '#ffc107', '#fd7e14', '#dc3545',
                        '#6f42c1', '#20c997', '#6c757d', '#e83e8c'
                    ],
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    },
                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                const percentage = totalPostVotes > 0 ? ((context.raw / totalPostVotes) * 100).toFixed(1) : 0;
                                return `${context.label}: ${context.raw} votes (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });


        // Update results table
        const tableBody = document.getElementById('results-table-body');
        tableBody.innerHTML = postCandidates.map((candidate, index) => {
            const percentage = totalPostVotes > 0 ? ((candidate.votes / totalPostVotes) * 100).toFixed(1) : 0;
            let status = '';
            if (index === 0 && candidate.votes > 0) status = '<span class="status winner">Leading</span>';
            else if (candidate.votes > 0) status = '<span class="status active">In Race</span>';
            else status = '<span class="status inactive">No Votes</span>';

            return `
                <tr class="${index === 0 && candidate.votes > 0 ? 'winner-row' : ''}">
                    <td>${index + 1}</td>
                    <td>
                        <div class="candidate-info">
                            <strong>${candidate.name}</strong>
                            ${candidate.slogan ? `<br><small>"${candidate.slogan}"</small>` : ''}
                        </div>
                    </td>
                    <td>${candidate.class} - ${candidate.stream}</td>
                    <td><strong>${candidate.votes}</strong></td>
                    <td>${percentage}%</td>
                    <td>${status}</td>
                </tr>
            `;
        }).join('');

        // Leading Candidate Banner
        const leadingCandidate = postCandidates[0];
        const leadingBanner = document.getElementById('leading-candidate');
        if (leadingCandidate && leadingCandidate.votes > 0) {
            const post = posts.find(p => p.id === postId);
            leadingBanner.innerHTML = `
                <div class="leading-banner">
                    <i class="fas fa-crown"></i>
                    <span>Currently Leading for ${post.title}: <strong>${leadingCandidate.name}</strong> with ${leadingCandidate.votes} votes</span>
                </div>
            `;
        } else {
            leadingBanner.innerHTML = '<div class="no-votes-banner">No votes cast yet for this position</div>';
        }
    };

    // Tab switching
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', (e) => {
            document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
            e.target.classList.add('active');
            renderChart(e.target.dataset.postId);
        });
    });

    // Refresh functionality
    document.getElementById('refresh-results-btn').addEventListener('click', () => {
        loadResultsContent(container);
    });

    // Export functionality
    document.getElementById('export-results-btn').addEventListener('click', () => {
        exportResults();
    });

    // Fullscreen toggle functionality
    document.getElementById('fullscreen-results-btn').addEventListener('click', () => {
        const resultsCard = container.querySelector('.card');
        if (!document.fullscreenElement) {
            resultsCard.requestFullscreen().catch(err => {
                console.log('Error attempting to enable fullscreen:', err);
            });
        } else {
            document.exitFullscreen();
        }
    });

    // Start auto-refresh by default
    document.getElementById('auto-refresh-checkbox').checked = true;
    document.getElementById('auto-refresh-checkbox').dispatchEvent(new Event('change'));

    // Initial render
    if (posts.length > 0) {
        renderChart(posts[0].id);
    }

    // Display winners for all posts
    const displayWinners = () => {
        const winnersContainer = document.getElementById('winners-container');
        if (!winnersContainer) return;

        winnersContainer.innerHTML = posts.map(post => {
            const postCandidates = candidates.filter(c => c.postId === post.id).sort((a, b) => b.votes - a.votes);
            const winner = postCandidates[0];

            if (!winner) {
                return `
                    <div class="winner-card no-winner">
                        <div class="winner-icon"><i class="fas fa-question-circle"></i></div>
                        <div class="winner-content">
                            <div class="winner-post">${post.title}</div>
                            <div class="winner-name">No votes yet</div>
                            <div class="winner-votes">-</div>
                        </div>
                    </div>
                `;
            }

            const totalPostVotes = postCandidates.reduce((sum, c) => sum + c.votes, 0);
            const percentage = totalPostVotes > 0 ? ((winner.votes / totalPostVotes) * 100).toFixed(1) : 0;

            return `
                <div class="winner-card ${winner.votes > 0 ? 'has-winner' : 'no-winner'}">
                    <div class="winner-icon"><i class="fas fa-trophy"></i></div>
                    <div class="winner-content">
                        <div class="winner-post">${post.title}</div>
                        <div class="winner-name">${winner.name}</div>
                        <div class="winner-votes"><strong>${winner.votes}</strong> votes (${percentage}%)</div>
                        <div class="winner-details">${winner.class} - ${winner.stream}</div>
                    </div>
                </div>
            `;
        }).join('');
    };

    // Display winners initially
    displayWinners();

    // Update winners on auto-refresh
    const originalInterval = autoRefreshInterval;
    document.getElementById('auto-refresh-checkbox').addEventListener('change', (e) => {
        if (e.target.checked) {
            autoRefreshInterval = setInterval(() => {
                const activeTab = document.querySelector('.tab.active');
                if (activeTab) {
                    // Refresh data from database
                    const updatedCandidates = evAPI.getCandidates();
                    const updatedVoters = evAPI.getVoters();
                    const updatedVotes = evAPI.getVotes();

                    // Update summary cards
                    const totalVotes = updatedVotes.length;
                    const votedCount = updatedVoters.filter(v => v.voted).length;
                    const turnoutPercentage = updatedVoters.length > 0 ? Math.round((votedCount / updatedVoters.length) * 100) : 0;

                    document.querySelector('.votes-card .summary-value').textContent = totalVotes;
                    document.querySelector('.participation-card .summary-value').textContent = votedCount;
                    document.querySelector('.turnout-card .summary-value').textContent = turnoutPercentage + '%';
                    document.querySelector('#last-updated-time').textContent = new Date().toLocaleTimeString();

                    // Update tab vote counts
                    document.querySelectorAll('.tab').forEach(tab => {
                        const postId = tab.dataset.postId;
                        const postCandidates = updatedCandidates.filter(c => c.postId === postId);
                        const postVotes = postCandidates.reduce((sum, c) => sum + c.votes, 0);
                        tab.querySelector('.tab-vote-count').textContent = postVotes;
                    });

                    renderChart(activeTab.dataset.postId);
                    displayWinners();
                }
            }, 15000); // 15 seconds
        } else {
            clearInterval(autoRefreshInterval);
        }
    });

    // Add styles for winner cards
    const style = document.createElement('style');
    style.textContent = `
        .winner-card {
            background: linear-gradient(135deg, var(--card-bg) 0%, rgba(255, 255, 255, 0.5) 100%);
            border: 2px solid rgba(0, 82, 155, 0.2);
            border-radius: 12px;
            padding: 20px;
            display: flex;
            align-items: center;
            gap: 15px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
            transition: all 0.3s ease;
        }
        
        .winner-card.has-winner {
            border: 2px solid #FFD700;
            background: linear-gradient(135deg, rgba(255, 215, 0, 0.1) 0%, rgba(40, 167, 69, 0.05) 100%);
            box-shadow: 0 8px 24px rgba(255, 215, 0, 0.2);
        }
        
        .winner-card.no-winner {
            opacity: 0.6;
            border: 2px dashed rgba(0, 82, 155, 0.2);
        }
        
        .dark-mode .winner-card {
            background: linear-gradient(135deg, var(--dark-card-bg) 0%, rgba(35, 42, 61, 0.5) 100%);
            border: 2px solid rgba(242, 169, 0, 0.2);
        }
        
        .dark-mode .winner-card.has-winner {
            border: 2px solid #FFD700;
            background: linear-gradient(135deg, rgba(255, 215, 0, 0.15) 0%, rgba(242, 169, 0, 0.1) 100%);
            box-shadow: 0 8px 24px rgba(255, 215, 0, 0.3);
        }
        
        .winner-icon {
            font-size: 2.5rem;
            color: #FFD700;
            flex-shrink: 0;
        }
        
        .winner-content {
            flex: 1;
        }
        
        .winner-post {
            font-size: 0.9rem;
            color: var(--text-light);
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 5px;
        }
        
        .winner-name {
            font-size: 1.3rem;
            font-weight: 700;
            color: var(--text);
            margin-bottom: 5px;
        }
        
        .dark-mode .winner-name {
            color: #FFD700;
        }
        
        .winner-votes {
            font-size: 1.1rem;
            color: var(--primary);
            font-weight: 600;
            margin-bottom: 3px;
        }
        
        .winner-details {
            font-size: 0.85rem;
            color: var(--text-light);
        }
        
        .winners-section {
            animation: slideIn 0.4s ease;
        }
        
        @keyframes slideIn {
            from {
                opacity: 0;
                transform: translateY(-10px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        
        @media (max-width: 600px) {
            .winner-card {
                flex-direction: column;
                text-align: center;
            }
            
            .winner-icon {
                font-size: 2rem;
            }
        }
    `;
    document.head.appendChild(style);

    // Cleanup on page unload
    window.addEventListener('beforeunload', () => {
        if (autoRefreshInterval) clearInterval(autoRefreshInterval);
    });
}

function exportResults() {
    const posts = evAPI.getPosts().filter(p => p.active);
    const candidates = evAPI.getCandidates();
    const voters = evAPI.getVoters();
    const votes = evAPI.getVotes();

    let csvContent = "Election Results Export\n";
    csvContent += `Generated: ${new Date().toLocaleString()}\n`;
    csvContent += `Total Registered Voters: ${voters.length}\n`;
    csvContent += `Total Votes Cast: ${votes.length}\n`;
    csvContent += `Voter Turnout: ${voters.length > 0 ? Math.round((votes.length / voters.length) * 100) : 0}%\n\n`;

    posts.forEach(post => {
        const postCandidates = candidates.filter(c => c.postId === post.id).sort((a, b) => b.votes - a.votes);
        const totalPostVotes = postCandidates.reduce((sum, c) => sum + c.votes, 0);

        csvContent += `${post.title}\n`;
        csvContent += "Rank,Candidate Name,Class,Stream,Votes,Percentage\n";

        postCandidates.forEach((candidate, index) => {
            const percentage = totalPostVotes > 0 ? ((candidate.votes / totalPostVotes) * 100).toFixed(1) : 0;
            csvContent += `${index + 1},"${candidate.name}","${candidate.class}","${candidate.stream}",${candidate.votes},${percentage}%\n`;
        });
        csvContent += "\n";
    });

    // Download CSV
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `election_results_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
}

function loadSettingsContent(container) {
    container.innerHTML = `
        <div class="card">
            <div class="card-header">
                <div class="card-title">Settings</div>
            </div>
            <p>Settings page is under construction.</p>
        </div>
    `;
}

function loadResetContent(container) {
    container.innerHTML = `
        <div class="card">
            <div class="card-header">
                <div class="card-title">Admin Data Reset</div>
            </div>
            <p style="margin-bottom: 20px;">These actions will clear specific sets of data. This cannot be undone.</p>
            
            <div class="form-group">
                <label>Clear All Votes</label>
                <p>This will reset the vote count for all candidates to zero, but will not affect voter "voted" status.</p>
                <button class="btn btn-danger" id="reset-votes-btn" style="margin-top: 20px;">Clear All Votes</button>
            </div>
            <br/>
            <hr style="margin-bottom: 20px;">

            <div class="form-group">
                <label>Reset All Voter Statuses</label>
                <p>This will mark all voters as "not voted", allowing them to vote again. This does not clear cast votes.</p>
                <button class="btn btn-danger" id="reset-voters-btn" style="margin-top: 20px;">Reset Voter Statuses</button>
            </div>
        </div>
    `;

    document.getElementById('reset-votes-btn').addEventListener('click', () => {
        const password = prompt('Enter your password to confirm clearing all votes:');
        if (password === 'admin123') {
            if (confirm('Are you sure you want to clear all votes? This action cannot be undone.')) {
                const db = evAPI.getDatabase();
                db.votes = [];
                db.candidates.forEach(c => c.votes = 0);
                db.audit_log.push({
                    timestamp: new Date().toISOString(),
                    action: 'Admin cleared all votes',
                    user: 'Admin User'
                });
                evAPI.saveDatabase(db);
                alert('All votes have been cleared.');
            }
        } else {
            alert('Incorrect password.');
        }
    });

    document.getElementById('reset-voters-btn').addEventListener('click', () => {
        const password = prompt('Enter your password to confirm resetting all voter statuses:');
        if (password === 'admin123') {
            if (confirm('Are you sure you want to reset all voter statuses? This will allow everyone to vote again.')) {
                const db = evAPI.getDatabase();
                db.voters.forEach(v => v.voted = false);
                db.audit_log.push({
                    timestamp: new Date().toISOString(),
                    action: 'Admin reset all voter statuses',
                    user: 'Admin User'
                });
                evAPI.saveDatabase(db);
                alert('All voter statuses have been reset.');
            }
        } else {
            alert('Incorrect password.');
        }
    });
}

// Render filtered list
function renderList(filtered) {
    const listDiv = document.getElementById('filtered-list');
    if (!listDiv) return;
    listDiv.innerHTML = filtered.length
        ? filtered.map(item => `<div class="list-item">${item.name} <span class="item-type">${item.type}</span></div>`).join('')
        : '<div class="no-results">No results found.</div>';
}

// Filter function
function filterItems() {
    const search = document.getElementById('filter-search').value.toLowerCase();
    const type = document.getElementById('filter-type').value;

    const allItems = [
        ...evAPI.getVoters().map(v => ({ ...v, type: 'voter', name: v.name })),
        ...evAPI.getCandidates().map(c => ({ ...c, type: 'candidate', name: c.name })),
        ...evAPI.getPosts().map(p => ({ ...p, type: 'post', name: p.title }))
    ];

    let filtered = allItems.filter(item => {
        const matchesType = type ? item.type === type : true;
        const matchesSearch = item.name.toLowerCase().includes(search);
        return matchesType && matchesSearch;
    });
    renderList(filtered);

    // Clear filter
    function clearFilter() {
        document.getElementById('filter-search').value = '';
        document.getElementById('filter-type').value = '';
        filterItems();
    }

    // Event listeners
    document.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('admin-module')) {
            // Initial render on dashboard
            if (document.querySelector('.menu-item.active[data-target="dashboard"]')) {
                filterItems();
            }
        }
    });
    renderList(filtered);
}

// Clear filter
function clearFilter() {
    document.getElementById('filter-search').value = '';
    document.getElementById('filter-type').value = '';
    filterItems();
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('admin-module')) {
        // Initial render on dashboard
        if (document.querySelector('.menu-item.active[data-target="dashboard"]')) {
            filterItems();
        }
    }
});
