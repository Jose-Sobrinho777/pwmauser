document.addEventListener('DOMContentLoaded', () => {
  const productsGrid = document.querySelector('.products-grid');
  if (!productsGrid) return;

  const endpoint = 'https://pwmauserjoselauradiogo.infinityfree.me/api/list-products.php';

  fetch(endpoint)
    .then(res => res.json())
    .then(data => {
      if (!data || !data.success || !Array.isArray(data.products)) return;

      productsGrid.innerHTML = '';
      data.products.forEach(p => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
          <div class="product-image-wrapper">
            <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" class="product-image">
            <button class="favorite-btn" aria-label="Adicionar aos favoritos">
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 20.9999L10.55 19.6999C8.86667 18.1832 7.475 16.8749 6.375 15.7749C5.275 14.6749 4.4 13.6916 3.75 12.8249C3.1 11.9416 2.64167 11.1332 2.375 10.3999C2.125 9.66657 2 8.91657 2 8.1499C2 6.58324 2.525 5.2749 3.575 4.2249C4.625 3.1749 5.93333 2.6499 7.5 2.6499C8.36667 2.6499 9.19167 2.83324 9.975 3.1999C10.7583 3.56657 11.4333 4.08324 12 4.7499C12.5667 4.08324 13.2417 3.56657 14.025 3.1999C14.8083 2.83324 15.6333 2.6499 16.5 2.6499C18.0667 2.6499 19.375 3.1749 20.425 4.2249C21.475 5.2749 22 6.58324 22 8.1499C22 8.91657 21.8667 9.66657 21.6 10.3999C21.35 11.1332 20.9 11.9416 20.25 12.8249C19.6 13.6916 18.725 14.6749 17.625 15.7749C16.525 16.8749 15.1333 18.1832 13.45 19.6999L12 20.9999Z" fill="#FEF7FF"/>
              </svg>
            </button>
          </div>
          <div class="product-info">
            <h3 class="product-name">${escapeHtml(p.name)}</h3>
            <div class="product-price">${escapeHtml(p.price)}</div>
            ${p.badge ? `<div class="shipping-badge"><span>${escapeHtml(p.badge)}</span></div>` : ''}
            ${p.stock ? `<div class="stock-status"><span class="stock-text">${escapeHtml(p.stock)}</span></div>` : ''}
            ${p.hasVariants && Array.isArray(p.variants) && p.variants.length > 0 ? `
              <div class="product-variants">
                ${p.variants.map(v => `<div class="variant-thumbnail"><img src="${escapeHtml(v)}" alt="Variante"></div>`).join('')}
              </div>
            ` : ''}
          </div>
        `;
        productsGrid.appendChild(card);
      });

      // Add favorite button functionality
      document.querySelectorAll('.products-grid .favorite-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
          e.preventDefault();
          this.classList.toggle('active');
        });
      });
    })
    .catch(err => {
      console.error('Failed to load products:', err);
    });
});

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
