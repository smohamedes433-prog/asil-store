import test from 'node:test';
import assert from 'node:assert/strict';
import { ASIL_PRODUCTS } from '../data/products';
import {
  addToCart,
  buildOrderConfirmation,
  calculateCartTotals,
  filterProducts,
  formatPrice,
  getCartCount,
  parseEditablePrice,
  removeFromCart,
  resolveProductPrice,
  updateCartQuantity,
  validateCustomerDetails,
} from './storeLogic';

test('crewneck catalog has all 4 real colorways without short-sleeve tees or hoodies', () => {
  assert.equal(ASIL_PRODUCTS.length, 1);
  assert.equal(filterProducts(ASIL_PRODUCTS, 'all', 'all').length, 1);
  assert.equal(filterProducts(ASIL_PRODUCTS, 'crewneck', 'Burgundy').length, 1);

  const crewneck = ASIL_PRODUCTS[0];
  assert.equal(crewneck.colors.length, 4);
  assert.equal(
    crewneck.colors.every((c) => c.isActualPhoto && Boolean(c.imageUrl)),
    true,
  );
});

test('crewneck defaults to 550 EGP instead of 600 EGP and supports editable prices', () => {
  const crewneck = ASIL_PRODUCTS[0];
  assert.equal(resolveProductPrice(crewneck, {}), 550);
  assert.equal(crewneck.compareAtPrice, 600);
  assert.equal(formatPrice(550), '550 EGP');

  const edited = parseEditablePrice('650');
  assert.equal(edited, 650);
  assert.equal(formatPrice(edited), '650 EGP');
  assert.equal(parseEditablePrice('-10'), null);
  assert.equal(parseEditablePrice(''), null);
});

test('cart add, quantity stepper, remove, and subtotal math across colorways', () => {
  let cart = addToCart([], 'asil-signature-crewneck', 'Black', 'L', 1);
  cart = addToCart(cart, 'asil-signature-crewneck', 'Black', 'L', 1);
  cart = addToCart(cart, 'asil-signature-crewneck', 'Burgundy', 'M', 1);

  assert.equal(cart.length, 2);
  assert.equal(getCartCount(cart), 3);

  const totalsDefault = calculateCartTotals(cart, ASIL_PRODUCTS, {});
  assert.equal(totalsDefault.pricedSubtotal, 1650);
  assert.equal(totalsDefault.hasUnpricedItems, false);
  assert.equal(totalsDefault.totalItems, 3);

  cart = updateCartQuantity(cart, cart[0].key, -1);
  assert.equal(getCartCount(cart), 2);

  cart = removeFromCart(cart, cart[0].key);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].color, 'Burgundy');
});

test('validates Egyptian customer checkout fields and builds order summary', () => {
  const invalidErrors = validateCustomerDetails({
    fullName: 'Al',
    phone: '123',
    governorate: '',
    address: 'Short',
    notes: '',
  });
  assert.ok(invalidErrors.fullName);
  assert.ok(invalidErrors.phone);
  assert.ok(invalidErrors.governorate);
  assert.ok(invalidErrors.address);

  const validCustomer = {
    fullName: 'Youssef El-Masry',
    phone: '01055502873',
    governorate: 'Cairo',
    address: '14 El-Tahrir St, Zamalek, Apt 4',
    notes: 'Call before arrival',
  };
  const validErrors = validateCustomerDetails(validCustomer);
  assert.deepEqual(validErrors, {});

  const cart = addToCart([], 'asil-signature-crewneck', 'Beige', 'L', 2);
  const order = buildOrderConfirmation(cart, ASIL_PRODUCTS, {}, validCustomer);
  assert.match(order.orderNumber, /^ASIL-\d{4}$/);
  assert.equal(order.pricedSubtotal, 1100);
  assert.equal(order.hasUnpricedItems, false);
  assert.equal(order.items[0].color, 'Beige');
  assert.equal(order.items[0].size, 'L');
});
