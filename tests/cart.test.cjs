const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

function loadCart() {
  const html = read('장바구니.html');
  const rows = [...html.matchAll(/<input [^>]*id="p_num(\d+)"[^>]*>/g)].map(([tag, id]) => {
    const price = html.match(new RegExp('id="p_price' + id + '"[^>]*value="(\\d+)"'))[1];
    let saved = tag.match(/value="(\d+)"/)[1];
    const input = {
      value: saved,
      getAttribute(name) { return name === 'value' ? saved : tag.match(new RegExp(name + '="(\\w+)"'))[1]; },
      setAttribute(name, value) { assert.equal(name, 'value'); saved = String(value); },
      classList: { contains: () => false },
    };
    const subtotal = {};
    const quantity = {
      previousElementSibling: { firstElementChild: { getAttribute: () => price } },
      nextElementSibling: subtotal,
      parentElement: { previousElementSibling: { firstElementChild: { firstElementChild: { checked: true } } } },
    };
    const buttons = [1, -1].map(step => ({ dataset: { cartStep: String(step) } }));
    input.parentElement = {
      parentElement: quantity,
      querySelectorAll: selector => selector === '[data-cart-step]' ? buttons : [],
    };
    return { input, subtotal, buttons };
  });
  const inputs = rows.map(row => row.input);
  const count = {}, total = {};
  const document = {
    querySelectorAll: selector => selector === '.p_num' ? inputs : [],
    querySelector(selector) {
      if (selector === '#sum_p_num') return count;
      if (selector === '#sum_p_price') return total;
      return inputs[Number(selector.match(/p_num(\d+)/)[1]) - 1];
    },
    addEventListener(name, callback) { if (name === 'DOMContentLoaded') this.ready = callback; },
  };
  const context = vm.createContext({ document });
  // Cart input must work even when the shared handler script is cached.
  const src = html.match(/<script[^>]*src="\.\/([^"]+\.js)"/)[1];
  vm.runInContext(read(src), context);
  document.ready?.();
  return { rows, count, total };
}

test('checked items are included before the first interaction', () => {
  const { count, total } = loadCart();
  assert.equal(count.textContent, '상품갯수: 3개');
  assert.equal(total.textContent, '합계금액: 2,410,370원');
});

test('typing in row three only changes its own subtotal, without a global event', () => {
  const { rows, count, total } = loadCart();
  const third = rows[2].input;
  third.value = '2';
  third.oninput({ type: 'input', target: third, currentTarget: third });
  assert.equal(rows[0].input.value, '1');
  assert.equal(rows[0].subtotal.textContent, undefined);
  assert.equal(rows[2].subtotal.textContent, '532,740원');
  assert.equal(count.textContent, '상품갯수: 4개');
  assert.equal(total.textContent, '합계금액: 2,676,740원');
});

test('invalid quantities cannot replace the last valid subtotal or produce NaN', () => {
  const { rows, count, total } = loadCart();
  const input = rows[1].input;
  for (const invalid of ['0', '100', '1.5', 'text']) {
    input.value = invalid;
    input.oninput({ type: 'input', target: input, currentTarget: input });
    assert.equal(String(input.value), '1');
    assert.equal(count.textContent, '상품갯수: 3개');
    assert.equal(total.textContent, '합계금액: 2,410,370원');
  }
});

test('pasting updates totals without a key event and clearing can be cancelled by blur', () => {
  const { rows, total } = loadCart();
  const field = rows[2].input;
  field.value = '2';
  field.oninput({ type: 'input', target: field });
  assert.equal(total.textContent, '합계금액: 2,676,740원');
  field.value = '100';
  field.oninput({ type: 'input', target: field });
  assert.equal(String(field.value), '2');
  field.value = '';
  field.oninput({ type: 'input', target: field });
  assert.equal(field.value, '');
  field.onblur({ type: 'blur', target: field });
  assert.equal(String(field.value), '2');
  assert.equal(total.textContent, '합계금액: 2,676,740원');
});

test('step buttons update the associated field independently of cached shared handlers', () => {
  const { rows, total } = loadCart();
  rows[2].buttons[0].onclick();
  assert.equal(String(rows[2].input.value), '2');
  assert.equal(String(rows[0].input.value), '1');
  assert.equal(total.textContent, '합계금액: 2,676,740원');
  rows[2].buttons[1].onclick();
  assert.equal(total.textContent, '합계금액: 2,410,370원');
});
