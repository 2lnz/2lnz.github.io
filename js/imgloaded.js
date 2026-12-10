// 首页一图流加载优化
/**
 * @description 实现medium的渐进加载背景的效果
 */
(function() {
  class ProgressiveLoad {
    constructor(smallSrc, largeSrc) {
      this.smallSrc = smallSrc;
      this.largeSrc = largeSrc;
      this.initTpl();
      this.container.addEventListener('animationend', () => {
        this.smallStage.style.display = 'none';
      }, {once: true});
    }

    initTpl() {
      this.container = document.createElement('div');
      this.smallStage = document.createElement('div');
      this.largeStage = document.createElement('div');
      this.smallImg = new Image();
      this.largeImg = new Image();
      this.container.className = 'pl-container';
      this.smallStage.className = 'pl-img pl-blur';
      this.largeStage.className = 'pl-img';
      this.container.appendChild(this.smallStage);
      this.container.appendChild(this.largeStage);
      this.smallImg.onload = this._onSmallLoaded.bind(this);
      this.largeImg.onload = this._onLargeLoaded.bind(this);
    }

    progressiveLoad() {
      this.smallImg.src = this.smallSrc;
      this.largeImg.src = this.largeSrc;
    }

    _onLargeLoaded() {
      this.largeStage.classList.add('pl-visible');
      this.largeStage.style.backgroundImage = `url('${this.largeSrc}')`;
    }

    _onSmallLoaded() {
      this.smallStage.classList.add('pl-visible');
      this.smallStage.style.backgroundImage = `url('${this.smallSrc}')`;
    }
  }

  const executeLoad = (config, target) => {
    console.log('执行渐进背景替换');
    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    const loader = new ProgressiveLoad(
      isMobile ? config.mobileSmallSrc : config.smallSrc,
      isMobile ? config.mobileLargeSrc : config.largeSrc
    );
    if (target.children[0]) {
      target.insertBefore(loader.container, target.children[0]);
    }
    loader.progressiveLoad();
  };

  // ===== 背景图随机池 =====
  const IMG_BASE = 'https://2lnzblogimages-1340522601.cos.ap-chengdu.myqcloud.com/images/';

  // 原有四张图：仍按「亮/暗 × 桌面/手机」各自的角色继续参与随机
  const ORIGIN = {
    lightDesktop: IMG_BASE + 'blogbg.jpg',            // 桌面 浅色
    lightMobile: IMG_BASE + '20250211134306.png',     // 手机 浅色
    darkDesktop: IMG_BASE + 'blogbg.jpg',             // 桌面 深色
    darkMobile: IMG_BASE + '20250211134824.png',      // 手机 深色
  };

  // 新增 bg0001~bg0015；bg0003.jpg 目前在 COS 上返回 404（其余均 200），
  // 补传后把下面这行 if 删掉就会自动纳入随机池
  const NEW_BG = [];
  for (let i = 1; i <= 15; i++) {
    if (i === 3) continue;
    NEW_BG.push(IMG_BASE + 'bg' + String(i).padStart(4, '0') + '.jpg');
  }

  // 每次刷新随机取一张：原图 + 新图同池，地位相同
  const pickBg = (origin) => {
    const pool = [origin].concat(NEW_BG);
    return pool[Math.floor(Math.random() * pool.length)];
  };

  // 同一槽位的小图与大图取同一张（小图仅作模糊占位）
  const ldconfig = (() => {
    const lightDesktop = pickBg(ORIGIN.lightDesktop);
    const lightMobile = pickBg(ORIGIN.lightMobile);
    const darkDesktop = pickBg(ORIGIN.darkDesktop);
    const darkMobile = pickBg(ORIGIN.darkMobile);
    return {
      light: {
        smallSrc: lightDesktop,
        largeSrc: lightDesktop,
        mobileSmallSrc: lightMobile,
        mobileLargeSrc: lightMobile,
        enableRoutes: ['/'],
      },
      dark: {
        smallSrc: darkDesktop,
        largeSrc: darkDesktop,
        mobileSmallSrc: darkMobile,
        mobileLargeSrc: darkMobile,
        enableRoutes: ['/'],
      },
    };
  })();

  // 便于确认是否真的换了图（看浏览器控制台，不产生额外请求）
  console.log('[bg] 池 ' + (NEW_BG.length + 1) + ' 张/位置 · 本次 浅色桌面 → ' +
    ldconfig.light.largeSrc + ' | 深色桌面 → ' + ldconfig.dark.largeSrc);

    const getCurrentTheme = () => {
      return document.documentElement.getAttribute('data-theme');
    }

    const onThemeChange = () => {
      const currentTheme = getCurrentTheme();
      const config = ldconfig[currentTheme];
      initProgressiveLoad(config);
      document.addEventListener("DOMContentLoaded", function() {
        initProgressiveLoad(config);
      });

      document.addEventListener("pjax:complete", function() {
        onPJAXComplete(config);
      });
    }

    let initTheme = getCurrentTheme();
    let initConfig = ldconfig[initTheme];
    initProgressiveLoad(initConfig);

  const observer = new MutationObserver(mutations => {
    mutations.forEach(mutation => {
      if (mutation.attributeName === "data-theme" && location.pathname === '/') {
        onThemeChange();
      }
    });
  });

  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"]
  });

  function initProgressiveLoad(config) {
    const container = document.querySelector('.pl-container');
    if (container) {
      container.remove();
    }
    const target = document.getElementById('page-header');
    if (target && target.classList.contains('full_page')) {
      executeLoad(config, target);
    }
  }

  function onPJAXComplete(config) {
    const target = document.getElementById('page-header');
    if (target && target.classList.contains('full_page')) {
      initProgressiveLoad(config);
    }
  }

})();