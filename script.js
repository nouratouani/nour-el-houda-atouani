document.addEventListener("DOMContentLoaded", () => {
    const grid = document.getElementById("articles-grid");
    const exploreBtn = document.getElementById("exploreBtn");
    const exploreMenu = document.getElementById("exploreMenu");
    const categoryLinks = document.querySelectorAll(".category-link");
    const themeBtn = document.getElementById("theme-toggle");

    const searchInput = document.getElementById("search-input");

searchInput.addEventListener("input", (e) => {
    const searchTerm = e.target.value.toLowerCase(); // On met tout en minuscule pour ne pas rater "Waves" vs "waves"
    filterArticles(searchTerm);
});

async function filterArticles(term) {
    const grid = document.getElementById("articles-grid");
    
    try {
        const response = await fetch('./data.json');
        const articles = await response.json();

        // On filtre par le titre
        const results = articles.filter(article => 
            article.title.toLowerCase().includes(term)
        );

        grid.innerHTML = ""; // On vide la grille

        if (results.length === 0) {
            // Message si rien n'est trouvé
            grid.innerHTML = `
                <div class="no-results">
                    <p>Aucun article ne correspond à votre recherche : "<strong>${term}</strong>"</p>
                </div>`;
            return;
        }

        // On affiche les résultats trouvés
        results.forEach(article => {
            const card = document.createElement("div");
            card.className = "article-card";
            card.innerHTML = `
                <div class="article-img"><img src="${article.image}"></div>
                <div class="article-info"><h3>${article.title}</h3></div>
            `;
            card.onclick = () => openModal(article);
            grid.appendChild(card);
        });

    } catch (error) {
        console.error("Erreur recherche:", error);
    }
}
    // --- FONCTION FETCH : RÉCUPÉRER LES ARTICLES ---
    async function loadArticles(categoryFilter = "all" , sortOrder = "newest") {
    const grid = document.getElementById("articles-grid");
    
    // Étape 1 : Vérifier si la grille existe
    if (!grid) {
        console.error("ERREUR : La div #articles-grid est introuvable !");
        return;
    }

    try {
        console.log("1. Tentative de fetch...");
        const response = await fetch('./data.json');
        
        if (!response.ok) throw new Error("Fichier data.json non trouvé");

        const articles = await response.json();
        console.log("2. Données reçues :", articles.length, "articles trouvés.");

        // Étape 2 : EFFACER LES SKELETONS
        grid.innerHTML = ""; 

        // Étape 3 : FILTRER
        let filtered = categoryFilter === "all" 
            ? articles 
            : articles.filter(art => art.category === categoryFilter);

        console.log("3. Articles après filtrage :", filtered.length);

        // --- AJOUT DU TRI ICI ---
        if (sortOrder === "alphabetical") {
            filtered.sort((a, b) => a.title.localeCompare(b.title));
        } else if (sortOrder === "reverse") {
            filtered.sort((a, b) => b.title.localeCompare(a.title));
        }
        // ------------------------

        // Étape 4 : CRÉER LES CARTES
        filtered.forEach((article) => {
            const card = document.createElement("div");
            card.className = "article-card"; 
            
            card.innerHTML = `
                <div class="article-img">
                    <img src="${article.image}" alt="${article.title}">
                </div>
                <div class="article-info">
                    <h3>${article.title}</h3>
                    <p>${article.description}</p>
                    <span class="category-tag">${article.category}</span>
                </div>
            `;
            card.onclick = () => openModal(article);
            grid.appendChild(card);
        });

        console.log("4. Affichage terminé !");
    
    }
    
    catch (error) {
        console.error("ERREUR FINALE :", error.message);
        // On laisse les skeletons si ça rate, ou on affiche l'erreur
        grid.innerHTML = `<p style="color:white">Erreur : ${error.message}</p>`;
    }
}

    // --- GESTION DU MENU EXPLORE ---
    if (exploreBtn) {
        exploreBtn.onclick = (e) => {
            e.stopPropagation();
            exploreMenu.classList.toggle("show");
        };
    }

    // --- GESTION DES CLICS CATÉGORIES (DOM EVENT) ---
    categoryLinks.forEach(link => {
        link.onclick = (e) => {
            const cat = link.getAttribute("data-category");
            exploreMenu.classList.remove("show");
            
            // Appel de la fonction de filtrage
            loadArticles(cat);

            // Scroll fluide
            document.getElementById("home").scrollIntoView({ behavior: "smooth" });
        };
    });

    // --- GESTION DARK MODE ---
    if (themeBtn) {
        themeBtn.onclick = () => {
            document.body.classList.toggle("mode-sombre");
            const isDark = document.body.classList.contains("mode-sombre");
            themeBtn.innerText = isDark ? "☀️" : "🌙";
        };
    }

    // --- FERMETURE MENU AU CLIC EXTÉRIEUR ---
    document.onclick = (e) => {
        if (exploreMenu && !exploreMenu.contains(e.target)) {
            exploreMenu.classList.remove("show");
        }
    };

    // Chargement initial
    loadArticles();
    // --- FONCTIONS DE LA MODALE (À METTRE TOUT EN BAS) ---

function openModal(article) {
    const modal = document.getElementById("article-modal");
    const modalBody = document.getElementById("modal-body");

    // On utilise article.content pour afficher le texte long
    modalBody.innerHTML = `
        <div class="modal-header">
            <img src="${article.image}" class="modal-img">
            <div class="modal-meta">
                <span class="category-tag">${article.category}</span>
            </div>
        </div>
        <div class="modal-text-content">
            <h2>${article.title}</h2>
            <div class="article-full-text">
                ${article.content}
            </div>
        </div>
    `;

    modal.style.display = "block";
    document.body.style.overflow = "hidden"; // Bloque le scroll de la page de fond
}

// Gestion de la fermeture
document.addEventListener("click", (e) => {
    const modal = document.getElementById("article-modal");
    // Si on clique sur le bouton X ou sur le fond noir
    if (e.target.classList.contains("close-modal") || e.target === modal) {
        modal.style.display = "none";
        document.body.style.overflow = "auto"; // Réactive le scroll
    }
});
const sortSelect = document.getElementById("sort-select");

sortSelect.addEventListener("change", () => {
    const selectedSort = sortSelect.value;
    // On relance le chargement. "all" garde la catégorie actuelle, 
    // et on passe le type de tri (alphabetical, reverse, etc.)
    loadArticles("all", selectedSort); 
});
});
// Fonction pour ouvrir la modale d'inscription
function openRegister() {
    const modal = document.getElementById('register-modal');
    if (modal) {
        modal.style.display = 'block';
        console.log("Modale inscription ouverte"); // Pour vérifier dans la console (F12)
    } else {
        console.error("Erreur : L'ID 'register-modal' n'existe pas dans le HTML");
    }
}

