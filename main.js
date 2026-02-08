// Wait for everything to load
document.addEventListener('DOMContentLoaded', function() {
  // SWIPER
  const swiper = new Swiper(".mySwiper", {
      slidesPerView: 1,
      spaceBetween: 30,
      loop: false,
      navigation: {
          nextEl: ".swiper-button-next-custom",
          prevEl: ".swiper-button-prev-custom",
      },
  });

  // YOUR EXACT HTML SELECTORS
  const cartIcon = document.querySelector('.cart-icon');
  const cartTab = document.querySelector('.cart-tab');
  const closeBtn = document.querySelector('.close-btn');
  const cardList = document.querySelector('.card\\=list'); // ESCAPED = for your class="card=list"
  const cartList = document.querySelector('.cart-list');
  const cartTotal = document.querySelector('.cart-total');
  const cartValue = document.querySelector('.cart-value');
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');

  let productList = [];
  let cartProducts = [];

 
  if (cartIcon) cartIcon.addEventListener('click', (e) => { 
      e.preventDefault(); 
      if (cartTab) cartTab.classList.add('cart-tab-active'); 
  });
  if (closeBtn) closeBtn.addEventListener('click', (e) => { 
      e.preventDefault(); 
      if (cartTab) cartTab.classList.remove('cart-tab-active'); 
  });
  if (hamburger && mobileMenu) hamburger.addEventListener('click', () => { 
      mobileMenu.classList.toggle('mobile-menu-active'); 
  });


  const updateTotals = () => {
      let totalPrice = 0;
      let totalQuantity = 0;
      if (cartList) {
          document.querySelectorAll('.item').forEach(item => {
              const quantity = parseInt(item.querySelector('.quantity-value').textContent || 1);
              const price = parseFloat(item.querySelector('.item-total').textContent.replace('$', '') || 0);
              totalPrice += price;
              totalQuantity += quantity;
          });
      }
      if (cartTotal) cartTotal.textContent = `$${totalPrice.toFixed(2)}`;
      if (cartValue) cartValue.textContent = totalQuantity;
  };

 
  const addToCart = (product) => {
      const existingProduct = cartProducts.find(item => item.id === product.id);
      if (existingProduct) {
          alert('Item already in your cart!');
          return;
      }

      cartProducts.push({...product, quantity: 1});
      
      const cartItem = document.createElement('div');
      cartItem.classList.add('item');
      cartItem.innerHTML = `
          <div class="item-image">
              <img src="${product.image}" alt="${product.name}">
          </div>
          <div class="item-details">
              <h4>${product.name}</h4>
              <h4 class="item-total">${product.price}</h4>
          </div>
          <div class="flex">
              <a href="#" class="quantity-btn minus">
                  <i class="fa-solid fa-minus"></i>
              </a>
              <h4 class="quantity-value">1</h4>
              <a href="#" class="quantity-btn plus">
                  <i class="fa-solid fa-plus"></i>
              </a>
          </div>
      `;
      
      if (cartList) {
          cartList.appendChild(cartItem);
          updateTotals();
      }

      
      let quantity = 1;
      let price = parseFloat(product.price.replace('$', ''));
      const plusBtn = cartItem.querySelector('.plus');
      const minusBtn = cartItem.querySelector('.minus');
      const quantityValue = cartItem.querySelector('.quantity-value');
      const itemTotal = cartItem.querySelector('.item-total');

      if (plusBtn) plusBtn.addEventListener('click', (e) => {
          e.preventDefault();
          quantity++;
          quantityValue.textContent = quantity;
          itemTotal.textContent = `$${(price * quantity).toFixed(2)}`;
          updateTotals();
      });

      if (minusBtn) minusBtn.addEventListener('click', (e) => {
          e.preventDefault();
          if (quantity > 1) {
              quantity--;
              quantityValue.textContent = quantity;
              itemTotal.textContent = `$${(price * quantity).toFixed(2)}`;
              updateTotals();
          } else {
              cartItem.remove();
              cartProducts = cartProducts.filter(item => item.id !== product.id);
              updateTotals();
          }
      });
  };

  
  const showCards = () => {
      console.log('CardList found:', cardList); 
      if (!cardList) {
          console.error('card=list not found!');
          return;
      }
      
      cardList.innerHTML = ''; 
      console.log(' Clearing card list and adding products...');

      productList.forEach((product, index) => {
          console.log(`Adding product ${index + 1}:`, product.name);
          
          const orderCard = document.createElement('div');
          orderCard.classList.add('order-card');
          orderCard.innerHTML = `
              <div class="card-image">
                  <img src="${product.image}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/200x150?text=${product.name}'">
              </div>
              <h4>${product.name}</h4>
              <h4 class="price">${product.price}</h4>
              <a href="#" class="btn card-btn">Add to Cart</a>
          `;
          cardList.appendChild(orderCard);

          
          const cardBtn = orderCard.querySelector('.card-btn');
          if (cardBtn) {
              cardBtn.addEventListener('click', (e) => {
                  e.preventDefault();
                  addToCart(product);
              });
          }
      });
      console.log('ALL 7 PRODUCTS LOADED!');
  };

  
  fetch('product.json')
      .then(response => {
          if (!response.ok) throw new Error('product.json not found');
          return response.json();
      })
      .then(data => {
          productList = data;
          console.log(' LOADED FROM product.json:', productList.length, 'products');
          showCards(); 
      })
      .catch(error => {
          console.error(' JSON Error:', error);
         
          productList = [
              {"id": 1, "name": "Double Beef Burger", "price": "$9.67", "image": "images/burger.png"},
              {"id": 2, "name": "Veggie Pizza", "price": "$10.99", "image": "images/pizza.png"},
              {"id": 3, "name": "Fried Chicken", "price": "$13.45", "image": "images/fried-chicken.png"},
              {"id": 4, "name": "Chicken Roll", "price": "$7.50", "image": "images/chicken-roll.png"},
              {"id": 5, "name": "Sub Sandwich", "price": "$6.99", "image": "images/sandwich.png"},
              {"id": 6, "name": "Chicken Lasagna", "price": "$16.45", "image": "images/lasagna.png"},
              {"id": 7, "name": "Italian Spaghetti", "price": "$7.65", "image": "images/spaghetti.png"}
          ];
          console.log('Using fallback products');
          showCards();
      });
});


