/* View: DOM elements and rendering helpers (ES module) */
const chatMessages = document.getElementById('chatMessages');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const stopBtn = document.getElementById('stopBtn');
const modeBtns = document.querySelectorAll('.mode-btn');
const balanceDisplay = document.getElementById('balanceDisplay');
const currentCostDisplay = document.getElementById('currentCostDisplay');
const totalSpentDisplay = document.getElementById('totalSpentDisplay');
const tokenLiveInfo = document.getElementById('tokenLiveInfo');
const totalTokensDisplay = document.getElementById('totalTokensDisplay');
const themeCheckbox = document.getElementById('themeCheckbox');
const statsSidebar = document.getElementById('statsSidebar');
const mobileStatsBtn = document.getElementById('mobileStatsBtn');
const inputWrapper = document.getElementById('inputWrapper');

function autoResize(textarea) {
  if (!textarea) return;
  textarea.style.height = 'auto';
  const max = Math.floor((window.innerHeight || 800) / 2);
  textarea.style.height = Math.min(textarea.scrollHeight, max) + 'px';
}

function scrollToBottom() {
  if (chatMessages) chatMessages.scrollTop = chatMessages.scrollHeight;
}

function escapeHtml(text) {
  if (!text) return '';
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
  return String(text).replace(/[&<>"]|'/g, m => map[m]);
}

function createUserMessage(text) {
  if (!chatMessages) return;
  const row = document.createElement('div');
  row.className = 'message-row user';
  row.innerHTML = `\n      <div class="avatar">👤</div>\n      <div class="bubble">${escapeHtml(text)}</div>\n    `;
  chatMessages.appendChild(row);
  scrollToBottom();
}

function createBotMessagePlaceholder() {
  if (!chatMessages) return { row: null, bubble: null, streamDiv: null, thinkingDiv: null };
  const row = document.createElement('div');
  row.className = 'message-row bot';
  row.innerHTML = `\n      <div class="avatar">✨</div>\n      <div class="bubble" id="activeBotBubble">\n        <div class="meta">??? режим</div>\n        <div class="thinking-indicator" id="thinkingIndicator">\n          <span>Думаю</span>\n          <div class="dot-pulse">\n            <span></span><span></span><span></span>\n          </div>\n        </div>\n        <div id="streamText"></div>\n      </div>\n    `;
  chatMessages.appendChild(row);
  const bubble = row.querySelector('#activeBotBubble');
  const streamDiv = row.querySelector('#streamText');
  const thinkingDiv = row.querySelector('#thinkingIndicator');
  return { row, bubble, streamDiv, thinkingDiv };
}

export const NovaView = {
  chatMessages,
  userInput,
  sendBtn,
  stopBtn,
  modeBtns,
  balanceDisplay,
  currentCostDisplay,
  totalSpentDisplay,
  tokenLiveInfo,
  totalTokensDisplay,
  themeCheckbox,
  statsSidebar,
  mobileStatsBtn,
  inputWrapper,
  autoResize,
  scrollToBottom,
  escapeHtml,
  createUserMessage,
  createBotMessagePlaceholder
};
