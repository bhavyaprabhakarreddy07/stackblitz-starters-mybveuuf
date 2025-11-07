// cart_state.js

const CART_KEY = 'everbloom_rental_cart';

/**
 * Retrieves the current cart array from local storage.
 * @returns {Array<Object>} The array of cart items.
 */
function getCart() {
    const cartJson = localStorage.getItem(CART_KEY);
    return cartJson ? JSON.parse(cartJson) : [];
}

/**
 * Saves the given cart array back to local storage.
 * @param {Array<Object>} cart - The cart array to save.
 */
function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartDisplay(); // Update the header cart count whenever cart changes
}

/**
 * Adds a new item to the cart or updates an existing one.
 * Used by product_detail_logic.js.
 * @param {Object} item - The rental item object.
 */
export function addToCart(item) {
    const cart = getCart();
    
    // Create a unique ID for the cart item based on product, size, and dates
    const uniqueId = `${item.productId}-${item.size}-${item.startDate}-${item.endDate}`;
    item.cartItemId = uniqueId;

    // Check if an identical item (same product, dates, size) already exists
    const existingItemIndex = cart.findIndex(i => i.cartItemId === uniqueId);

    if (existingItemIndex > -1) {
        // Since rental items are unique by date/size, we usually don't increment quantity, 
        // but if we were tracking quantity of one size on one day, we would do that here.
        // For now, we assume one rental period = one unit.
        // Alert the user that the item is already in the cart.
        console.warn("Item is already in the cart with the exact same configuration.");
    } else {
        cart.push(item);
    }
    
    saveCart(cart);
}

/**
 * Removes an item from the cart based on its unique ID.
 * @param {string} cartItemId - The unique identifier of the item to remove.
 */
export function removeFromCart(cartItemId) {
    let cart = getCart();
    cart = cart.filter(item => item.cartItemId !== cartItemId);
    saveCart(cart);
}

/**
 * Clears the entire cart.
 */
export function clearCart() {
    localStorage.removeItem(CART_KEY);
    updateCartDisplay();
}

/**
 * Updates the cart count visible in the website header.
 */
function updateCartDisplay() {
    const cartCountElement = document.getElementById('cartCount');
    if (cartCountElement) {
        cartCountElement.textContent = getCart().length;
    }
}

// Initialize the cart count display when the script loads
document.addEventListener('DOMContentLoaded', updateCartDisplay);

// Export all public functions
export { getCart, removeFromCart, clearCart };