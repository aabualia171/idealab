const WHATSAPP_NUMBER = '962789479292';
const CART_COUNT_KEY = 'ideaLabBagCount';
const CART_ITEMS_KEY = 'ideaLabBagItems';

const bagCount = document.querySelector('.bag-count');
const cartItems = document.getElementById('cartItems');
const emptyBag = document.getElementById('emptyBag');
const totalItems = document.getElementById('totalItems');
const totalPrice = document.getElementById('totalPrice');
const clearButton = document.querySelector('.clear-btn');
const buyButton = document.querySelector('.buy-btn');

function getBagItems() {
    return JSON.parse(localStorage.getItem(CART_ITEMS_KEY) || '[]');
}

function getBagCount(items) {
    return items.reduce((total, item) => total + item.quantity, 0);
}

function getItemPrice(item) {
    return Number(String(item.price).replace(/[^0-9.]/g, '')) || 0;
}

function getTotalPrice(items) {
    return items.reduce((total, item) => total + (getItemPrice(item) * item.quantity), 0);
}

function saveBag(items) {
    const count = getBagCount(items);
    localStorage.setItem(CART_ITEMS_KEY, JSON.stringify(items));
    localStorage.setItem(CART_COUNT_KEY, String(count));
}

function renderBag() {
    const items = getBagItems();
    const count = getBagCount(items);
    const price = getTotalPrice(items);

    bagCount.textContent = count;
    totalItems.textContent = count;
    totalPrice.textContent = `$${price.toFixed(2)}`;
    buyButton.disabled = items.length === 0;
    cartItems.innerHTML = '';
    emptyBag.style.display = items.length ? 'none' : 'block';

    items.forEach((item) => {
        const itemElement = document.createElement('article');
        itemElement.className = 'cart-item';
        itemElement.innerHTML = `
            <img src="${item.image}" alt="${item.name}">
            <div>
                <h2>${item.name}</h2>
                <p>${item.price}</p>
                <p>Quantity: ${item.quantity}</p>
            </div>
            <strong class="item-quantity">x${item.quantity}</strong>
        `;
        cartItems.appendChild(itemElement);
    });
}

function createWhatsAppUrl(items) {
    const price = getTotalPrice(items);
    const lines = items.map((item, index) => {
        const itemTotal = getItemPrice(item) * item.quantity;
        return `${index + 1}. ${item.name} - ${item.price} x ${item.quantity} = $${itemTotal.toFixed(2)}`;
    });
    const message = [
        'Hello Idea Lab, I want to buy these items:',
        ...lines,
        `Total items: ${getBagCount(items)}`,
        `Total price: $${price.toFixed(2)}`
    ].join('\n');

    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

clearButton.addEventListener('click', () => {
    saveBag([]);
    renderBag();
});

buyButton.addEventListener('click', () => {
    const items = getBagItems();
    if (items.length === 0) {
        return;
    }

    window.open(createWhatsAppUrl(items), '_blank');
});

renderBag();
