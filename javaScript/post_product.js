let products = JSON.parse(localStorage.getItem('pos_products')) || [
      {
        id: "#001",
        name: "Coca Cola",
        category: "drink",
        cost: 0.25,
        price: 0.50,
        image: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=120&auto=format&fit=crop&q=60"
      }
    ];

    const productForm = document.getElementById('product-form');
    const formTitle = document.getElementById('form-title');
    const btnSubmit = document.getElementById('btn-submit');
    const editProductId = document.getElementById('edit-product-id');

    const inputName = document.getElementById('product-name');
    const inputCategory = document.getElementById('product-category');
    const inputCost = document.getElementById('product-cost');
    const inputPrice = document.getElementById('product-price');
    const inputImage = document.getElementById('product-image');

    const productTableBody = document.getElementById('product-table-body');
    const productCountBadge = document.getElementById('product-count');

    function renderProducts() {

      productCountBadge.textContent = `${products.length} Product${products.length !== 1 ? 's' : ''}`;

      if (products.length === 0) {
        productTableBody.innerHTML = `
          <tr>
            <td colspan="5" style="text-align: center; color: var(--text-muted); padding: 2rem;">
              No products found. Create one on the left!
            </td>
          </tr>
        `;
        return;
      }


      productTableBody.innerHTML = products.map(product => `
        <tr>
          <td class="id-column">${product.id}</td>
          <td>
            <div class="product-cell">
              <img class="product-thumbnail" src="${product.image}" alt="${product.name}" onerror="this.src='https://placehold.co/40x40?text=Product'">
              <div class="product-info-text">
                <span class="product-name-txt">${product.name}</span>
                <span class="product-category-txt">${product.category}</span>
              </div>
            </div>
          </td>
          <td class="cost-txt">$${parseFloat(product.cost).toFixed(2)}</td>
          <td class="price-txt">$${parseFloat(product.price).toFixed(2)}</td>
          <td>
            <div class="actions-cell">
              <button class="action-btn btn-edit" title="Edit Product" onclick="editProduct('${product.id}')">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4z"></path></svg>
              </button>
              <button class="action-btn btn-delete" title="Delete Product" onclick="deleteProduct('${product.id}')">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
          </td>
        </tr>
      `).join('');
    }


    function saveToLocalStorage() {
      localStorage.setItem('pos_products', JSON.stringify(products));
    }


    function generateNewId() {
      if (products.length === 0) return "#001";

      const ids = products.map(p => parseInt(p.id.replace('#', ''), 10));
      const maxId = Math.max(...ids);
      return `#${String(maxId + 1).padStart(3, '0')}`;
    }

    function handleFormSubmit(event) {
      event.preventDefault();

      const idToEdit = editProductId.value;

      const productData = {
        name: inputName.value.trim(),
        category: inputCategory.value.trim(),
        cost: parseFloat(inputCost.value),
        price: parseFloat(inputPrice.value),
        image: inputImage.value.trim()
      };

      if (idToEdit) {

        const index = products.findIndex(p => p.id === idToEdit);
        if (index !== -1) {
          products[index] = { ...products[index], ...productData };
        }
      } else {

        const newProduct = {
          id: generateNewId(),
          ...productData
        };
        products.push(newProduct);
      }

      saveToLocalStorage();
      renderProducts();
      resetForm();
    }


    window.editProduct = function (id) {
      const product = products.find(p => p.id === id);
      if (!product) return;

      formTitle.textContent = "Edit Product";
      btnSubmit.textContent = "Update Product";
      editProductId.value = product.id;

      inputName.value = product.name;
      inputCategory.value = product.category;
      inputCost.value = product.cost;
      inputPrice.value = product.price;
      inputImage.value = product.image;

      inputName.focus();
    };


    window.deleteProduct = function (id) {
      if (confirm(`Are you sure you want to delete product ${id}?`)) {
        products = products.filter(p => p.id !== id);
        saveToLocalStorage();
        renderProducts();


        if (editProductId.value === id) {
          resetForm();
        }
      }
    };


    window.resetForm = function () {
      productForm.reset();
      formTitle.textContent = "Create Product";
      btnSubmit.textContent = "Add Product";
      editProductId.value = "";
    };


    window.navigateToPOS = function () {
      alert("Redirecting you back to the POS transaction panel...");
    };

    renderProducts();