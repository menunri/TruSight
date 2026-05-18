document.addEventListener('DOMContentLoaded', () => {
  const welcomeScreen = document.getElementById('welcome-screen');
  const dashboardScreen = document.getElementById('dashboard-screen');
  const chatbotScreen = document.getElementById('chatbot-screen');

  const getStartedBtn = document.getElementById('get-started-btn');
  const infoBtn = document.getElementById('settings-btn');
  const backBtn = document.getElementById('back-btn');
  const chatHint = document.getElementById('chat-hint');


  const screenBackgrounds = {
    'welcome-screen': 'linear-gradient(180deg, #c8e9ff, #b1c3ff)',
    'dashboard-screen': 'white',
    'chatbot-screen': '#e0f2fe'
  };

  
if (chatHint) {
  chatHint.addEventListener('click', () => {
    showScreen('chatbot-screen');   
    chatHint.classList.add('hidden'); 
  });
}


function showScreen(screenId) {
  [welcomeScreen, dashboardScreen, chatbotScreen].forEach(screen => {
    if (screen.id === screenId) {
      screen.classList.remove('hidden');
      screen.classList.add('flex');
    } else {
      screen.classList.add('hidden');
      screen.classList.remove('flex');
    }
  });
  document.body.style.background = screenBackgrounds[screenId];


  if (screenId === 'chatbot-screen') showWelcomeMessage();

  if (screenId === 'dashboard-screen' && chatHint) {
    chatHint.classList.remove('hidden');
    setTimeout(() => {
      chatHint.classList.add('hidden');
    }, 10000); 
  }
}
  showScreen('welcome-screen');
  getStartedBtn.addEventListener('click', () => showScreen('dashboard-screen'));
  infoBtn.addEventListener('click', () => showScreen('chatbot-screen'));
  backBtn.addEventListener('click', () => showScreen('dashboard-screen'));

  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('bg-[linear-gradient(90deg,#6427ff,#7429ff,#8544ff,#9d6afb)]', 'text-white'));
      tabBtns.forEach(b => b.classList.add('text-gray-600'));
      btn.classList.add('bg-[linear-gradient(90deg,#6427ff,#7429ff,#8544ff,#9d6afb)]', 'text-white');
      btn.classList.remove('text-gray-600');

      const tabId = btn.dataset.tab;
      tabContents.forEach(content => {
        if (content.id === `${tabId}-tab`) {
          content.classList.remove('hidden');
          content.classList.add('flex');
        } else {
          content.classList.add('hidden');
          content.classList.remove('flex');
        }
      });
    });
  });


  async function checkWithGemini(inputText, type = "text") {
    const API_KEY = "AIzaSyD7YXFsfxjqeEGKUPwG5QWD92hk6xBorEo";
    const endpoint = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";


    let systemPrompt = "";
    if (type === "Chat") {
      systemPrompt = `
      You are TruSight Assistant, a friendly cybersecurity chatbot that helps users stay safe online.
      You explain scams, phishing tactics, fake messages, and online fraud clearly and politely.
      - Be concise, warm, and clear.
      - Do not only answer "SAFE" or "SCAM".
      - Give helpful steps or examples if relevant.
      - Keep answers short (1–3 sentences).
      - Be language sensitive
      `;
    } else {
      systemPrompt = `
      You are a cybersecurity AI that detects phishing, scams, and fraud messages.
      Respond clearly with:
      - "SCAM" if it's suspicious or fraudulent, plus a short reason.
      - "SAFE" if it’s not suspicious.
      `;
    }

    const body = {
      model: "gemini-2.5-flash",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: inputText }
      ],
    };

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json", 
          "Authorization": `Bearer ${API_KEY}`,
        },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      return data?.choices?.[0]?.message?.content?.trim() || "No response from AI.";
    } catch {
      return "Error contacting AI.";
    }
  }


  function showResultBox(container, type, message) {
    container.classList.remove('hidden');
    container.className = 'mt-6 p-4 rounded-lg border text-sm';
    container.innerHTML = `<h3 class="font-bold mb-1">Analysis Result:</h3><p>${message}</p>`;
    if (type === 'loading') container.classList.add('bg-gray-50', 'border-gray-300');
    if (type === 'warning') container.classList.add('bg-yellow-100', 'border-yellow-300');
    if (type === 'scam') container.classList.add('bg-red-100', 'border-red-300');
    if (type === 'safe') container.classList.add('bg-green-100', 'border-green-300');
  }

  // === SMS ===
  const smsInput = document.getElementById('sms-input');
  const scanSmsBtn = document.getElementById('scan-sms-btn');
  const smsResult = document.getElementById('sms-result');

  async function handleSmsScan() {
    const msg = smsInput.value.trim();
    if (!msg) return showResultBox(smsResult, 'warning', 'Please enter a message to scan.');
    showResultBox(smsResult, 'loading', 'Analyzing with AI...');
    const res = await checkWithGemini(msg, "SMS");
    if (res.toUpperCase().includes("SCAM")) showResultBox(smsResult, 'scam', res);
    else showResultBox(smsResult, 'safe', res);
  }

  scanSmsBtn.addEventListener('click', handleSmsScan);
  smsInput.addEventListener('keypress', e => {
    if (e.key === 'Enter') handleSmsScan();
  });

  // === URL ===
  const urlInput = document.getElementById('url-input');
  const scanUrlBtn = document.getElementById('scan-url-btn');
  const urlResult = document.getElementById('url-result');

  async function handleUrlScan() {
    const url = urlInput.value.trim();
    if (!url) return showResultBox(urlResult, 'warning', 'Please enter a URL to scan.');
    showResultBox(urlResult, 'loading', 'Analyzing with AI...');
    const res = await checkWithGemini(url, "URL");
    if (res.toUpperCase().includes("SCAM")) showResultBox(urlResult, 'scam', res);
    else showResultBox(urlResult, 'safe', res);
  }

  scanUrlBtn.addEventListener('click', handleUrlScan);
  urlInput.addEventListener('keypress', e => {
    if (e.key === 'Enter') handleUrlScan();
  });

  // === Email ===
  const emailInput = document.querySelector('#email-tab textarea');
  const emailBtn = document.querySelector('#email-tab button');
  const emailResult = document.createElement('div');
  emailResult.className = "mt-6 p-4 rounded-lg hidden text-sm";
  document.querySelector('#email-tab').appendChild(emailResult);

  async function handleEmailScan() {
    const msg = emailInput.value.trim();
    if (!msg) return showResultBox(emailResult, 'warning', 'Please enter an email to scan.');
    showResultBox(emailResult, 'loading', 'Analyzing with AI...');
    const res = await checkWithGemini(msg, "Email");
    if (res.toUpperCase().includes("SCAM")) showResultBox(emailResult, 'scam', res);
    else showResultBox(emailResult, 'safe', res);
  }

  emailBtn.addEventListener('click', handleEmailScan);
  emailInput.addEventListener('keypress', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleEmailScan();
    }
  });

  // === Chatbot ===
  const chatInput = document.getElementById('chat-input');
  const chatSendBtn = document.getElementById('chat-send-btn');
  const chatBox = document.getElementById('chat-box');

  function addMessage(role, text, typing = false) {
    const msg = document.createElement('div');
    msg.className = role === 'user' ? 'text-right mb-2' : 'text-left mb-2';
    msg.innerHTML = `<div class="inline-block px-3 py-2  ${
      role === 'user' ? 'bg-[linear-gradient(90deg,#6427ff,#7429ff,#8544ff,#9d6afb)] rounded-bl-3xl rounded-t-3xl text-white' : 'border-2 border-solid border-indigo-400 text-gray-800 rounded-br-3xl rounded-t-3xl'
    } ${typing ? 'typing-dots' : ''}">${text}</div>`;
    chatBox.appendChild(msg);
    chatBox.scrollTop = chatBox.scrollHeight;
    return msg;
  }


  function showWelcomeMessage() {
    chatBox.innerHTML = ''; 
    addMessage('assistant', 'Hello! I’m TruSight Assistant. I can help you spot scams, understand phishing tricks, or give online safety tips. What would you like to know today?');
  }

  async function handleChatSend() {
    const q = chatInput.value.trim();
    if (!q) return;

    addMessage('user', q);
    chatInput.value = '';

    
    const typingMsg = addMessage('assistant', 'Typing...', true);
    

    const res = await checkWithGemini(q, "Chat");


    typingMsg.classList.remove('typing-dots');
    typingMsg.innerHTML = `<div class="inline-block px-3 py-2 rounded-br-3xl rounded-t-3xl border-2 border-solid border-indigo-400  text-gray-800">${res}</div>`;
  }

  chatSendBtn.addEventListener('click', handleChatSend);
  chatInput.addEventListener('keypress', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleChatSend();
    }
  });
});
