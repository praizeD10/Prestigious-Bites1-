const cardCategory = document.querySelectorAll('.product-card');
const categoryButtons = document.querySelectorAll('.category-btn');
const cartItemsContainer = document.querySelector('#cartItems');
const cartPanel = document.querySelector('.cart-panel');
const cartCountElement = document.querySelector('.cart-count');

categoryButtons.forEach((button) => {
    button.addEventListener('click', () => {
        categoryButtons.forEach((btn) => btn.classList.remove('active'));
        button.classList.add('active');

        const selectedCategory = button.dataset.category;

        cardCategory.forEach((card) => {
            const category = card.dataset.category;
            card.style.display = selectedCategory === 'all' || category === selectedCategory
                ? 'grid'
                : 'none';
        });
    });
});

document.querySelector('.cart-btn').addEventListener('click', () => {
    cartPanel.classList.add('active');
});

document.querySelector('.close-cart').addEventListener('click', () => {
    cartPanel.classList.remove('active');
});

const updateCart = () => {
    let total = 0;
    let itemCount = 0;

    cartItemsContainer.querySelectorAll('.cart-box').forEach((box) => {
        const price = parseFloat(box.querySelector('.item-price').textContent.replace(/[₦,]/g, ''));
        const quantity = parseInt(box.querySelector('.quantity').textContent, 10);
        total += price * quantity;
        itemCount += quantity;
    });

    document.querySelector('.total-amount').textContent = `₦${total.toLocaleString()}`;
    cartCountElement.textContent = itemCount;
    cartCountElement.style.visibility = itemCount > 0 ? 'visible' : 'hidden';
};

const addToCart = (productCard) => {
    const productImage = productCard.querySelector('img').src;
    const productName = productCard.querySelector('.item-title').textContent;
    const productPrice = productCard.querySelector('.item-price').textContent;
    const existingCartBox = [...cartItemsContainer.querySelectorAll('.cart-box')]
        .find((cartBox) => cartBox.dataset.productName === productName);

    if (existingCartBox) {
        const quantityElement = existingCartBox.querySelector('.quantity');
        quantityElement.textContent = parseInt(quantityElement.textContent, 10) + 1;
        updateCart();
        return;
    }

    const cartBox = document.createElement('div');
    cartBox.className = 'cart-box';
    cartBox.dataset.productName = productName;
    cartBox.innerHTML = `
        <img src="${productImage}" alt="${productName}">
        <div class="cart-details">
            <h3 class="cart-item-title">${productName}</h3>
            <p class="item-price">${productPrice}</p>
            <div class="item-quantity">
                <button class="decrease-btn" type="button" aria-label="Decrease quantity">-</button>
                <span class="quantity">1</span>
                <button class="increase-btn" type="button" aria-label="Increase quantity">+</button>
            </div>
        </div>
        <i class="material-icons" role="button" tabindex="0" aria-label="Remove ${productName}">delete</i>
    `;
    cartItemsContainer.appendChild(cartBox);

    const quantityElement = cartBox.querySelector('.quantity');
    const removeCartItem = () => {
        cartBox.remove();
        updateCart();
    };

    cartBox.querySelector('.material-icons').addEventListener('click', removeCartItem);
    cartBox.querySelector('.decrease-btn').addEventListener('click', () => {
        const quantity = parseInt(quantityElement.textContent, 10);
        if (quantity > 1) {
            quantityElement.textContent = quantity - 1;
            updateCart();
        }
    });
    cartBox.querySelector('.increase-btn').addEventListener('click', () => {
        quantityElement.textContent = parseInt(quantityElement.textContent, 10) + 1;
        updateCart();
    });

    updateCart();
};

document.querySelectorAll('.add-btn').forEach((button) => {
    button.addEventListener('click', (event) => {
        addToCart(event.target.closest('.product-card'));
    });
});

const checkoutOverlay = document.querySelector('#checkoutOverlay');
const checkoutForm = document.querySelector('#checkoutForm');
const closeCheckout = document.querySelector('#closeCheckout');
const checkoutItems = document.querySelector('#checkoutItems');
const checkoutTotal = document.querySelector('#checkoutTotal');
const summaryCount = document.querySelector('#summaryCount');
const deliveryDate = document.querySelector('#deliveryDate');
const checkoutBtn = document.querySelector('.checkout-btn');

const localToday = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .split('T')[0];
deliveryDate.min = localToday;

const closeCheckoutModal = () => {
    checkoutOverlay.classList.remove('active');
    checkoutOverlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
};

checkoutBtn.addEventListener('click', () => {
    const cartBoxes = cartItemsContainer.querySelectorAll('.cart-box');
    if (!cartBoxes.length) {
        alert('Please add at least one item to your cart.');
        return;
    }

    let itemCount = 0;
    let total = 0;
    checkoutItems.innerHTML = '';

    cartBoxes.forEach((box) => {
        const name = box.dataset.productName;
        const price = parseFloat(box.querySelector('.item-price').textContent.replace(/[₦,]/g, ''));
        const quantity = parseInt(box.querySelector('.quantity').textContent, 10);
        itemCount += quantity;
        total += price * quantity;

        const item = document.createElement('div');
        item.className = 'checkout-item';
        item.innerHTML = `<span>${quantity} × ${name}</span><strong>₦${(price * quantity).toLocaleString()}</strong>`;
        checkoutItems.appendChild(item);
    });

    summaryCount.textContent = `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`;
    checkoutTotal.textContent = `₦${total.toLocaleString()}`;
    cartPanel.classList.remove('active');
    checkoutOverlay.classList.add('active');
    checkoutOverlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
});

closeCheckout.addEventListener('click', closeCheckoutModal);
checkoutOverlay.addEventListener('click', (event) => {
    if (event.target === checkoutOverlay) closeCheckoutModal();
});
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeCheckoutModal();
});

checkoutForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!checkoutForm.checkValidity()) {
        checkoutForm.reportValidity();
        return;
    }

    const name = document.querySelector('#buyerName').value.trim();
    const phone = document.querySelector('#buyerPhone').value.trim();
    const address = document.querySelector('#deliveryAddress').value.trim();
    const date = document.querySelector('#deliveryDate').value;
    const time = document.querySelector('#deliveryTime').value;
    const note = document.querySelector('#orderNote').value.trim();
    const total = checkoutTotal.textContent;

    let message = `Hello PrestigiousBites & Foods!\n\nI would like to place this order:\n`;
    cartItemsContainer.querySelectorAll('.cart-box').forEach((box) => {
        const itemName = box.dataset.productName;
        const quantity = box.querySelector('.quantity').textContent;
        const price = box.querySelector('.item-price').textContent;
        message += `• ${quantity} × ${itemName} (${price})\n`;
    });
    message += `\nTotal: ${total}`;
    message += `\n\nCustomer Details`;
    message += `\nName: ${name}`;
    message += `\nPhone: ${phone}`;
    message += `\nAddress: ${address}`;
    message += `\nDelivery date: ${date}`;
    message += `\nPreferred time: ${time}`;
    if (note) message += `\nNote: ${note}`;

    window.open(`https://wa.me/message/Q4CFCT2MSYMPK1?text=${encodeURIComponent(message)}`, '_blank');
});

updateCart();
