
// ============================================
// ELORA BEAUTY
// JAVASCRIPT - PARTIE 1
// PANIER, FAVORIS ET PANNEAUX
// ============================================


// 1. RÉCUPÉRER LES ÉLÉMENTS HTML

const cartToggle = document.getElementById("cart-toggle");
const cartClose = document.getElementById("cart-close");

const favoritesToggle = document.getElementById("favorites-toggle");
const favoritesClose = document.getElementById("favorites-close");

const cartPanel = document.getElementById("cart-panel");
const favoritesPanel = document.getElementById("favorites-panel");

const panelBackdrop = document.getElementById("panel-backdrop");

const cartItems = document.getElementById("cart-items");
const favoritesItems = document.getElementById("favorites-items");

const cartCount = document.getElementById("cart-count");
const favoritesCount = document.getElementById("favorites-count");

const cartTotal = document.getElementById("cart-total");

const toastMessage = document.getElementById("toast-message");


// 2. CHARGER LES DONNÉES ENREGISTRÉES

let cart = JSON.parse(localStorage.getItem("eloraCart")) || [];

let favorites = JSON.parse(localStorage.getItem("eloraFavorites")) || [];


// 3. ENREGISTRER LES DONNÉES

function saveCart() {
    localStorage.setItem("eloraCart", JSON.stringify(cart));
}

function saveFavorites() {
    localStorage.setItem(
        "eloraFavorites",
        JSON.stringify(favorites)
    );
}


// 4. AFFICHER UNE NOTIFICATION

let toastTimer;

function showToast(message) {

    toastMessage.textContent = message;

    toastMessage.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(function () {
        toastMessage.classList.remove("show");
    }, 2500);

}


// 5. OUVRIR UN PANNEAU

function openPanel(panel) {

    cartPanel.classList.remove("active");
    favoritesPanel.classList.remove("active");

    panel.setAttribute("aria-hidden", "false");

    if (panel === cartPanel) {
        favoritesPanel.setAttribute("aria-hidden", "true");
    } else {
        cartPanel.setAttribute("aria-hidden", "true");
    }

    panel.classList.add("active");

    panelBackdrop.classList.add("active");

    document.body.style.overflow = "hidden";

}


// 6. FERMER LES PANNEAUX

function closePanels() {

    cartPanel.classList.remove("active");
    favoritesPanel.classList.remove("active");

    panelBackdrop.classList.remove("active");

    cartPanel.setAttribute("aria-hidden", "true");
    favoritesPanel.setAttribute("aria-hidden", "true");

    document.body.style.overflow = "";

}


// 7. ÉVÉNEMENTS DES PANNEAUX

cartToggle.addEventListener("click", function () {
    openPanel(cartPanel);
});

favoritesToggle.addEventListener("click", function () {
    openPanel(favoritesPanel);
});

cartClose.addEventListener("click", closePanels);

favoritesClose.addEventListener("click", closePanels);

panelBackdrop.addEventListener("click", closePanels);


// Fermer avec la touche Échap

document.addEventListener("keydown", function (event) {

    if (event.key === "Escape") {
        closePanels();
    }

});


// 8. METTRE À JOUR LE NOMBRE DE PRODUITS

function updateCounters() {

    const totalCartQuantity = cart.reduce(
        (total, product) => total + product.quantity,
        0
    );

    cartCount.textContent = totalCartQuantity;

    favoritesCount.textContent = favorites.length;

}


// 9. AJOUTER UN PRODUIT AU PANIER

function addToCart(productCard) {

    const id = productCard.dataset.productId;
    const name = productCard.dataset.name;
    const price = Number(productCard.dataset.price);

    const image = productCard.querySelector("img").getAttribute("src");

    const existingProduct = cart.find(
        product => product.id === id
    );

    if (existingProduct) {

        existingProduct.quantity++;

    } else {

        cart.push({
            id: id,
            name: name,
            price: price,
            image: image,
            quantity: 1
        });

    }

    saveCart();

    renderCart();

    updateCounters();

    showToast(name + " ajouté au panier.");

}


// 10. AFFICHER LE PANIER

