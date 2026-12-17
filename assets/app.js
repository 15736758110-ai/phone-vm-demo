const state = {
  activePage: 'chat',
  interactions: 0,
  messages: [
    { role: 'assistant', text: '欢迎进入phone agent。当前是浏览器本地原型，页面交互和环境信息来自浏览器；模型、权限与手机操控为原生接入占位。', time: nowTime() }
  ],
  models: [
    {
      name: 'qwen2.5-1.5b-instruct-q4_k_m.gguf',
      size: '约 1.04 GiB',
      quant: 'Q4_K_M',
      status: '待原生加载',
      source: '公开 GGUF 模型分发站；原型只展示清单，不在网页下载。'
    },
    {
      name: 'tiny-random-demo-q4.gguf',
      size: '约 96 MiB',
      quant: 'Q4 演示格式',
      status: '清单占位',
      source: '仅用于界面排版；不是可运行模型。'
    },
    {
      name: '备选小模型列表',
      size: '按设备内存选择',
      quant: 'q4_k_m / q5_k_m',
      status: '待原生适配',
      source: '后续由原生内核检查魔数头、体积上限与量化兼容性。'
    }
  ],
  logs: [
    { step: '01', tool: '页面导航', result: '成功', detail: '对话、模型、日志、设置四页切换演示。' },
    { step: '02', tool: '浏览器环境采集', result: '成功', detail: '读取屏幕尺寸、当前时间、交互计数等本地信息。' },
    { step: '03', tool: 'GGUF 内核接入位', result: '未接入', detail: '静态网页无法解包或执行 GGUF；需原生 App 内核。' },
    { step: '04', tool: '手机操控接入位', result: '未接入', detail: '无障碍、通讯录、麦克风等系统能力需原生权限与服务。' }
  ],
  settings: [
    { name: 'Agent 内核状态', detail: '原型占位：原生 AgentRunner 接通后显示步数、最近工具与解析结果。', status: '待接入' },
    { name: '无障碍服务', detail: '原型占位：真实连接状态由原生无障碍服务上报。', status: '待接入' },
    { name: '麦克风 / 语音识别', detail: '原型占位：网页沙箱不能替代系统语音识别服务。', status: '待接入' },
    { name: '通讯录授权', detail: '原型占位：联系人读取必须由原生 App 申请系统权限。', status: '待接入' },
    { name: '系统设置导航', detail: '原型占位：跳转系统设置需原生 Intent 或对应平台能力。', status: '待接入' }
  ]
};

function nowTime() {
  return new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
}

function init() {
  bindTabs();
  bindChat();
  renderRuntime();
  renderModels();
  renderLogs();
  renderSettings();
  renderChat();
}

function bindTabs() {
  document.querySelectorAll('.tab').forEach(btn => {
    btn.addEventListener('click', () => {
      switchPage(btn.dataset.target);
      incrementInteraction();
    });
  });
}

function switchPage(page) {
  state.activePage = page;
  document.querySelectorAll('.tab').forEach(btn => btn.classList.toggle('active', btn.dataset.target === page));
  document.querySelectorAll('.page').forEach(section => section.classList.toggle('active', section.dataset.page === page));
  if (page === 'chat') {
    const list = document.getElementById('chatList');
    if (list) list.scrollTop = list.scrollHeight;
  }
}

function bindChat() {
  const input = document.getElementById('chatInput');
  const send = document.getElementById('sendButton');
  send.addEventListener('click', () => sendMessage(input.value));
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter') sendMessage(input.value);
  });
  document.querySelectorAll('#quickCommands button').forEach(btn => {
    btn.addEventListener('click', () => sendMessage(btn.dataset.command));
  });
}

function sendMessage(text) {
  const value = text.trim();
  if (!value) return;
  state.messages.push({ role: 'user', text: value, time: nowTime() });
  state.messages.push({ role: 'assistant', text: replyFor(value), time: nowTime() });
  incrementInteraction();
  document.getElementById('chatInput').value = '';
  renderChat();
}

function replyFor(command) {
  incrementInteraction();
  if (command.includes('运行环境')) return '运行环境卡片位于设置页，展示浏览器本地采集的屏幕、时间、交互计数等信息；原生设备参数需后续 App 上报。';
  if (command.includes('模型')) return '模型页列出 GGUF 清单和量化占位；真实加载、解包与推理需要原生内核，网页原型不执行模型。';
  if (command.includes('日志')) return '日志页展示演示步骤、工具名和结果标记；真机系统日志需原生服务读取后接入。';
  if (command.includes('设置')) {
    switchPage('settings');
    return '已切换到设置页；Agent、权限和手机操控项均为原生接入占位。';
  }
  return '收到演示指令。当前网页原型只做界面反馈，不会执行手机操作或调用外部模型。';
}

function renderChat() {
  const list = document.getElementById('chatList');
  list.innerHTML = '';
  state.messages.forEach(msg => {
    const wrap = document.createElement('div');
    wrap.className = `message ${msg.role}`;
    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.textContent = msg.text;
    const time = document.createElement('time');
    time.textContent = msg.time;
    wrap.append(bubble, time);
    list.appendChild(wrap);
  });
  list.scrollTop = list.scrollHeight;
}

function renderRuntime() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const metrics = [
    { label: '屏幕尺寸', value: `${width} × ${height}` },
    { label: '当前页面', value: pageName(state.activePage) },
    { label: '交互次数', value: String(state.interactions) },
    { label: '本机时间', value: nowTime() }
  ];
  const grid = document.getElementById('runtimeGrid');
  grid.innerHTML = '';
  metrics.forEach(metric => {
    const node = document.createElement('div');
    node.className = 'metric';
    node.innerHTML = `<label>${metric.label}</label><strong>${metric.value}</strong>`;
    grid.appendChild(node);
  });
}

function renderModels() {
  const list = document.getElementById('modelList');
  list.innerHTML = '';
  state.models.forEach(model => {
    const item = document.createElement('article');
    item.className = 'list-item';
    item.innerHTML = `
      <div class="item-row">
        <div class="item-main">
          <strong>${model.name}</strong>
          <p>${model.source}</p>
        </div>
        <span class="badge warn">${model.status}</span>
      </div>
      <div class="meta"><span>体积：${model.size}</span><span>量化：${model.quant}</span></div>`;
    list.appendChild(item);
  });
}

function renderLogs() {
  const list = document.getElementById('logList');
  list.innerHTML = '';
  state.logs.forEach(entry => {
    const item = document.createElement('article');
    item.className = 'list-item';
    const badgeClass = entry.result === '成功' ? 'ok' : 'warn';
    item.innerHTML = `
      <div class="item-row">
        <div class="item-main">
          <strong>${entry.step} · ${entry.tool}</strong>
          <p>${entry.detail}</p>
        </div>
        <span class="badge ${badgeClass}">${entry.result}</span>
      </div>`;
    list.appendChild(item);
  });
}

function renderSettings() {
  const list = document.getElementById('settingsList');
  list.innerHTML = '';
  state.settings.forEach(setting => {
    const item = document.createElement('article');
    item.className = 'list-item';
    item.innerHTML = `
      <div class="item-row">
        <div class="item-main">
          <strong>${setting.name}</strong>
          <p>${setting.detail}</p>
        </div>
        <span class="badge warn">${setting.status}</span>
      </div>`;
    list.appendChild(item);
  });
}

function incrementInteraction() {
  state.interactions += 1;
  renderRuntime();
}

function pageName(page) {
  return { chat: '对话', model: '模型', log: '日志', settings: '设置' }[page] || page;
}

init();
