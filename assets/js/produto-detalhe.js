/**
 * Product Detail Page - Mauser Website
 * Handles dynamic product loading from URL parameters
 */

(function() {
  'use strict';

  // Get product ID from URL
  function getProductId() {
    const params = new URLSearchParams(window.location.search);
    return params.get('id');
  }

  // Load product data from API
  async function loadProduct(productId) {
    if (!productId) {
      console.log('No product ID provided, using template data');
      return null;
    }

    try {
      // Try to fetch from API
      const response = await fetch(`https://pwmauserjoselauradiogo.infinityfree.me/api/get-product.php?id=${encodeURIComponent(productId)}`);
      
      if (!response.ok) {
        throw new Error('Product not found');
      }

      const data = await response.json();
      
      if (data.success && data.product) {
        return data.product;
      }
      
      return null;
    } catch (error) {
      console.warn('Could not load product from API:', error.message);
      return null;
    }
  }

  // Update page with product data
  function updatePage(product) {
    if (!product) return;

    // Update title
    document.title = `${product.name} - Mauser`;

    // Update main elements
    const title = document.querySelector('.produto-title');
    if (title) title.textContent = product.name;

    const brand = document.querySelector('.produto-brand');
    if (brand) brand.textContent = product.brand || '';

    const category = document.querySelector('.produto-category');
    if (category) {
      category.textContent = product.category || '';
      category.href = product.categoryUrl || '#';
    }

    const price = document.querySelector('.current-price');
    if (price) price.textContent = product.price || '';

    const originalPrice = document.querySelector('.original-price');
    if (originalPrice) {
      if (product.originalPrice) {
        originalPrice.textContent = product.originalPrice;
        originalPrice.style.display = '';
      } else {
        originalPrice.style.display = 'none';
      }
    }

    const discount = document.querySelector('.discount-tag');
    if (discount) {
      if (product.discount) {
        discount.textContent = product.discount;
        discount.style.display = '';
      } else {
        discount.style.display = 'none';
      }
    }

    const discountBadge = document.querySelector('.badge-discount');
    if (discountBadge) {
      if (product.discount) {
        discountBadge.textContent = product.discount;
        discountBadge.style.display = '';
      } else {
        discountBadge.style.display = 'none';
      }
    }

    const mainImage = document.getElementById('mainProductImage');
    if (mainImage && product.mainImage) {
      mainImage.src = product.mainImage;
      mainImage.alt = product.name;
    }

    const shortDesc = document.querySelector('.produto-short-desc');
    if (shortDesc) shortDesc.textContent = product.shortDescription || '';

    const description = document.querySelector('.description-content p');
    if (description) description.textContent = product.description || '';

    const sku = document.querySelector('.produto-sku');
    if (sku) sku.textContent = `SKU: ${product.sku || ''}`;

    const stockText = document.querySelector('.stock-text');
    if (stockText) stockText.textContent = product.stock || 'Em stock';

    const stockCount = document.querySelector('.stock-count');
    if (stockCount && product.stockCount) {
      stockCount.textContent = `(${product.stockCount} unidades disponíveis)`;
    }

    // Update rating
    const ratingValue = document.querySelector('.rating-value');
    if (ratingValue) ratingValue.textContent = product.rating || '0';

    const reviewCount = document.querySelector('.review-count');
    if (reviewCount) reviewCount.textContent = `(${product.reviewCount || 0} avaliações)`;

    // Update thumbnails
    if (product.images && product.images.length > 0) {
      const thumbsContainer = document.querySelector('.produto-thumbnails');
      if (thumbsContainer) {
        let thumbsHtml = `
          <button class="thumb-item active" data-src="${product.mainImage || ''}">
            <img src="${product.mainImage || ''}" alt="Imagem principal">
          </button>
        `;
        
        product.images.forEach(img => {
          thumbsHtml += `
            <button class="thumb-item" data-src="${img.src || img}">
              <img src="${img.src || img}" alt="${img.alt || ''}">
            </button>
          `;
        });
        
        thumbsContainer.innerHTML = thumbsHtml;
        
        // Rebind thumbnail events
        thumbsContainer.querySelectorAll('.thumb-item').forEach(thumb => {
          thumb.addEventListener('click', () => {
            thumbsContainer.querySelectorAll('.thumb-item').forEach(t => t.classList.remove('active'));
            thumb.classList.add('active');
            if (mainImage) mainImage.src = thumb.dataset.src;
          });
        });
      }
    }

    // Update specifications
    if (product.specifications && product.specifications.length > 0) {
      const specsTable = document.querySelector('.specs-table tbody');
      if (specsTable) {
        specsTable.innerHTML = product.specifications.map(spec => `
          <tr>
            <th>${spec.label}</th>
            <td>${spec.value}</td>
          </tr>
        `).join('');
      }
    }

    // Update features
    if (product.features && product.features.length > 0) {
      const featuresList = document.querySelector('.features-list');
      if (featuresList) {
        featuresList.innerHTML = product.features.map(feature => `
          <li>
            <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
            </svg>
            ${feature}
          </li>
        `).join('');
      }
    }

    // Update breadcrumb
    const breadcrumb = document.querySelector('.produto-breadcrumb ol');
    if (breadcrumb && product.breadcrumb) {
      breadcrumb.innerHTML = product.breadcrumb.map(item => `
        <li>
          ${item.active 
            ? `<span class="current">${item.name}</span>` 
            : `<a href="${item.url}">${item.name}</a>`
          }
        </li>
      `).join('');
    }

    // Update product ID on buttons
    const addToCartBtn = document.getElementById('addToCartBtn');
    if (addToCartBtn) addToCartBtn.dataset.productId = product.id || '';

    const wishlistBtn = document.getElementById('addToWishlistBtn');
    if (wishlistBtn) {
      wishlistBtn.dataset.productId = product.id || '';
      // Check if in wishlist
      if (window.MauserWishlist && product.id) {
        wishlistBtn.classList.toggle('active', MauserWishlist.hasItem(product.id));
      }
    }

    console.log('✅ Product page updated with dynamic data');
  }

  // Initialize
  async function init() {
    const productId = getProductId();
    
    if (productId) {
      const product = await loadProduct(productId);
      if (product) {
        updatePage(product);
      }
    }
  }

  // Run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
