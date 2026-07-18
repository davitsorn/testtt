  const KHR_RATE = 4100;


    const products = JSON.parse(localStorage.getItem('pos_products')) || [];
    const CART_STORAGE_KEY = 'pos_current_order';

    let cart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]');

    const productsGrid = document.getElementById("products-grid");
    const cartItemsContainer = document.getElementById("cart-items-container");
    const cartCountBadge = document.getElementById("cart-count");
    const subtotalEl = document.getElementById("summary-subtotal");
    const totalEl = document.getElementById("summary-total");
    const khrTotalEl = document.getElementById("summary-khr");
    const amountReceivedInput = document.getElementById("amount-received");
    const changeUsdEl = document.getElementById("change-usd");
    const changeKhrEl = document.getElementById("change-khr");
    const btnCancel = document.getElementById("btn-cancel");
    const btnPay = document.getElementById("btn-pay");

    function saveCart() {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    }

    function clearCartStorage() {
      localStorage.removeItem(CART_STORAGE_KEY);
    }

    function renderProducts() {
      if (products.length === 0) {
        productsGrid.innerHTML = `
          <div style="grid-column: 1/-1; text-align: center; padding: 3rem; background: #fff; border-radius: 1rem; border: 1px dashed var(--border-color)">
            <p style="color: var(--text-muted); margin-bottom: 1rem;">No products found in Local Storage.</p>
            <button class="btn-nav" onclick="navigateToManagement()">Add Products Now</button>
          </div>
        `;
        return;
      }

      productsGrid.innerHTML = products.map(product => `
        <div class="product-card" onclick="addToCart('${product.id}')">
          <div class="product-image-container">
            <img src="${product.image}" alt="${product.name}" onerror="this.src='https://placehold.co/120x120?text=Product'">
          </div>
          <div class="product-category">${product.category}</div>
          <div class="product-name">${product.name}</div>
          <div class="product-price">$${parseFloat(product.price).toFixed(2)}</div>
        </div>
      `).join('');
    }

    window.addToCart = function (productId) {
      const product = products.find(p => p.id === productId);
      if (!product) return;

      const existingItem = cart.find(item => item.product.id === productId);

      if (existingItem) {
        existingItem.qty += 1;
      } else {
cart.push({ product, qty: 1 });
      }
      saveCart();
      updateUI();
    };

    window.updateQty = function (productId, delta) {
      const item = cart.find(item => item.product.id === productId);
      if (!item) return;

      item.qty += delta;
      if (item.qty <= 0) {
        removeFromCart(productId);



      } else {
        saveCart();
        updateUI();
      }
    };

    window.removeFromCart = function (productId) {
      cart = cart.filter(item => item.product.id !== productId);
      if (cart.length === 0) {
        clearCartStorage();
      } else {
        saveCart();
      }
      updateUI();
    };




    function updateUI() {
      const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
      cartCountBadge.textContent = `${totalItems} item${totalItems !== 1 ? 's' : ''}`;




      if (cart.length === 0) {
        cartItemsContainer.innerHTML = `<div style="text-align: center; color: var(--text-muted); margin-top: 2rem;">Order is empty</div>`;
      } else {
        cartItemsContainer.innerHTML = cart.map(item => `
          <div class="cart-item">
            <img class="cart-item-img" src="${item.product.image}" alt="${item.product.name}" onerror="this.src='https://placehold.co/45x45?text=Product'">
            <div class="cart-item-info">
              <div class="cart-item-name">${item.product.name}</div>
              <div class="cart-item-price-each">$${parseFloat(item.product.price).toFixed(2)} each</div>
              <div class="cart-item-qty-control">
                <button class="qty-btn" onclick="updateQty('${item.product.id}', -1)">-</button>
                <span>${item.qty}</span>
                <button class="qty-btn" onclick="updateQty('${item.product.id}', 1)">+</button>
              </div>
            </div>
            <div class="cart-item-right">
              <div class="cart-item-total">$${(parseFloat(item.product.price) * item.qty).toFixed(2)}</div>
              <button class="remove-btn" onclick="removeFromCart('${item.product.id}')">Remove</button>
            </div>
          </div>
        `).join('');
      }




      const subtotal = cart.reduce((sum, item) => sum + (parseFloat(item.product.price) * item.qty), 0);
      const khrTotal = subtotal * KHR_RATE;

      subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
      totalEl.textContent = `$${subtotal.toFixed(2)}`;
      khrTotalEl.textContent = `${Math.round(khrTotal).toLocaleString()} ៛`;

      calculateChange(subtotal);
    }

    function calculateChange(totalUsd) {
      const amountReceived = parseFloat(amountReceivedInput.value) || 0;
      const changeUsd = Math.max(0, amountReceived - totalUsd);
      const changeKhr = changeUsd * KHR_RATE;

      changeUsdEl.textContent = `$${changeUsd.toFixed(2)}`;
      changeKhrEl.textContent = `${Math.round(changeKhr).toLocaleString()} ៛`;
    }

    amountReceivedInput.addEventListener('input', () => {
      const totalUsd = cart.reduce((sum, item) => sum + (parseFloat(item.product.price) * item.qty), 0);
      calculateChange(totalUsd);
    });

    btnCancel.addEventListener('click', () => {
      if (confirm("Are you sure you want to cancel the current order?")) {
        cart = [];
        clearCartStorage();
        amountReceivedInput.value = "";
        updateUI();
      }
    });

    btnPay.addEventListener('click', () => {
      const totalUsd = cart.reduce((sum, item) => sum + (parseFloat(item.product.price) * item.qty), 0);
      const amountReceived = parseFloat(amountReceivedInput.value) || 0;

      if (cart.length === 0) {
        alert("Please add items to the cart before checking out.");
        return;
      }
      if (amountReceived < totalUsd) {
        alert("Amount received is insufficient to cover the total.");
        return;
      }

      alert("Transaction success! Printing receipt...");
      cart = [];
      clearCartStorage();
      amountReceivedInput.value = "";
      updateUI();
    });

    window.navigateToManagement = function () {
      window.location.href = "post_product.html";
    };

    renderProducts();
    updateUI();