function renderCart() {

    cartItems.innerHTML = "";

    if (cart.length === 0) {

        cartItems.innerHTML = `
            <p class="empty-message">
                Votre panier est encore vide.
            </p>
        `;

        cartTotal.textContent = "0 F CFA";

        return;
    }

    cart.forEach(function (product) {

        const item = document.createElement("div");

        item.className = "cart-item";

        item.innerHTML = `
            <img src="${product.image}" alt="${product.name}">

            <div class="cart-item-info">

                <h3>${product.name}</h3>

                <p>${product.price.toLocaleString("fr-FR")} F CFA</p>

                <p>Quantité : ${product.quantity}</p>

                <button
                    class="remove-item"
                    data-remove-cart="${product.id}"
                    type="button">
                    Retirer
                </button>

            </div>
        `;

        cartItems.appendChild(item);

    });

    const total = cart.reduce(function (sum, product) {

        return sum + product.price * product.quantity;

    }, 0);

    cartTotal.textContent =
        total.toLocaleString("fr-FR") + " F CFA";

}


// 11. RETIRER UN PRODUIT DU PANIER

cartItems.addEventListener("click", function (event) {

    const button = event.target.closest("[data-remove-cart]");

    if (!button) return;

    const productId = button.dataset.removeCart;

    cart = cart.filter(function (product) {
        return product.id !== productId;
    });

    saveCart();

    renderCart();

    updateCounters();

    showToast("Produit retiré du panier.");

});


// 12. GÉRER LES BOUTONS AJOUTER AU PANIER

document.addEventListener("click", function (event) {

    const button = event.target.closest(".add-to-cart");

    if (!button) return;

    const productCard = button.closest(".product-card");

    if (!productCard) return;

    addToCart(productCard);

});


// 13. AJOUTER OU RETIRER UN FAVORI

function toggleFavorite(productCard, button) {

    const id = productCard.dataset.productId;

    const name = productCard.dataset.name;

    const price = Number(productCard.dataset.price);

    const image = productCard.querySelector("img").getAttribute("src");

    const existingFavorite = favorites.find(
        product => product.id === id
    );

    if (existingFavorite) {

        favorites = favorites.filter(
            product => product.id !== id
        );

        button.classList.remove("active");

        button.textContent = "♡";

        showToast("Produit retiré des favoris.");

    } else {

        favorites.push({
            id: id,
            name: name,
            price: price,
            image: image
        });

        button.classList.add("active");

        button.textContent = "♥";

        showToast("Produit ajouté aux favoris.");

    }

    saveFavorites();

    renderFavorites();

    updateCounters();

}


// 14. GÉRER LES BOUTONS FAVORIS

document.addEventListener("click", function (event) {

    const button = event.target.closest(".favorite-button");

    if (!button) return;

    const productCard = button.closest(".product-card");

    if (!productCard) return;

    toggleFavorite(productCard, button);

});


// 15. AFFICHER LES FAVORIS

function renderFavorites() {

    favoritesItems.innerHTML = "";

    if (favorites.length === 0) {

        favoritesItems.innerHTML = `
            <p class="empty-message">
                Vous n'avez pas encore de favoris.
            </p>
        `;

        return;
    }

    favorites.forEach(function (product) {

        const item = document.createElement("div");

        item.className = "favorite-item";

        item.innerHTML = `
            <img src="${product.image}" alt="${product.name}">

            <div class="favorite-item-info">

                <h3>${product.name}</h3>

                <p>${product.price.toLocaleString("fr-FR")} F CFA</p>

                <button
                    class="remove-item"
                    data-remove-favorite="${product.id}"
                    type="button">
                    Retirer
                </button>

            </div>
        `;

        favoritesItems.appendChild(item);

    });

}


// 16. RETIRER UN FAVORI DEPUIS LE PANNEAU

favoritesItems.addEventListener("click", function (event) {

    const button = event.target.closest("[data-remove-favorite]");

    if (!button) return;

    const productId = button.dataset.removeFavorite;

    favorites = favorites.filter(function (product) {
        return product.id !== productId;
    });

    saveFavorites();

    renderFavorites();

    updateCounters();

    updateFavoriteButtons();

    showToast("Favori retiré.");

});


// 17. METTRE À JOUR LES CŒURS DES PRODUITS

function updateFavoriteButtons() {

    document.querySelectorAll(".product-card").forEach(function (card) {

        const id = card.dataset.productId;

        const button = card.querySelector(".favorite-button");

        const isFavorite = favorites.some(
            product => product.id === id
        );

        if (isFavorite) {

            button.classList.add("active");

            button.textContent = "♥";

        } else {

            button.classList.remove("active");

            button.textContent = "♡";

        }

    });

}


// 18. INITIALISATION

function initializeStore() {

    renderCart();

    renderFavorites();

    updateCounters();

    updateFavoriteButtons();

}

initializeStore();


