const scenes = [
  {
    image: 'assets/part-1-glasses-v2.png',
    question: '今天，要不要带伞？',
    columns: 2,
    branches: [
      { condition: '下雨', result: '带伞', accent: '#69d1c5' },
      { condition: '不下雨', result: '不带伞', accent: '#ffc760' }
    ]
  },
  {
    image: 'assets/part-2-v1.png',
    question: '哪里能看到更好的风景？',
    gallery: true,
    branches: [
      { condition: '晴天', result: '去公园', image: 'assets/place-park-v2.png', accent: '#ffc760' },
      { condition: '阴天', result: '去爬山', image: 'assets/place-mountain-v2.png', accent: '#8ccae6' },
      { condition: '雨天', result: '去老街和书店', image: 'assets/place-oldstreet-v2.png', accent: '#69d1c5' }
    ]
  },
  {
    image: 'assets/part-3-v1.png',
    question: '什么活动才是最合适的安排？',
    columns: 3,
    branches: [
      { condition: '大太阳', result: '电影院看电影', accent: '#ffad54' },
      { condition: '普通晴天', result: '公园散步看日落', accent: '#ffc760' },
      { condition: '阴天', result: '去爬山', accent: '#8ccae6' },
      { condition: '小雨', result: '老街和书店', accent: '#69d1c5' },
      { condition: '大雨', result: '不出门', accent: '#f1876f' }
    ]
  },
  {
    image: 'assets/part-4-v1.png',
    question: '同一个天气情景，为什么会有不同的情况？',
    summary: [
      { label: '要不要带伞', count: '2 种情况', note: '只考虑下雨或不下雨' },
      { label: '去哪里看风景', count: '3 种情况', note: '问题的角度发生改变' },
      { label: '安排什么活动', count: '5 种情况', note: '问题考虑得更加具体' }
    ]
  }
];

const theater = document.getElementById('theater');
const stage = document.querySelector('.stage');
const sceneBg = document.getElementById('sceneBg');
const question = document.getElementById('question');
const branchList = document.getElementById('branchList');
const summaryFlow = document.getElementById('summaryFlow');
const backButton = document.getElementById('backButton');
const nextButton = document.getElementById('nextButton');
const progressDots = document.getElementById('progressDots');

let activeScene = 0;
let changeTimer = null;
let sceneRevealed = false;

const preloadPaths = new Set();
scenes.forEach(scene => {
  preloadPaths.add(scene.image);
  scene.branches?.forEach(branch => branch.image && preloadPaths.add(branch.image));
});
preloadPaths.forEach(path => {
  const image = new Image();
  image.src = path;
});

progressDots.innerHTML = scenes.map((_, index) => `
  <button class="progress-dot${index === 0 ? ' is-active' : ''}" type="button"
    data-scene="${index}" aria-label="切换到第${index + 1}幕"></button>
`).join('');

function renderBranches(scene) {
  summaryFlow.hidden = true;
  branchList.style.setProperty('--columns', scene.columns || 3);

  branchList.innerHTML = scene.branches.map(branch => {
    if (branch.image) {
      return `
        <article class="visual-card" style="--card-accent:${branch.accent}">
          <img src="${branch.image}" alt="${branch.result}的像素风场景">
          <div class="visual-copy">
            <small>${branch.condition}</small>
            <strong>${branch.result}</strong>
          </div>
        </article>`;
    }

    return `
      <article class="branch-card" style="--card-accent:${branch.accent}">
        <span class="branch-condition">${branch.condition}</span>
        <strong class="branch-result">${branch.result}</strong>
      </article>`;
  }).join('');

  branchList.hidden = true;
  sceneRevealed = false;
}

function renderSummary(scene) {
  branchList.hidden = true;
  summaryFlow.hidden = false;
  sceneRevealed = true;
  summaryFlow.innerHTML = `
    ${scene.summary.map(step => `
      <article class="summary-step">
        <small>${step.label}</small>
        <strong>${step.count}</strong>
        <p>${step.note}</p>
      </article>
    `).join('')}
    <div class="code-bridge">
      <span>问题不同，需要的选择道路也不同</span>
      <code><em>if</em> → <em>else if</em> → <em>else</em></code>
    </div>`;
}

function revealScene() {
  const scene = scenes[activeScene];
  if (scene.summary || sceneRevealed) return false;

  branchList.hidden = false;
  sceneRevealed = true;
  nextButton.setAttribute('aria-label', '下一幕');
  return true;
}

function applyScene(index) {
  const scene = scenes[index];
  activeScene = index;
  sceneBg.style.backgroundImage = `url("${scene.image}")`;
  question.textContent = scene.question;

  theater.classList.toggle('has-gallery', Boolean(scene.gallery));
  theater.classList.toggle('is-summary', Boolean(scene.summary));
  backButton.disabled = index === 0;
  nextButton.setAttribute('aria-label', scene.summary ? '回到第一幕' : '揭晓当前情况');

  document.querySelectorAll('.progress-dot').forEach((dot, dotIndex) => {
    dot.classList.toggle('is-active', dotIndex === index);
    dot.setAttribute('aria-current', dotIndex === index ? 'step' : 'false');
  });

  if (scene.summary) renderSummary(scene);
  else renderBranches(scene);
  theater.classList.remove('is-changing');
}

function updateScene(index, immediate = false) {
  if (index < 0 || index >= scenes.length || index === activeScene && !immediate) return;
  window.clearTimeout(changeTimer);
  if (immediate) {
    applyScene(index);
    return;
  }
  theater.classList.add('is-changing');
  changeTimer = window.setTimeout(() => applyScene(index), 190);
}

backButton.addEventListener('click', () => updateScene(activeScene - 1));
nextButton.addEventListener('click', () => {
  if (revealScene()) return;
  updateScene(activeScene === scenes.length - 1 ? 0 : activeScene + 1);
});

stage.addEventListener('click', revealScene);

progressDots.addEventListener('click', event => {
  const dot = event.target.closest('[data-scene]');
  if (dot) updateScene(Number(dot.dataset.scene));
});

window.addEventListener('keydown', event => {
  if (event.key === ' ') {
    event.preventDefault();
    if (!revealScene()) updateScene(activeScene === scenes.length - 1 ? 0 : activeScene + 1);
  }
  if (event.key === 'ArrowRight' || event.key === 'PageDown') {
    event.preventDefault();
    if (!revealScene()) updateScene(activeScene === scenes.length - 1 ? 0 : activeScene + 1);
  }
  if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
    event.preventDefault();
    updateScene(activeScene - 1);
  }
  if (event.key === 'Home') updateScene(0);
  if (event.key === 'End') updateScene(scenes.length - 1);
});

applyScene(0);
