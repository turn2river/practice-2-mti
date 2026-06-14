/* Model: application state and persistence (ES module) */
const state = {
  currentMode: 'ask', // ask, plan, agent
  balance: 15.00,
  totalSpent: 0.00,
  totalTokens: 0,
  isGenerating: false,
  generationInterval: null,
  currentBotMessageDiv: null,
  currentResponseText: '',
  stoppedManually: false,
  // оплату предыдущего запроса откладываем до следующей отправки
  pendingCharge: 0.00,
  pendingTokens: 0,
  // Стоимость за токен для разных режимов
  costPerToken: {
    ask: 0.002,
    plan: 0.005,
    agent: 0.01
  }
};

// Load saved balance
try {
  const saved = localStorage.getItem('novamind_balance');
  if (saved !== null && !isNaN(parseFloat(saved))) {
    state.balance = Math.min(50.00, parseFloat(saved));
  }
} catch (e) {
  // ignore localStorage errors
}

export function getCostPerToken() {
  return state.costPerToken[state.currentMode] || 0.002;
}

export function saveBalance() {
  try { localStorage.setItem('novamind_balance', state.balance.toFixed(2)); } catch (e) {}
}

export function resetCostDisplays(view) {
  if (!view) return;
  view.currentCostDisplay.textContent = `$0.00`;
  view.tokenLiveInfo.textContent = `0 токенов`;
}

export function updateUIStats(view) {
  if (!view) return;
  // balance display should show only the current balance
  view.balanceDisplay.textContent = `$${state.balance.toFixed(2)}`;
  // show pending charge in the current request cost display (do not
  // overwrite live streaming cost unless there is a pending charge)
  if (state.pendingCharge && state.pendingCharge > 0) {
    if (view.currentCostDisplay) view.currentCostDisplay.textContent = `$${state.pendingCharge.toFixed(2)}`;
  }
  view.totalSpentDisplay.textContent = `$${state.totalSpent.toFixed(2)}`;
  view.totalTokensDisplay.textContent = `${state.totalTokens} токенов`;
}

export { state };
