/* Modal: top-up modal logic separated */
/* Modal: top-up modal logic separated (ES module) */
import { state, saveBalance, updateUIStats } from './model.js';
import { NovaView as view } from './view.js';

const topUpBtn = document.getElementById('topUpBtn');
const topupModal = document.getElementById('topupModal');
const modalBackdrop = document.getElementById('modalBackdrop');
const topupCancel = document.getElementById('topupCancel');
const topupConfirm = document.getElementById('topupConfirm');
const topupOptions = Array.from(document.querySelectorAll('.topup-option'));
const topupCustomInput = document.getElementById('topupCustomInput');
const topupError = document.getElementById('topupError');
const modalCurrentBalance = document.getElementById('modalCurrentBalance');

let focusable = [];
let prevFocused = null;

function openTopupModal() {
  if (!modalCurrentBalance) return;
  modalCurrentBalance.textContent = `$${state.balance.toFixed(2)}`;
  if (topupError) topupError.textContent = '';
  if (topupCustomInput) topupCustomInput.value = '';
  topupOptions.forEach(b => b.classList.remove('active'));
  if (topupModal) topupModal.classList.remove('hidden');
  if (topupModal) topupModal.setAttribute('aria-hidden', 'false');
  prevFocused = document.activeElement;
  if (topupModal) focusable = topupModal.querySelectorAll('button, input, [tabindex]:not([tabindex="-1"])');
  focusable = Array.from(focusable).filter(el => !el.disabled && el.offsetParent !== null);
  if (focusable.length) focusable[0].focus();
  document.addEventListener('keydown', trapHandler);
}

function closeTopupModal() {
  if (!topupModal) return;
  topupModal.classList.add('hidden');
  topupModal.setAttribute('aria-hidden', 'true');
  document.removeEventListener('keydown', trapHandler);
  if (prevFocused && typeof prevFocused.focus === 'function') prevFocused.focus();
}

function validateTopup() {
  const maxAdd = +(50.00 - state.balance).toFixed(2);
  if (maxAdd <= 0) { if (topupError) topupError.textContent = 'Баланс уже достиг максимума ($50.00).'; if (topupConfirm) topupConfirm.disabled = true; return false; }
  let chosen = null;
  const active = topupOptions.find(b => b.classList.contains('active'));
  if (active) chosen = parseFloat(active.dataset.amount);
  else if (topupCustomInput && topupCustomInput.value) chosen = parseFloat(topupCustomInput.value);
  if (!chosen || isNaN(chosen) || chosen <= 0) { if (topupError) topupError.textContent = ''; if (topupConfirm) topupConfirm.disabled = true; return false; }
  if (chosen > maxAdd) { if (topupError) topupError.textContent = `Максимально можно пополнить: $${maxAdd.toFixed(2)}`; if (topupConfirm) topupConfirm.disabled = true; return false; }
  if (topupError) topupError.textContent = ''; if (topupConfirm) topupConfirm.disabled = false; return true;
}

function trapHandler(e) {
  if (e.key === 'Escape') { closeTopupModal(); return; }
  if (e.key !== 'Tab') return;
  if (!focusable || focusable.length === 0) return;
  const first = focusable[0]; const last = focusable[focusable.length - 1];
  if (e.shiftKey) { if (document.activeElement === first) { e.preventDefault(); last.focus(); } }
  else { if (document.activeElement === last) { e.preventDefault(); first.focus(); } }
}

if (topUpBtn) topUpBtn.addEventListener('click', openTopupModal);
if (modalBackdrop) modalBackdrop.addEventListener('click', closeTopupModal);
if (topupCancel) topupCancel.addEventListener('click', closeTopupModal);

topupOptions.forEach(btn => btn.addEventListener('click', () => { topupOptions.forEach(b => b.classList.remove('active')); btn.classList.add('active'); if (topupCustomInput) topupCustomInput.value = ''; validateTopup(); }));
if (topupCustomInput) topupCustomInput.addEventListener('input', () => { topupOptions.forEach(b => b.classList.remove('active')); validateTopup(); });

if (topupConfirm) topupConfirm.addEventListener('click', () => {
  if (!validateTopup()) return;
  const active = topupOptions.find(b => b.classList.contains('active'));
  let amount = active ? parseFloat(active.dataset.amount) : parseFloat((topupCustomInput && topupCustomInput.value) || 0);
  amount = Math.max(0, parseFloat(amount.toFixed(2)));
  const maxAdd = +(50.00 - state.balance).toFixed(2);
  if (amount > maxAdd) { if (topupError) topupError.textContent = `Максимально можно пополнить: $${maxAdd.toFixed(2)}`; return; }
  state.balance = +(state.balance + amount).toFixed(2);
  saveBalance();
  updateUIStats(view);
  closeTopupModal();
});

export const NovaModal = { openTopupModal, closeTopupModal, validateTopup };
