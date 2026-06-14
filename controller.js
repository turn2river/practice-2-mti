/* Controller init: wire small UI pieces and event handlers to modular components */
/* Controller init: wire small UI pieces and event handlers to modular components (ES module) */
import { state, updateUIStats, resetCostDisplays, saveBalance } from './model.js';
import { NovaView as view } from './view.js';
import { NovaCore as core } from './core.js';
import { startGeneration } from './generator.js';
import { NovaModal as modal } from './modal.js';

// theme toggle
if (view.themeCheckbox) {
  view.themeCheckbox.addEventListener('change', (e) => {
    document.documentElement.setAttribute('data-theme', e.target.checked ? 'dark' : 'light');
    const themeText = document.querySelector('.theme-toggle span');
    if (themeText) themeText.innerHTML = e.target.checked ? '🌙 Тёмная тема' : '☀️ Светлая тема';
  });
}

// modes
if (view.modeBtns && view.modeBtns.forEach) {
  view.modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      view.modeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.currentMode = btn.dataset.mode;
    });
  });
}

// mobile stats
if (view.mobileStatsBtn) view.mobileStatsBtn.addEventListener('click', () => view.statsSidebar.classList.toggle('open'));

// send/stop handlers
function handleSend() {
  const text = (view.userInput && view.userInput.value || '').trim();
  if (text === '' || state.isGenerating) return;
  // If there is a deferred charge from the previous request, try to apply it now
  if (state.pendingCharge && state.pendingCharge > 0) {
    if (state.balance >= state.pendingCharge) {
      // apply the pending charge
      state.balance = +(state.balance - state.pendingCharge).toFixed(2);
      state.totalSpent = +(state.totalSpent + state.pendingCharge).toFixed(2);
      state.totalTokens = +(state.totalTokens + (state.pendingTokens || 0));
      // clear pending
      state.pendingCharge = 0;
      state.pendingTokens = 0;
      saveBalance();
      updateUIStats(view);
    } else {
      // not enough balance to finalize previous request — ask user to top up first
      try { modal.openTopupModal(); } catch (e) {}
      return;
    }
  }
  // remove agent choices only when the user actually sends their request
  try { const choices = document.querySelectorAll('.agent-choices'); choices.forEach(c => c.remove()); } catch (e) {}
  // Clear previous request's live cost display now that user is sending a new request
  try { resetCostDisplays(view); } catch (e) {}
  if (view.userInput) view.userInput.value = '';
  if (view.autoResize) view.autoResize(view.userInput);
  startGeneration(text);
}

if (view.sendBtn) view.sendBtn.addEventListener('click', handleSend);
if (view.stopBtn) view.stopBtn.addEventListener('click', () => { if (core && core.stopGeneration) core.stopGeneration(true); });
if (view.userInput) {
  view.userInput.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } });
  // auto-resize while typing
  view.userInput.addEventListener('input', () => { if (view.autoResize) view.autoResize(view.userInput); });
  // initialize size
  if (view.autoResize) view.autoResize(view.userInput);
}

// (agent choices are removed only when user sends their request)

// init stats
updateUIStats(view);
resetCostDisplays(view);

export const NovaController = { startGeneration, stopGeneration: core.stopGeneration };