// ============================================
// ELORA BEAUTY
// JAVASCRIPT - PARTIE 2
// MENU, RECHERCHE ET INTERACTIONS
// ============================================


// 19. MENU MOBILE

const mobileMenuToggle = document.getElementById(
    "mobile-menu-toggle"
);

const mainNavigation = document.getElementById(
    "main-navigation"
);

if (mobileMenuToggle && mainNavigation) {

    mobileMenuToggle.addEventListener("click", function () {

        mainNavigation.classList.toggle("active");

        const isOpen = mainNavigation.classList.contains("active");

        mobileMenuToggle.textContent = isOpen ? "×" : "☰";

        mobileMenuToggle.setAttribute(
            "aria-label",
            isOpen ? "Fermer le menu" : "Ouvrir le menu"
        );

    });

}


// 20. FERMER LE MENU APRÈS UN CLIC

if (mainNavigation) {

    mainNavigation.querySelectorAll("a").forEach(function (link) {

        link.addEventListener("click", function () {

            mainNavigation.classList.remove("active");

            mobileMenuToggle.textContent = "☰";

            mobileMenuToggle.setAttribute(
                "aria-label",
                "Ouvrir le menu"
            );

        });

    });

}


// 21. OUVRIR ET FERMER LA RECHERCHE

const searchToggle = document.getElementById("search-toggle");

const searchContainer = document.getElementById(
    "search-container"
);

const productSearch = document.getElementById("product-search");

const searchButton = document.getElementById("search-button");


if (searchToggle && searchContainer) {

    searchToggle.addEventListener("click", function () {

        searchContainer.classList.toggle("active");

        if (searchContainer.classList.contains("active")) {

            productSearch.focus();

        } else {

            productSearch.value = "";

            clearSearch();

        }

    });

}


// 22. RECHERCHER LES PRODUITS

function searchProducts() {

    const searchTerm = productSearch.value
        .trim()
        .toLowerCase();

    const products = document.querySelectorAll(".product-card");

    let visibleProducts = 0;

    products.forEach(function (product) {

        const productName = product.dataset.name.toLowerCase();

        const productCategory = product.dataset.category.toLowerCase();

        const matches =
            productName.includes(searchTerm) ||
            productCategory.includes(searchTerm);

        product.style.display = matches ? "" : "none";

        if (matches) {

            visibleProducts++;

        }

    });

    const oldMessage = document.getElementById(
        "search-empty-message"
    );

    if (oldMessage) {

        oldMessage.remove();

    }

    if (searchTerm !== "" && visibleProducts === 0) {

        const message = document.createElement("p");

        message.id = "search-empty-message";

        message.textContent =
            "Aucun produit ne correspond à votre recherche.";

        message.style.textAlign = "center";

        message.style.padding = "35px 15px";

        message.style.color = "#8A7A70";

        document.querySelector("main").appendChild(message);

    }

}


// 23. EFFACER LA RECHERCHE

function clearSearch() {

    document.querySelectorAll(".product-card").forEach(
        function (product) {

            product.style.display = "";

        }
    );

    const message = document.getElementById(
        "search-empty-message"
    );

    if (message) {

        message.remove();

    }

}


// 24. ACTIVER LA RECHERCHE

if (searchButton && productSearch) {

    searchButton.addEventListener("click", searchProducts);

    productSearch.addEventListener("input", searchProducts);

    productSearch.addEventListener("keydown", function (event) {

        if (event.key === "Enter") {

            searchProducts();

        }

    });

}


// 25. FORMULAIRE NEWSLETTER

const newsletterForm = document.getElementById(
    "newsletter-form"
);

const newsletterEmail = document.getElementById(
    "newsletter-email"
);

const newsletterMessage = document.getElementById(
    "newsletter-message"
);


if (newsletterForm) {

    newsletterForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const email = newsletterEmail.value.trim();

        if (!email) {

            newsletterMessage.textContent =
                "Veuillez saisir votre adresse e-mail.";

            return;

        }

        newsletterMessage.textContent =
            "Merci ! Votre inscription de démonstration est prise en compte.";

        newsletterForm.reset();

    });

}


// 26. BOUTON CONTINUER DU PANIER

const checkoutButton = document.getElementById(
    "checkout-button"
);

if (checkoutButton) {

    checkoutButton.addEventListener("click", function () {

        if (cart.length === 0) {

            showToast("Votre panier est vide.");

            return;

        }

        showToast(
            "Démo : aucune commande ni aucun paiement réel n'est effectué."
        );

    });

}


