/* Core: shared controller helpers (stop, error rendering) - ES module */
import { state, saveBalance, resetCostDisplays } from './model.js';
import { NovaView as view } from './view.js';

function stopGeneration(manual = true) {
  if (!state.isGenerating) return;
  clearInterval(state.generationInterval);
  state.isGenerating = false;
  state.stoppedManually = manual;

  if (state.currentThinkingDiv) state.currentThinkingDiv.classList.add('hidden');
  if (view.sendBtn) view.sendBtn.classList.remove('hidden');
  if (view.stopBtn) view.stopBtn.classList.add('hidden');
  if (view.userInput) view.userInput.disabled = false;

  if (manual && state.currentStreamDiv) {
    try {
      state.currentStreamDiv.innerHTML += '<br><em style="color: var(--text-tertiary);">[Генерация остановлена пользователем]</em>';
    } catch (e) {}
  }

  state.currentBotMessageDiv = null;
  state.currentStreamDiv = null;
  state.currentThinkingDiv = null;
  resetCostDisplays(view);
  view.scrollToBottom();
}

function showErrorInBubble(bubble, streamDiv, thinkingDiv, message) {
  clearInterval(state.generationInterval);
  state.isGenerating = false;
  if (view.sendBtn) view.sendBtn.classList.remove('hidden');
  if (view.stopBtn) view.stopBtn.classList.add('hidden');
  if (view.userInput) view.userInput.disabled = false;

  if (thinkingDiv) thinkingDiv.classList.add('hidden');
  if (streamDiv) streamDiv.textContent = '';

  bubble.classList.add('error-bubble');
  let html = `<div style="margin-top:8px;">⚠️ ${message || 'Ошибка сети или сервера. Попробуйте ещё раз.'}</div>`;
  html += `<div style="margin-top:8px; display:flex; gap:8px;">`;
  html += `<button class="retry-btn" id="retryBtn">🔄 Повторить</button>`;
  if ((message || '').toLowerCase().includes('недостаточно')) {
    html += `<button class="retry-btn" id="topupInnerBtn">💳 Пополнить</button>`;
  }
  html += `</div>`;
  bubble.innerHTML += html;

  const retryBtn = bubble.querySelector('#retryBtn');
  if (retryBtn) {
    retryBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const row = bubble.closest('.message-row');
      if (row) row.remove();
      const lastUserMsg = Array.from(view.chatMessages.querySelectorAll('.message-row.user')).pop();
      if (lastUserMsg) {
        const text = lastUserMsg.querySelector('.bubble')?.textContent || '';
        if (text) {
          import('./generator.js').then(gen => { if (gen && gen.startGeneration) gen.startGeneration(text); }).catch(() => {});
        }
      }
    });
  }

  const topupInnerBtn = bubble.querySelector('#topupInnerBtn');
  if (topupInnerBtn) topupInnerBtn.addEventListener('click', (e) => { e.stopPropagation(); import('./modal.js').then(m => { if (m && m.openTopupModal) m.openTopupModal(); }).catch(() => {}); });

  state.currentBotMessageDiv = null;
  state.currentStreamDiv = null;
  state.currentThinkingDiv = null;
  resetCostDisplays(view);
  view.scrollToBottom();
}

export const NovaCore = { stopGeneration, showErrorInBubble };
