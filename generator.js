/* Generator: response generation and streaming */
/* Generator: response generation and streaming (ES module) */
import { state, getCostPerToken, saveBalance, updateUIStats, resetCostDisplays } from './model.js';
import { NovaView as view } from './view.js';
import { NovaCore as core } from './core.js';
import { NovaSentences as sentences } from './sentences.js';

function generateLoremIpsum(sentencesCount = 1) {
  const bases = (sentences && sentences.bases) ? sentences.bases : [];
  let result = '';
  for (let i = 0; i < sentencesCount; i++) result += bases[Math.floor(Math.random() * bases.length)] + '\n';
  return result;
}

function startGeneration(userText, opts = {}) {
  if (state.isGenerating) return;
  // special trigger
  if (userText.toLowerCase().trim() === 'error') {
    view.createUserMessage(userText);
    const { row, bubble, streamDiv, thinkingDiv } = view.createBotMessagePlaceholder();
    state.currentBotMessageDiv = bubble; state.currentStreamDiv = streamDiv; state.currentThinkingDiv = thinkingDiv; view.scrollToBottom();
    setTimeout(() => core.showErrorInBubble(bubble, streamDiv, thinkingDiv), 800);
    return;
  }

  view.createUserMessage(userText);

  // proceed to actual generation
  core.stopGeneration(false);
  state.stoppedManually = false; state.isGenerating = true;
  if (view.userInput) view.userInput.disabled = true; if (view.sendBtn) view.sendBtn.classList.add('hidden'); if (view.stopBtn) view.stopBtn.classList.remove('hidden');

  const { row, bubble, streamDiv, thinkingDiv } = view.createBotMessagePlaceholder();
  const meta = bubble && bubble.querySelector('.meta'); if (meta) meta.textContent = `${state.currentMode.toUpperCase()} режим`;
  state.currentBotMessageDiv = bubble; state.currentStreamDiv = streamDiv; state.currentThinkingDiv = thinkingDiv; view.scrollToBottom();

  let fullResponse = '';
  if (state.currentMode === 'ask') fullResponse = 'Вот ответ на ваш вопрос:\n\n' + generateLoremIpsum(5) + '\n\nНадеюсь, это поможет! Если нужны уточнения, спрашивайте.';
  else if (state.currentMode === 'plan') fullResponse = '📌 План действий:\n1. Анализ текущей ситуации\n2. Определение ключевых метрик\n3. Разработка дорожной карты\n4. Итеративное тестирование\n\n' + generateLoremIpsum(5);
  else if (state.currentMode === 'agent') fullResponse = '🤖 Автономный агент выполняет выбранное действие.\n\n' + generateLoremIpsum(10) + '\n\nЗадача выполнена успешно. Отчёт сформирован.';

  const costPerTok = getCostPerToken();
  try {
    const estimatedCharCount = (fullResponse || '').length;
    const estimatedTokens = Math.ceil(estimatedCharCount / 4);
    const estimatedCost = estimatedTokens * costPerTok;
    if (estimatedCost > state.balance) {
      // Do not zero the user's balance here — keep the current balance until
      // the user sends a new request. Just show the error and allow top-up.
      updateUIStats(view);
      core.showErrorInBubble(bubble, streamDiv, thinkingDiv, 'Недостаточно средств на балансе. Пополните баланс для продолжения.');
      return;
    }
  } catch (e) { console.warn('Estimate failed', e); }

  const words = fullResponse.split(' ');
  let currentIndex = 0; let currentTokens = 0;
  setTimeout(() => { try { if (thinkingDiv) thinkingDiv.classList.add('hidden'); } catch (e) {} }, 600);

  state.generationInterval = setInterval(() => {
    if (!state.isGenerating) { clearInterval(state.generationInterval); return; }
    if (currentIndex < words.length) {
      streamDiv.textContent = (streamDiv.textContent || '') + (currentIndex > 0 ? ' ' : '') + words[currentIndex];
      currentIndex++;
      const charCount = streamDiv.textContent.length;
      currentTokens = Math.ceil(charCount / 4);
      const currentCost = currentTokens * costPerTok;
      if (currentCost > state.balance) {
        // Don't zero the balance mid-stream — leave the balance as-is and
        // show an inline error so the user can top up. The actual charge
        // will be applied only when a request completes successfully.
        updateUIStats(view);
        core.showErrorInBubble(bubble, streamDiv, thinkingDiv, 'Недостаточно средств на балансе. Пополните баланс для продолжения.');
        return;
      }
      if (view.currentCostDisplay) view.currentCostDisplay.textContent = `$${currentCost.toFixed(2)}`;
      if (view.tokenLiveInfo) view.tokenLiveInfo.textContent = `${currentTokens} токенов`;
      view.scrollToBottom();
    } else {
      clearInterval(state.generationInterval);
      state.isGenerating = false;
      if (view.sendBtn) view.sendBtn.classList.remove('hidden');
      if (view.stopBtn) view.stopBtn.classList.add('hidden');
      if (view.userInput) view.userInput.disabled = false;
      try { if (thinkingDiv) thinkingDiv.classList.add('hidden'); } catch (e) {}

      const finalCost = currentTokens * costPerTok;
      // Defer charging: record a pending charge which will be applied only
      // when the user sends the next request. Do not modify `state.balance`
      // now — this prevents zeroing after generation completes.
      state.pendingCharge = +(finalCost).toFixed(2);
      state.pendingTokens = currentTokens;
      updateUIStats(view);

      // If in agent mode and this is NOT a forced generation from an action, present question + 3 action choices
      if (state.currentMode === 'agent' && !opts.forceGenerate) {
        try {
          const qpool = (sentences && sentences.agentQuestions) ? sentences.agentQuestions : [];
          const question = qpool.length ? qpool[Math.floor(Math.random() * qpool.length)] : 'Что вы хотите, чтобы агент сделал?';
          // append question as separate paragraph
          if (streamDiv) {
            streamDiv.textContent = (streamDiv.textContent || '') + '\n\n' + question;
          }

          // action options pool
          const actionsPool = [
            'Сформировать подробный план действий',
            'Составить краткий чеклист задач',
            'Подготовить краткий отчёт для менеджера',
            'Оценить риски и предложить mitigations',
            'Сформировать список необходимых данных',
            'Предложить MVP и критерии успеха',
            'Составить дорожную карту по этапам',
            'Подготовить список ответственных и ролей',
            'Оценить примерный бюджет и время',
            'Подготовить список критериев для тестирования'
          ];

          const chosen = [];
          const copy = actionsPool.slice();
          while (chosen.length < 3 && copy.length) {
            const idx = Math.floor(Math.random() * copy.length);
            chosen.push(copy.splice(idx,1)[0]);
          }

          // remove any existing choices first
          const existing = bubble.querySelectorAll('.agent-choices');
          existing.forEach(el => el.remove());

          const choicesDiv = document.createElement('div');
          choicesDiv.className = 'agent-choices';
          chosen.forEach(action => {
            const btn = document.createElement('button');
            btn.className = 'agent-action-btn';
            btn.textContent = action;
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              // If there's a pending charge from previous generation, apply it now
              if (state.pendingCharge && state.pendingCharge > 0) {
                if (state.balance >= state.pendingCharge) {
                  state.balance = +(state.balance - state.pendingCharge).toFixed(2);
                  state.totalSpent = +(state.totalSpent + state.pendingCharge).toFixed(2);
                  state.totalTokens = +(state.totalTokens + (state.pendingTokens || 0));
                  state.pendingCharge = 0;
                  state.pendingTokens = 0;
                  saveBalance();
                  updateUIStats(view);
                } else {
                  // Not enough funds to finalize previous request — prompt top-up
                  core.showErrorInBubble(bubble, streamDiv, thinkingDiv, 'Недостаточно средств на балансе. Пополните баланс для продолжения.');
                  return;
                }
              }
              // remove choices and clear previous live cost display, then start forced generation
              try { choicesDiv.remove(); } catch (ex) {}
              try { resetCostDisplays(view); } catch (ex) {}
              startGeneration(action, { forceGenerate: true });
            });
            choicesDiv.appendChild(btn);
          });
          bubble.appendChild(choicesDiv);
          view.scrollToBottom();
        } catch (e) { console.warn('Agent choices render failed', e); }
      }

      // Do NOT reset the live cost display here — keep `currentCostDisplay`
      // showing the final cost until the user sends the next request.
      state.currentBotMessageDiv = null;
      state.currentStreamDiv = null;
      state.currentThinkingDiv = null;
      view.scrollToBottom();
    }
  }, 50);
}

export { startGeneration, generateLoremIpsum };