// Fonction pour ouvrir la modale mot de passe oublié
function openForgot() {
    const modal = document.getElementById('forgot-modal');
    if (modal) {
        modal.style.display = 'block';
    }
}

// Fonction universelle pour fermer
function closeSpecificModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}
// On récupère le formulaire
const registerForm = document.getElementById('register-form');

if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault(); // Empêche le rechargement de la page

        // 1. On récupère le nom pour personnaliser le message
        const name = registerForm.querySelector('input[type="text"]').value;

        // 2. On change le texte du bouton pour faire "pro"
        const btn = registerForm.querySelector('.auth-btn');
        btn.textContent = "Creating account...";
        btn.style.opacity = "0.7";

        // 3. On simule un petit temps d'attente (comme si on parlait à une base de données)
        setTimeout(() => {
            alert(`Welcome to the Waves, ${name}! Your account has been created.`);
            
            // 4. On ferme la modale
            closeSpecificModal('register-modal');
            
            // 5. On réinitialise le formulaire et le bouton
            registerForm.reset();
            btn.textContent = "Create Account";
            btn.style.opacity = "1";
        }, 1500);
    });
}
// --- GESTION DE LA CONNEXION ---
const loginForm = document.getElementById('login-form');

if (loginForm) {
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault(); // Empêche le rechargement

        // Récupération des valeurs avec tes bons IDs
        const email = document.getElementById('user-email').value;
        const submitBtn = this.querySelector('.btn-login-submit');

        // Animation du bouton
        submitBtn.textContent = "Connecting...";
        
        setTimeout(() => {
            // Extraction du nom (ex: nour.attouani3@gmail.com -> Nour)
            let name = email.split('@')[0].split('.')[0];
            name = name.charAt(0).toUpperCase() + name.slice(1);

            // Sauvegarde locale
            localStorage.setItem('userName', name);

            // Mise à jour de l'interface
            updateUserInterface(name);
        }, 1200);
    });
}

// Fonction pour transformer l'interface une fois connecté
function updateUserInterface(name) {
    const loginCard = document.querySelector('.login-card');
    const loginHeader = document.querySelector('.login-header');
    
    // 1. Changer le titre et le sous-titre
    loginHeader.innerHTML = `
        <h3 id="welcome-title">Welcome, ${name}</h3>
        <p>You are now part of the Waves.</p>
    `;

    // 2. Remplacer le formulaire par une photo de profil
    loginCard.innerHTML = `
        <div class="login-header">
            <h3>Welcome, ${name}</h3>
            <p>You are now part of the Waves.</p>
        </div>
        <div class="profile-success-container">
            <div class="profile-avatar">
                <img src="https://ui-avatars.com/api/?name=${name}&background=d8a47f&color=fff&size=128" alt="Profile">
            </div>
            <button class="btn-login-submit" onclick="window.location.href='#articles-grid'">Start Exploring</button>
            <a href="javascript:void(0)" onclick="logoutUser()" class="logout-link">Log Out</a>
        </div>
    `;
}

// Gestion de la déconnexion
function logoutUser() {
    localStorage.removeItem('userName');
    location.reload();
}

// Vérifier si déjà connecté au chargement
window.addEventListener('load', () => {
    const savedName = localStorage.getItem('userName');
    if (savedName) updateUserInterface(savedName);
});