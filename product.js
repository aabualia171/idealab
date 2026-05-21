const CART_COUNT_KEY = 'ideaLabBagCount';
const CART_ITEMS_KEY = 'ideaLabBagItems';

const bagCount = document.querySelector('.bag-count');
const orderForm = document.querySelector('.order-form');

function getBagCount() {
    return Number(localStorage.getItem(CART_COUNT_KEY)) || 0;
}

function getBagItems() {
    return JSON.parse(localStorage.getItem(CART_ITEMS_KEY) || '[]');
}

function updateBagCount() {
    if (bagCount) {
        bagCount.textContent = getBagCount();
    }
}

function addToBag(order) {
    const quantity = order.quantity;
    const productName = getProductName();
    const productImage = document.querySelector('.product-image img')?.src || '';
    const productPrice = document.querySelector('.price')?.textContent || '';
    const items = getBagItems();
    const itemIndex = items.findIndex((item) => item.name === productName);

    if (itemIndex >= 0) {
        items[itemIndex].quantity += quantity;
    } else {
        items.push({
            name: productName,
            image: productImage,
            price: productPrice,
            quantity
        });
    }

    localStorage.setItem(CART_ITEMS_KEY, JSON.stringify(items));

    const nextCount = getBagCount() + quantity;
    localStorage.setItem(CART_COUNT_KEY, String(nextCount));
    updateBagCount();
}

function getProductName() {
    return document.querySelector('[data-product-name]')?.dataset.productName || document.querySelector('h1')?.textContent || 'Product';
}

updateBagCount();

if (orderForm) {
    document.querySelectorAll('#name, #email, #phone, #address').forEach((field) => {
        field.required = false;
        field.closest('.form-group').style.display = 'none';
    });

    const orderButton = orderForm.querySelector('.order-btn');
    if (orderButton) {
        orderButton.textContent = 'Add to Bag';
    }

    orderForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const quantity = Number(document.getElementById('quantity').value) || 1;
        const order = { quantity };

        addToBag(order);
        this.reset();
        document.getElementById('quantity').value = 1;
        alert(`${getProductName()} added to your bag.`);
    });
}