// 27. ANIMATION DES ÉLÉMENTS AU DÉFILEMENT

const animatedElements = document.querySelectorAll(
    ".section-heading, .brand-introduction, .category-card, .product-card, .beauty-banner-content, .new-arrivals-content, .value-card, .newsletter-content"
);


if ("IntersectionObserver" in window) {

    const animationObserver = new IntersectionObserver(

        function (entries, observer) {

            entries.forEach(function (entry) {

                if (entry.isIntersecting) {

                    entry.target.classList.add("visible");

                    observer.unobserve(entry.target);

                }

            });

        },

        {
            threshold: 0.12
        }

    );


    animatedElements.forEach(function (element) {

        element.classList.add("reveal");

        animationObserver.observe(element);

    });

}


// 28. GESTION DES IMAGES QUI NE SE CHARGENT PAS

document.querySelectorAll("img").forEach(function (image) {

    image.addEventListener("error", function () {

        image.classList.add("image-error");

        image.alt = "Image momentanément indisponible";

    });

});


// 29. ANNÉE AUTOMATIQUE DU PIED DE PAGE

const footerCopyright = document.querySelector(
    ".footer-bottom p"
);

if (footerCopyright) {

    footerCopyright.textContent =
        "© " + new Date().getFullYear() +
        " ELORA BEAUTY. Tous droits réservés.";

}

// ============================================
// ELORA BEAUTY
// JAVASCRIPT - PARTIE 3
// FINITIONS ET ANIMATIONS
// ============================================


// 30. AJOUTER LES STYLES DES ANIMATIONS

const revealStyle = document.createElement("style");

revealStyle.textContent = `
    .reveal {
        opacity: 0;
        transform: translateY(35px);
        transition:
            opacity 0.8s ease,
            transform 0.8s ease;
    }

    .reveal.visible {
        opacity: 1;
        transform: translateY(0);
    }

    .image-error {
        background: #F5EFE7;
        object-fit: contain;
        min-height: 120px;
    }

    @media (prefers-reduced-motion: reduce) {
        .reveal,
        .reveal.visible {
            opacity: 1;
            transform: none;
            transition: none;
        }
    }
`;

document.head.appendChild(revealStyle);


// 31. ANIMATION DES BOUTONS AU CLIC

document.querySelectorAll("button").forEach(function (button) {

    button.addEventListener("click", function () {

        button.classList.remove("button-clicked");

        void button.offsetWidth;

        button.classList.add("button-clicked");

    });

});


// 32. AJOUTER UN EFFET VISUEL AUX BOUTONS

const buttonStyle = document.createElement("style");

buttonStyle.textContent = `
    .button-clicked {
        animation: buttonPress 0.25s ease;
    }

    @keyframes buttonPress {
        0% {
            transform: scale(1);
        }

        50% {
            transform: scale(0.96);
        }

        100% {
            transform: scale(1);
        }
    }
`;

document.head.appendChild(buttonStyle);


// 33. NAVIGATION : LIEN ACTIF

const navigationLinks = document.querySelectorAll(".nav-link");

const pageSections = document.querySelectorAll(
    "main section[id]"
);

if ("IntersectionObserver" in window) {

    const navigationObserver = new IntersectionObserver(

        function (entries) {

            entries.forEach(function (entry) {

                if (entry.isIntersecting) {

                    navigationLinks.forEach(function (link) {

                        link.classList.remove("active");

                        if (
                            link.getAttribute("href") ===
                            "#" + entry.target.id
                        ) {

                            link.classList.add("active");

                        }

                    });

                }

            });

        },

        {
            rootMargin: "-35% 0px -55% 0px"
        }

    );

    pageSections.forEach(function (section) {

        navigationObserver.observe(section);

    });

}


// 34. REMONTER EN HAUT APRÈS UN CHANGEMENT DE PAGE

window.addEventListener("pageshow", function () {

    updateCounters();

    renderCart();

    renderFavorites();

    updateFavoriteButtons();

});


// 35. PROTECTION CONTRE LES ERREURS DE DONNÉES

window.addEventListener("storage", function (event) {

    if (event.key === "eloraCart") {

        cart = JSON.parse(event.newValue || "[]");

        renderCart();

        updateCounters();

    }

    if (event.key === "eloraFavorites") {

        favorites = JSON.parse(event.newValue || "[]");

        renderFavorites();

        updateCounters();

        updateFavoriteButtons();

    }

});


// 36. FIN DE L'INITIALISATION

console.log("ELORA BEAUTY : site prêt !");


