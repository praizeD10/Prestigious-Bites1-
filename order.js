const cardCategory = document.querySelectorAll('.product-card');
const categoryButtons = document.querySelectorAll('.category-btn');

categoryButtons.forEach((button) => {
    button.addEventListener('click', () => {
        categoryButtons.forEach((btn) => btn.classList.remove('active'));
        button.classList.add('active');

        const selectedCategory = button.getAttribute('data-category');

        cardCategory.forEach((card) => {
            const category = card.getAttribute('data-category');
            if (selectedCategory === 'all' || category === selectedCategory) {
                card.style.display = 'grid';
            } else {
                card.style.display = 'none';
            }
        });
    });
});
const closeBtn = document.querySelector('.close-cart');
const openBtn = document.querySelector('.cart-btn');
const cartPanel = document.querySelector('.cart-panel');

openBtn.addEventListener('click', () => {
    cartPanel.classList.add('active');
});
closeBtn.addEventListener('click', () => {
    cartPanel.classList.remove('active');
});


const addToCartButtons = document.querySelectorAll('.add-btn');
addToCartButtons.forEach((button) => {
    button.addEventListener('click', (event) => {
        const productCard = event.target.closest('.product-card');
        addToCart(productCard);
    });
});
const cartItemsContainer = document.querySelector('#cartItems');
const addToCart = (productCard) => {
    const productImage = productCard.querySelector('img').src;
    const productName = productCard.querySelector('.item-title').textContent;
    const productPrice = productCard.querySelector('.item-price').textContent;
    const existingCartBox = [...cartItemsContainer.querySelectorAll('.cart-box')]
        .find((cartBox) => cartBox.dataset.productName === productName);

    if (existingCartBox) {
        const quantityElement = existingCartBox.querySelector('.quantity');
        quantityElement.textContent = parseInt(quantityElement.textContent) + 1;
        updateCart();
        return;
    }

    const cartBox = document.createElement('div');
    cartBox.classList.add('cart-box');
    cartBox.dataset.productName = productName;
    cartBox.innerHTML = `
        <img src="${productImage}" alt="${productName}">
        <div class="cart-details">
            <h3 class="cart-item-title">${productName}</h3>
            <p class="item-price">${productPrice}</p>

            <div class="item-quantity">
                <button class="decrease-btn">-</button>
                <span class="quantity">1</span>
                <button class="increase-btn">+</button>
            </div>
        </div>
        <i class="material-icons">delete</i>
    `;

    cartItemsContainer.appendChild(cartBox);

    const deleteBtn = cartBox.querySelector('.material-icons');
    deleteBtn.addEventListener('click', () => {
        cartBox.remove();
        updateCart();
    });

    const decreaseBtn = cartBox.querySelector('.decrease-btn');
    const increaseBtn = cartBox.querySelector('.increase-btn');
    const quantityElement = cartBox.querySelector('.quantity');

    decreaseBtn.addEventListener('click', () => {
        let quantity = parseInt(quantityElement.textContent);
        if (quantity > 1) {
            quantity--;
            quantityElement.textContent = quantity;
            updateCart();
        }
    });

    increaseBtn.addEventListener('click', () => {
        let quantity = parseInt(quantityElement.textContent);
        quantity++;
        quantityElement.textContent = quantity;
        updateCart();
    });

    updateCart();
}

const updateCart = () => {
    let total = 0;
    let itemCount = 0;

    cartItemsContainer.querySelectorAll('.cart-box').forEach((box) => {
        const price = parseFloat(box.querySelector('.item-price').textContent.replace(/[₦,]/g, ''));
        const quantity = parseInt(box.querySelector('.quantity').textContent);
        total += price * quantity;
        itemCount += quantity;
    });

    document.querySelector('.total-amount').textContent = `₦${total.toLocaleString()}`;
    const cartCountElement = document.querySelector('.cart-count');
    cartCountElement.textContent = itemCount;
    cartCountElement.style.visibility = itemCount > 0 ? 'visible' : 'hidden';
};

updateCart();