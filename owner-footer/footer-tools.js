(function () {
  'use strict';

  const CONTACT_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbzK7Sa0s3cAkJcjHngIQ2CajKPwJdch7VeAd90sQVOW64Ii_9ejikGhChLja4F-eeraXA/exec';

  const messages = {
    ko:{ contact:'문의하기', contactTitle:'문의하기', contactClose:'문의창 닫기', privacy:'개인정보 처리방침', terms:'이용 조건', moreTools:'도구 더보기', otherTools:'다른 도구', board:'칠판', boardTitle:'전자칠판을 새 탭에서 열기', arcade:'수학 게임 아케이드', march:'고1 3월 모의고사', graduation:'중학교 졸업시험', onlineWall:'온라인 담벼락', seating:'자리 바꾸기', classAssessment:'평가 도구', memo:'메모-착', presenter:'프리젠터-착', hot:'Hot', comingSoon:'공개 준비 중' },
    ja:{ contact:'お問い合わせ', contactTitle:'お問い合わせ', contactClose:'お問い合わせを閉じる', privacy:'プライバシーポリシー', terms:'利用条件', moreTools:'ほかのツール', otherTools:'ほかのツール', board:'黒板', boardTitle:'電子黒板を新しいタブで開く', arcade:'Math Game Arcade', march:'高校1年3月模試', graduation:'中学校卒業試験', onlineWall:'オンラインウォール', seating:'席替え', classAssessment:'評価ツール', memo:'メモ-着', presenter:'Presenter-Chak', hot:'Hot', comingSoon:'公開準備中' },
    'zh-Hans':{ contact:'联系我们', contactTitle:'联系我们', contactClose:'关闭联系窗口', privacy:'隐私政策', terms:'使用条款', moreTools:'更多工具', otherTools:'其他工具', board:'白板', boardTitle:'在新标签页打开电子白板', arcade:'Math Game Arcade', march:'高一3月模拟考试', graduation:'初中毕业考试', onlineWall:'在线留言墙', seating:'调整座位', classAssessment:'评价工具', memo:'备忘-贴', presenter:'Presenter-Chak', hot:'Hot', comingSoon:'准备公开中' },
    'zh-Hant':{ contact:'聯絡我們', contactTitle:'聯絡我們', contactClose:'關閉聯絡視窗', privacy:'隱私權政策', terms:'使用條件', moreTools:'更多工具', otherTools:'其他工具', board:'白板', boardTitle:'在新分頁開啟電子白板', arcade:'Math Game Arcade', march:'高一3月模擬考', graduation:'國中畢業考試', onlineWall:'線上發表牆', seating:'換座位', classAssessment:'評量工具', memo:'備忘-貼', presenter:'Presenter-Chak', hot:'Hot', comingSoon:'準備公開中' },
    en:{ copyrightName:'SunDong Park', contact:'Contact us', contactTitle:'Contact us', contactClose:'Close contact form', privacy:'Privacy Policy', terms:'Use and rights', moreTools:'More tools', otherTools:'Other tools', board:'Board', boardTitle:'Open the electronic whiteboard in a new tab', arcade:'Math Game Arcade', march:'March high-school exam', graduation:'Middle school graduation exam', onlineWall:'Online Wall', seating:'Seating chart', classAssessment:'Assessment tools', memo:'Memo-attach', presenter:'Presenter-Chak', hot:'Hot', comingSoon:'Coming soon' }
  };

  const FOOTER_TOOLS_URL = 'https://mathgamearcade.com/footer-tools.json';
  const FOOTER_TOOLS_ONLY = true;
  const FOOTER_TOOLS_CACHE_VERSION = "3ebeb4b07865" || 'unbundled';
  const FOOTER_TOOLS_CACHE_KEY = 'mathgamearcade.footer-tools.v1.' + FOOTER_TOOLS_CACHE_VERSION;
  const FOOTER_TOOLS_LOCALES = ['ko', 'ja', 'zh-Hans', 'zh-Hant', 'en'];
  const FOOTER_TOOLS_UI_KEYS = ['moreTools', 'otherTools', 'hot', 'comingSoon'];
  const FOOTER_TOOLS_STALE_MS = 60_000;
  const FOOTER_TOOLS_TIMEOUT_MS = 4_000;
  const BUNDLED_FOOTER_TOOLS = {"version":1,"ui":{"ko":{"moreTools":"도구 더보기","otherTools":"다른 도구","hot":"Hot","comingSoon":"공개 준비 중"},"ja":{"moreTools":"ほかのツール","otherTools":"ほかのツール","hot":"Hot","comingSoon":"公開準備中"},"zh-Hans":{"moreTools":"更多工具","otherTools":"其他工具","hot":"Hot","comingSoon":"准备公开中"},"zh-Hant":{"moreTools":"更多工具","otherTools":"其他工具","hot":"Hot","comingSoon":"準備公開中"},"en":{"moreTools":"More tools","otherTools":"Other tools","hot":"Hot","comingSoon":"Coming soon"}},"items":[{"type":"link","key":"arcade","href":"https://mathgamearcade.com/","labels":{"ko":"수학 게임 아케이드","ja":"Math Game Arcade","zh-Hans":"数学游戏街机","zh-Hant":"Math Game Arcade","en":"Math Game Arcade"}},{"type":"link","key":"goalssam","href":"https://myinfo.is/박선동","labels":{"ko":"제작자 소개","ja":"制作者紹介","zh-Hans":"制作者简介","zh-Hant":"製作者簡介","en":"About the creator"}},{"type":"link","key":"march","href":"https://exam.mathgamearcade.com/","labels":{"ko":"고1 3월 모의고사","ja":"高校1年3月模試","zh-Hans":"高一3月模拟考试","zh-Hant":"高一3月模擬考","en":"March high-school exam"},"hot":true},{"type":"link","key":"graduation","href":"https://graduation.mathgamearcade.com/","labels":{"ko":"중학교 졸업시험","ja":"中学校卒業試験","zh-Hans":"初中毕业考试","zh-Hant":"國中畢業考試","en":"Middle school graduation exam"}},{"type":"divider"},{"type":"link","key":"onlineWall","href":"https://mathgamearcade.com/tools/online-wall/?entry=footer","labels":{"ko":"온라인 담벼락","ja":"オンラインウォール","zh-Hans":"在线留言墙","zh-Hant":"線上發表牆","en":"Online Wall"}},{"type":"link","key":"classAssessment","href":"https://mathgamearcade.com/tools/class-assessment/?entry=footer","labels":{"ko":"평가 도구","ja":"評価ツール","zh-Hans":"评价工具","zh-Hant":"評量工具","en":"Assessment tools"}},{"type":"link","key":"seating","href":"https://mathgamearcade.com/tools/seating-chart/","labels":{"ko":"자리 바꾸기","ja":"席替え","zh-Hans":"调整座位","zh-Hant":"換座位","en":"Seating chart"}},{"type":"link","key":"fileSizer","href":"https://file-sizer-local.parksd1128.chatgpt.site/","labels":{"ko":"변환-착","ja":"변환-착","zh-Hans":"변환-착","zh-Hant":"변환-착","en":"변환-착"}},{"type":"divider"},{"type":"link","key":"memo","href":"https://memo-chak.pages.dev/guide/","labels":{"ko":"메모-착","ja":"メモ-着","zh-Hans":"备忘-贴","zh-Hant":"備忘-貼","en":"Memo-attach"},"hot":true},{"type":"link","key":"presenter","href":"https://presenter-chak.pages.dev/","labels":{"ko":"프리젠터-착","ja":"Presenter-Chak","zh-Hans":"Presenter-Chak","zh-Hant":"Presenter-Chak","en":"Presenter-Chak"},"hot":true},{"type":"link","key":"classroomShare","href":"https://classroom-share.pages.dev/about/","labels":{"ko":"교실 화면 공유","ja":"教室画面共有","zh-Hans":"课堂屏幕共享","zh-Hant":"教室螢幕分享","en":"Classroom Screen Share"}},{"type":"link","key":"kart","href":"https://kart.mathgamearcade.com/","labels":{"ko":"붕붕 카트 레이서","ja":"ブンブン・カートレーサー","zh-Hans":"嗡嗡卡丁车","zh-Hant":"嗡嗡卡丁車","en":"Bung Bung Kart Racer"},"hot":true}]} || null;
  let footerToolsManifest = readCachedFooterTools()
    || (isValidFooterToolsManifest(BUNDLED_FOOTER_TOOLS) ? BUNDLED_FOOTER_TOOLS : null);
  let footerToolsRequest = null;
  let footerToolsLastAttemptAt = 0;

  function footerToolsLocale() {
    const language = document.documentElement.lang || 'en';
    const locales = Object.keys(footerToolsManifest?.ui || {});
    const exact = locales.find(locale => locale.toLowerCase() === language.toLowerCase());
    if (exact) return exact;
    if (/^zh-hans/i.test(language)) {
      return locales.find(locale => /^zh-hans(?:-|$)/i.test(locale)) || 'zh-Hans';
    }
    if (/^zh/i.test(language)) {
      return locales.find(locale => /^zh-hant(?:-|$)/i.test(locale)) || 'zh-Hant';
    }
    const base = language.split('-')[0];
    return locales.find(locale => locale.toLowerCase() === base.toLowerCase())
      || (FOOTER_TOOLS_LOCALES.includes(base) ? base : 'en');
  }

  function copy() {
    return messages[footerToolsLocale()] || messages.en;
  }

  function isRecord(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  function hasExactKeys(value, expected) {
    return isRecord(value)
      && Object.keys(value).length === expected.length
      && expected.every(key => Object.prototype.hasOwnProperty.call(value, key));
  }

  function validLocaleKey(locale) {
    return typeof locale === 'string'
      && locale.length <= 35
      && /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(locale);
  }

  function hasRequiredLocaleKeys(value) {
    if (!isRecord(value)) return false;
    const locales = Object.keys(value);
    return FOOTER_TOOLS_LOCALES.every(locale => Object.prototype.hasOwnProperty.call(value, locale))
      && locales.every(validLocaleKey)
      && new Set(locales.map(locale => locale.toLowerCase())).size === locales.length;
  }

  function validLabels(labels) {
    return hasRequiredLocaleKeys(labels)
      && Object.keys(labels).every(locale => typeof labels[locale] === 'string'
        && labels[locale].trim().length > 0
        && labels[locale].length <= 120);
  }

  function isValidFooterToolsManifest(value) {
    if (!hasExactKeys(value, ['version', 'ui', 'items'])
      || value.version !== 1
      || !hasRequiredLocaleKeys(value.ui)
      || !Array.isArray(value.items)
      || value.items.length === 0
      || value.items.length > 40) return false;

    if (!Object.keys(value.ui).every(locale => hasExactKeys(value.ui[locale], FOOTER_TOOLS_UI_KEYS)
      && FOOTER_TOOLS_UI_KEYS.every(key => typeof value.ui[locale][key] === 'string'
        && value.ui[locale][key].trim().length > 0
        && value.ui[locale][key].length <= 120))) return false;

    const keys = new Set();
    for (const item of value.items) {
      if (!isRecord(item) || typeof item.type !== 'string') return false;
      if (item.type === 'divider' || item.type === 'spacer') {
        if (!hasExactKeys(item, ['type'])) return false;
        continue;
      }

      if (!['link', 'pending'].includes(item.type)
        || typeof item.key !== 'string'
        || !/^[a-z][a-zA-Z0-9]*$/.test(item.key)
        || keys.has(item.key)
        || !validLabels(item.labels)) return false;
      keys.add(item.key);

      if (item.type === 'link') {
        const expected = item.hot === undefined
          ? ['type', 'key', 'href', 'labels']
          : ['type', 'key', 'href', 'labels', 'hot'];
        if (!hasExactKeys(item, expected)
          || (item.hot !== undefined && typeof item.hot !== 'boolean')
          || typeof item.href !== 'string'
          || /[\u0000-\u0020]/.test(item.href)) return false;
        try {
          const url = new URL(item.href);
          if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) return false;
        } catch (_) {
          return false;
        }
        continue;
      }

      if (!hasExactKeys(item, ['type', 'key', 'labels'])) return false;
    }

    return true;
  }

  function readCachedFooterTools() {
    try {
      const cached = JSON.parse(localStorage.getItem(FOOTER_TOOLS_CACHE_KEY) || 'null');
      return isValidFooterToolsManifest(cached) ? cached : null;
    } catch (_) {
      return null;
    }
  }

  function saveCachedFooterTools(manifest) {
    try { localStorage.setItem(FOOTER_TOOLS_CACHE_KEY, JSON.stringify(manifest)); } catch (_) {}
  }

  function renderFooterTools(panel, manifest, state = 'ready') {
    const newTab = panel.hasAttribute('data-footer-tools-new-tab');
    const focused = panel.contains(document.activeElement)
      ? document.activeElement.closest('[data-footer-tools-key]')?.dataset.footerToolsKey
      : null;
    const items = manifest
      ? manifest.items.map(item => {
        if (item.type === 'divider') return divider();
        if (item.type === 'spacer') return emptyItem();
        if (item.type === 'pending') return pendingItem(item.key);
        return linkItem(item, newTab);
      })
      : [linkItem({ key:'arcade', href:'https://mathgamearcade.com/' }, newTab)];
    panel.replaceChildren(...items);
    panel.dataset.footerToolsState = state;
    panel.classList.remove('footer-tools-status');
    panel.removeAttribute('aria-busy');
    if (focused) {
      const next = [...panel.querySelectorAll('[data-footer-tools-key]')]
        .find(element => element.dataset.footerToolsKey === focused);
      (next || panel.closest('details')?.querySelector(':scope > summary'))?.focus({ preventScroll:true });
    }
    if (FOOTER_TOOLS_ONLY) translateFooterTools();
    else translate();
  }

  function refreshFooterTools(force = false) {
    const now = Date.now();
    if (footerToolsRequest) return footerToolsRequest;
    if (!force && footerToolsLastAttemptAt && now - footerToolsLastAttemptAt < FOOTER_TOOLS_STALE_MS) {
      return Promise.resolve(footerToolsManifest);
    }

    footerToolsLastAttemptAt = now;
    footerToolsRequest = (async () => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), FOOTER_TOOLS_TIMEOUT_MS);
      try {
        const response = await fetch(FOOTER_TOOLS_URL, {
          mode:'cors', credentials:'omit', cache:'no-store', signal:controller.signal
        });
        if (!response.ok) return footerToolsManifest;
        const manifest = await response.json();
        if (!isValidFooterToolsManifest(manifest)) return footerToolsManifest;
        footerToolsManifest = manifest;
        saveCachedFooterTools(manifest);
        document.querySelectorAll('[data-footer-tools-panel]').forEach(panel => renderFooterTools(panel, manifest));
        return manifest;
      } catch (_) {
        return footerToolsManifest;
      } finally {
        clearTimeout(timeout);
        footerToolsRequest = null;
      }
    })();
    return footerToolsRequest;
  }

  function pendingItem(key) {
    const button = document.createElement('button');
    button.className = 'footer-tools-pending';
    button.type = 'button';
    button.dataset.footerToolsKey = key;
    const label = document.createElement('span');
    label.dataset.footerToolsLabel = '';
    const tooltip = document.createElement('span');
    tooltip.className = 'footer-tools-tooltip';
    tooltip.dataset.footerToolsTooltip = '';
    button.append(label, tooltip);
    return button;
  }

  function divider() {
    const element = document.createElement('span');
    element.className = 'footer-tools-divider';
    element.setAttribute('aria-hidden', 'true');
    return element;
  }

  function emptyItem() {
    const element = document.createElement('span');
    element.setAttribute('aria-hidden', 'true');
    return element;
  }

  function linkItem(item, newTab) {
    const link = document.createElement('a');
    link.className = 'footer-tools-link';
    link.href = (!FOOTER_TOOLS_ONLY && window.MathArchiveNavigation?.linkHref(item.href)) || item.href;
    if (newTab) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.referrerPolicy = 'no-referrer';
    }
    link.dataset.footerToolsKey = item.key;
    const label = document.createElement('span');
    label.dataset.footerToolsLabel = '';
    link.append(label);
    let badgeType = item.hot ? 'hot' : '';
    if (item.key === 'arcade') badgeType = 'main';
    else if (item.key === 'classroomShare') badgeType = 'best';

    if (badgeType) {
      const badge = document.createElement('span');
      link.classList.add(`footer-tools-link-${badgeType}`);
      badge.className = `footer-tools-${badgeType}`;
      if (badgeType === 'hot') badge.dataset.footerToolsHot = '';
      else badge.textContent = badgeType.toUpperCase();
      badge.setAttribute('aria-hidden', 'true');
      link.append(badge);
    }
    return link;
  }

  function alignPopover(panel) {
    if (!window.matchMedia('(max-width: 640px)').matches) {
      panel.style.boxSizing = '';
      panel.style.position = '';
      panel.style.left = '';
      panel.style.right = '';
      panel.style.bottom = '';
      panel.style.width = '';
      panel.style.maxWidth = '';
      panel.style.transform = '';
      if (FOOTER_TOOLS_ONLY) {
        const overflow = panel.getBoundingClientRect().right - window.innerWidth + 12;
        if (overflow > 0) panel.style.left = '-' + overflow + 'px';
      }
      return;
    }

    const summary = panel.closest('details')?.querySelector(':scope > summary');
    const summaryTop = summary?.getBoundingClientRect().top ?? panel.getBoundingClientRect().bottom;
    panel.style.boxSizing = 'border-box';
    panel.style.position = 'fixed';
    panel.style.left = '50%';
    panel.style.right = 'auto';
    panel.style.bottom = `${Math.min(window.innerHeight - 12, Math.max(12, window.innerHeight - summaryTop + 10))}px`;
    panel.style.width = 'calc(100vw - 24px)';
    panel.style.maxWidth = '300px';
    panel.style.transform = 'translateX(-50%)';
  }

  function rememberScrollPosition(menu) {
    menu.dataset.footerToolsScrollLeft = String(window.scrollX);
    menu.dataset.footerToolsScrollTop = String(window.scrollY);
  }

  function restoreScrollPosition(menu) {
    const left = Number(menu.dataset.footerToolsScrollLeft);
    const top = Number(menu.dataset.footerToolsScrollTop);
    if (!Number.isFinite(left) || !Number.isFinite(top)) return;
    window.scrollTo(left, top);
    requestAnimationFrame(() => window.scrollTo(left, top));
  }

  function closeOtherFooterToolMenus(event) {
    document.querySelectorAll('details.footer-tools-menu[open], details.footer-tool-menu[open]').forEach(menu => {
      if (!menu.contains(event.target)) menu.open = false;
    });
  }

  const contactCopy = {
    ko: {
      mail:'메일 문의', mailHint:'한 번만 문의할 때 추천', kakao:'카톡 오픈채팅방', kakaoHint:'이어서 이야기를 나눌 때 추천',
      category:'문의 종류', question:'간단한 질문', bug:'오류 제보', feature:'기능 제안', material:'학습 자료 요청', rights:'권리 침해 신고', other:'기타',
      message:'문의 내용 (필수)', contact:'답변 받을 연락처 (선택)', name:'이름 (선택)', attachment:'이미지 첨부', limit:'선택 · 1장 · 최대 5MB', remove:'삭제',
      privacy:'글이나 이미지에 학생 이름·학번·학교명을 넣지 말아 주세요. 연락처는 문의 확인과 답변에만 사용합니다.',
      send:'문의 보내기', sending:'보내는 중…', sent:'문의가 접수되었습니다.', empty:'문의 내용을 입력해 주세요.',
      badImage:'JPEG, PNG, GIF, WebP 또는 HEIC/HEIF 이미지를 5MB 이하로 첨부해 주세요.',
      unavailable:'메일 양식에 바로 연결할 수 없습니다.', fallback:'기존 메일 양식 열기',
      failed:'접수를 확인하지 못했습니다. 잠시 후 다시 시도해 주세요.'
    },
    ja: {
      mail:'メールで問い合わせ', mailHint:'一度だけ問い合わせたいときに', kakao:'Kakaoオープンチャット', kakaoHint:'やり取りを続けたいときに',
      category:'お問い合わせの種類', question:'質問', bug:'不具合の報告', feature:'機能の提案', material:'学習資料のリクエスト', rights:'権利侵害の報告', other:'その他',
      message:'お問い合わせ内容（必須）', contact:'返信先（任意）', name:'お名前（任意）', attachment:'画像を添付', limit:'任意・1枚・最大5MB', remove:'削除',
      privacy:'本文や画像に生徒の氏名・学籍番号・学校名を含めないでください。返信先はお問い合わせの確認と返信にのみ使用します。',
      send:'送信する', sending:'送信中…', sent:'お問い合わせを受け付けました。', empty:'お問い合わせ内容を入力してください。',
      badImage:'5MB以下のJPEG、PNG、GIF、WebP、HEICまたはHEIF画像を添付してください。',
      unavailable:'メールフォームに接続できません。', fallback:'従来のメールフォームを開く',
      failed:'受付を確認できませんでした。しばらくしてから再度お試しください。'
    },
    'zh-Hans': {
      mail:'邮件咨询', mailHint:'适合单次咨询', kakao:'Kakao 开放聊天室', kakaoHint:'适合后续交流',
      category:'咨询类型', question:'一般问题', bug:'报告故障', feature:'功能建议', material:'申请学习资料', rights:'举报侵权', other:'其他',
      message:'咨询内容（必填）', contact:'回复联系方式（选填）', name:'姓名（选填）', attachment:'附加图片', limit:'选填 · 1 张 · 最大 5 MB', remove:'删除',
      privacy:'请勿在文字或图片中填写学生姓名、学号或学校名称。联系方式仅用于确认和回复咨询。',
      send:'发送咨询', sending:'发送中…', sent:'已收到您的咨询。', empty:'请输入咨询内容。',
      badImage:'请附加不超过 5 MB 的 JPEG、PNG、GIF、WebP 或 HEIC/HEIF 图片。',
      unavailable:'暂时无法连接邮件表单。', fallback:'打开原邮件表单', failed:'无法确认是否收件。请稍后重试。'
    },
    'zh-Hant': {
      mail:'郵件洽詢', mailHint:'適合單次洽詢', kakao:'Kakao 開放聊天室', kakaoHint:'適合後續交流',
      category:'洽詢類型', question:'一般問題', bug:'回報錯誤', feature:'功能建議', material:'申請學習資料', rights:'檢舉侵權', other:'其他',
      message:'洽詢內容（必填）', contact:'回覆聯絡方式（選填）', name:'姓名（選填）', attachment:'附加圖片', limit:'選填 · 1 張 · 最大 5 MB', remove:'刪除',
      privacy:'請勿在文字或圖片中填寫學生姓名、學號或學校名稱。聯絡方式僅用於確認與回覆洽詢。',
      send:'送出洽詢', sending:'傳送中…', sent:'已收到您的洽詢。', empty:'請輸入洽詢內容。',
      badImage:'請附加不超過 5 MB 的 JPEG、PNG、GIF、WebP 或 HEIC/HEIF 圖片。',
      unavailable:'暫時無法連接郵件表單。', fallback:'開啟原郵件表單', failed:'無法確認是否收件。請稍後再試。'
    },
    en: {
      mail:'Email inquiry', mailHint:'Best for a one-time inquiry', kakao:'Kakao Open Chat', kakaoHint:'Best for an ongoing conversation',
      category:'Inquiry type', question:'General question', bug:'Report a bug', feature:'Suggest a feature', material:'Request learning materials', rights:'Report a rights violation', other:'Other',
      message:'Message (required)', contact:'Reply contact (optional)', name:'Name (optional)', attachment:'Attach an image', limit:'Optional · 1 image · Up to 5 MB', remove:'Remove',
      privacy:'Please keep student names, student IDs and school names out of your message and image. We use your contact details only to follow up on your inquiry.',
      send:'Send inquiry', sending:'Sending…', sent:'Your inquiry was received.', empty:'Enter a message.',
      badImage:'Attach a JPEG, PNG, GIF, WebP or HEIC/HEIF image up to 5 MB.',
      unavailable:'The email form could not connect.', fallback:'Open the previous email form', failed:'We could not confirm receipt. Please try again later.'
    }
  };
  const KAKAO_CONTACT_URL = 'https://open.kakao.com/o/gH8Zlk0i';
  const CONTACT_API_PATH = '/api/contact-inquiry';
  const CONTACT_USE_LOCAL_API = true;
  const CONTACT_ATTACHMENT_LIMIT = 5 * 1024 * 1024;
  const CONTACT_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/heic', 'image/heif'];
  const CONTACT_CATEGORIES = ['question', 'bug', 'feature', 'material', 'rights', 'other'];

  function contactText() {
    return contactCopy[document.documentElement.lang] || contactCopy.en;
  }

  function contactSource() {
    return location.origin + location.pathname;
  }

  function legacyContactUrl() {
    const url = new URL(CONTACT_WEB_APP_URL);
    url.searchParams.set('source', contactSource());
    url.searchParams.set('lang', document.documentElement.lang || 'en');
    return url.href;
  }

  function contactApiUrl() {
    const local = CONTACT_USE_LOCAL_API && /^(localhost|127\.0\.0\.1|(?:www\.)?mathgamearcade\.com)$/.test(location.hostname);
    return local ? CONTACT_API_PATH : 'https://mathgamearcade.com' + CONTACT_API_PATH;
  }

  function contactClientToken() {
    const key = 'mathgamearcade.contact.client';
    const token = window.crypto?.randomUUID?.() || Date.now() + '-' + Math.random().toString(36).slice(2);
    try {
      const saved = localStorage.getItem(key);
      if (saved) return saved;
      localStorage.setItem(key, token);
    } catch (_) { /* Storage can be blocked in embeds. */ }
    return token;
  }

  function createContactDialog() {
    const existing = document.querySelector('[data-contact-dialog]');
    if (existing) return existing;

    const dialog = document.createElement('dialog');
    dialog.className = 'contact-dialog';
    dialog.dataset.contactDialog = '';
    dialog.setAttribute('aria-labelledby', 'contact-dialog-title');
    dialog.innerHTML = [
      '<div class="contact-dialog-header">',
        '<div class="contact-dialog-heading">',
          '<span class="contact-dialog-icon" aria-hidden="true">💬</span>',
          '<strong id="contact-dialog-title" data-contact-dialog-title></strong>',
        '</div>',
        '<button class="contact-dialog-close" type="button" data-contact-dialog-close>×</button>',
      '</div>',
      '<div class="contact-dialog-channels">',
        '<div class="contact-dialog-tabs" role="tablist" aria-labelledby="contact-dialog-title">',
          '<button id="contact-mail-tab" type="button" role="tab" aria-controls="contact-mail-panel" aria-describedby="contact-mail-recommendation" data-contact-channel="mail" data-contact-label="mail"></button>',
          '<button id="contact-kakao-tab" type="button" role="tab" aria-controls="contact-kakao-panel" aria-describedby="contact-kakao-recommendation" data-contact-channel="kakao" data-contact-label="kakao"></button>',
        '</div>',
        '<div class="contact-dialog-recommendations">',
          '<p id="contact-mail-recommendation" data-contact-label="mailHint"></p>',
          '<p id="contact-kakao-recommendation" data-contact-label="kakaoHint"></p>',
        '</div>',
      '</div>',
      '<div class="contact-dialog-body">',
        '<div id="contact-mail-panel" role="tabpanel" aria-labelledby="contact-mail-tab">',
          '<form class="contact-dialog-form">',
            '<label><span data-contact-label="category"></span><select name="category" required></select></label>',
            '<label><span class="contact-field-heading"><span data-contact-label="message"></span><span class="contact-dialog-hint" data-contact-count aria-hidden="true"></span></span>',
              '<textarea name="message" rows="4" maxlength="2000" required aria-describedby="contact-privacy-note"></textarea></label>',
            '<div class="contact-dialog-pair">',
              '<label><span data-contact-label="contact"></span><input name="contact" type="text" maxlength="120" autocomplete="off"></label>',
              '<label><span data-contact-label="name"></span><input name="name" type="text" maxlength="60" autocomplete="name"></label>',
            '</div>',
            '<input name="website" type="hidden">',
            '<div class="contact-dialog-attachment">',
              '<button class="contact-secondary-button" type="button" data-contact-attach data-contact-label="attachment" aria-describedby="contact-attachment-limit"></button>',
              '<input name="attachment" type="file" aria-labelledby="contact-attachment-limit" hidden>',
              '<span id="contact-attachment-limit" class="contact-dialog-hint" data-contact-label="limit"></span>',
              '<div class="contact-dialog-file" hidden><span data-contact-file-name></span><button class="contact-secondary-button" type="button" data-contact-remove data-contact-label="remove"></button></div>',
            '</div>',
            '<p id="contact-privacy-note" class="contact-dialog-privacy" data-contact-label="privacy"></p>',
            '<div class="contact-dialog-actions"><button class="contact-primary-button" type="submit" data-contact-label="send"></button></div>',
            '<p id="contact-form-status" class="contact-dialog-status" role="status" aria-live="polite"></p>',
            '<a class="contact-secondary-button" data-contact-fallback data-contact-label="fallback" target="_blank" rel="noopener noreferrer" hidden></a>',
          '</form>',
        '</div>',
        '<div id="contact-kakao-panel" class="contact-kakao-panel" role="tabpanel" aria-labelledby="contact-kakao-tab" hidden>',
          '<a class="contact-primary-button" data-contact-kakao data-contact-label="kakao" target="_blank" rel="noopener noreferrer"></a>',
        '</div>',
      '</div>'
    ].join('');

    const header = dialog.querySelector('.contact-dialog-header');
    const close = dialog.querySelector('[data-contact-dialog-close]');
    const tabs = [...dialog.querySelectorAll('[role="tab"]')];
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => contactOpener?.focus({ preventScroll:true }));
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !dialog.matches(':modal')) {
        event.preventDefault();
        dialog.close();
      }
    });
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => selectContactChannel(dialog, tab.dataset.contactChannel, true));
      tab.addEventListener('keydown', event => {
        const next = { ArrowLeft:1 - index, ArrowRight:1 - index, Home:0, End:1 }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        selectContactChannel(dialog, tabs[next].dataset.contactChannel, true);
      });
    });

    const form = dialog.querySelector('form');
    for (const category of CONTACT_CATEGORIES) {
      const option = document.createElement('option');
      option.value = category;
      option.dataset.contactLabel = category;
      form.elements.category.append(option);
    }
    form.elements.attachment.accept = CONTACT_IMAGE_TYPES.join(',') + ',.heic,.heif';
    dialog.querySelector('[data-contact-kakao]').href = KAKAO_CONTACT_URL;
    installContactForm(form);

    document.body.append(dialog);
    translateContactDialog(dialog);
    installContactDrag(dialog, header);
    return dialog;
  }

  function setContactStatus(form, key) {
    if (key) form.dataset.contactStatus = key;
    else delete form.dataset.contactStatus;
    form.querySelector('.contact-dialog-status').textContent = key ? contactText()[key] : '';
    form.querySelector('[data-contact-fallback]').hidden = key !== 'unavailable';
  }

  function updateContactCount(form) {
    const formatter = new Intl.NumberFormat(document.documentElement.lang || 'en');
    form.querySelector('[data-contact-count]').textContent =
      formatter.format(form.elements.message.value.length) + ' / ' + formatter.format(form.elements.message.maxLength);
  }

  function translateContactDialog(dialog) {
    const ui = contactText();
    dialog.querySelector('[data-contact-dialog-title]').textContent = copy().contactTitle;
    dialog.querySelector('[data-contact-dialog-close]').setAttribute('aria-label', copy().contactClose);
    dialog.querySelectorAll('[data-contact-label]').forEach(element => {
      element.textContent = ui[element.dataset.contactLabel];
    });
    const form = dialog.querySelector('form');
    setContactStatus(form, form.dataset.contactStatus);
    updateContactCount(form);
  }

  function selectContactChannel(dialog, channel, focus) {
    for (const tab of dialog.querySelectorAll('[role="tab"]')) {
      const selected = tab.dataset.contactChannel === channel;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      dialog.querySelector('#' + tab.getAttribute('aria-controls')).hidden = !selected;
      if (selected && focus) tab.focus();
    }
  }

  function updateContactAttachment(form) {
    const input = form.elements.attachment;
    const file = input.files[0];
    const name = form.querySelector('[data-contact-file-name]');
    name.textContent = file?.name || '';
    name.parentElement.hidden = !file;
  }

  function contactImageType(file) {
    if (file.type) return file.type;
    if (/\.heic$/i.test(file.name)) return 'image/heic';
    if (/\.heif$/i.test(file.name)) return 'image/heif';
    return '';
  }

  function encodeContactImage(file) {
    if (!file) return Promise.resolve(null);
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.addEventListener('error', reject, { once:true });
      reader.addEventListener('load', () => resolve({
        name:file.name,
        type:contactImageType(file),
        base64:String(reader.result).split(',')[1]
      }), { once:true });
      reader.readAsDataURL(file);
    });
  }

  function installContactForm(form) {
    const fileInput = form.elements.attachment;
    const attach = form.querySelector('[data-contact-attach]');
    const submit = form.querySelector('[type="submit"]');
    const fields = form.querySelectorAll('input, select, textarea, button');
    let submitting = false;
    const clientToken = contactClientToken();
    updateContactCount(form);
    form.elements.message.addEventListener('input', () => {
      updateContactCount(form);
      if (form.dataset.contactStatus === 'empty') setContactStatus(form, '');
    });
    attach.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', () => {
      const file = fileInput.files[0];
      if (file && (!file.size || file.size > CONTACT_ATTACHMENT_LIMIT || !CONTACT_IMAGE_TYPES.includes(contactImageType(file)))) {
        fileInput.value = '';
        setContactStatus(form, 'badImage');
      } else {
        setContactStatus(form, '');
      }
      updateContactAttachment(form);
    });
    form.querySelector('[data-contact-remove]').addEventListener('click', () => {
      fileInput.value = '';
      updateContactAttachment(form);
      attach.focus();
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (submitting) return;
      const data = Object.fromEntries(new FormData(form));
      if (!data.message.trim()) {
        setContactStatus(form, 'empty');
        form.elements.message.focus();
        return;
      }

      submitting = true;
      fields.forEach(field => { field.disabled = true; });
      submit.dataset.contactLabel = 'sending';
      submit.textContent = contactText().sending;
      setContactStatus(form, '');
      try {
        data.attachment = await encodeContactImage(fileInput.files[0]);
        data.clientToken = clientToken;
        data.sourcePage = contactSource();
        const response = await fetch(contactApiUrl(), {
          method:'POST',
          credentials:'omit',
          headers:{ 'Content-Type':'application/json' },
          body:JSON.stringify(data)
        });
        const result = await response.json().catch(() => null);
        if (response.ok && result?.success === true) {
          form.reset();
          updateContactAttachment(form);
          updateContactCount(form);
          setContactStatus(form, 'sent');
        } else if (response.status === 404 || (response.status === 503 && result?.unavailable)) {
          form.querySelector('[data-contact-fallback]').href = legacyContactUrl();
          setContactStatus(form, 'unavailable');
        } else {
          setContactStatus(form, 'failed');
        }
      } catch (_) {
        setContactStatus(form, 'failed');
      } finally {
        submitting = false;
        fields.forEach(field => { field.disabled = false; });
        submit.dataset.contactLabel = 'send';
        submit.textContent = contactText().send;
      }
    });
  }

  function installContactDrag(dialog, header) {
    header.addEventListener('pointerdown', event => {
      if (event.button !== 0 || event.target.closest('button') || window.matchMedia('(max-width: 640px)').matches) return;
      const rect = dialog.getBoundingClientRect();
      const offsetX = event.clientX - rect.left;
      const offsetY = event.clientY - rect.top;
      dialog.style.margin = '0';
      dialog.style.inset = 'auto';
      dialog.dataset.dragging = 'true';
      header.setPointerCapture(event.pointerId);

      const move = moveEvent => {
        const maxLeft = Math.max(8, window.innerWidth - dialog.offsetWidth - 8);
        const maxTop = Math.max(8, window.innerHeight - dialog.offsetHeight - 8);
        dialog.style.left = `${Math.min(Math.max(8, moveEvent.clientX - offsetX), maxLeft)}px`;
        dialog.style.top = `${Math.min(Math.max(8, moveEvent.clientY - offsetY), maxTop)}px`;
      };
      const stop = () => {
        delete dialog.dataset.dragging;
        header.removeEventListener('pointermove', move);
        header.removeEventListener('pointerup', stop);
        header.removeEventListener('pointercancel', stop);
      };
      header.addEventListener('pointermove', move);
      header.addEventListener('pointerup', stop);
      header.addEventListener('pointercancel', stop);
    });
  }

  function resetContactDialogPosition(dialog) {
    dialog.style.removeProperty('left');
    dialog.style.removeProperty('top');
    dialog.style.removeProperty('margin');
    dialog.style.removeProperty('inset');
  }

  let contactOpener;

  function openContactDialog(event) {
    const button = event.currentTarget;
    if (typeof HTMLDialogElement === 'undefined') {
      window.open(legacyContactUrl(), '_blank', 'noopener');
      return;
    }
    const dialog = createContactDialog();
    contactOpener = button;
    const form = dialog.querySelector('form');
    if (![form.elements.message.value, form.elements.contact.value, form.elements.name.value, form.elements.attachment.files.length].some(Boolean)) {
      form.elements.category.value = button.matches('.terms-contact-button') ? 'rights' : 'question';
    }
    if (!dialog.open) {
      if (window.matchMedia('(max-width: 640px)').matches) {
        resetContactDialogPosition(dialog);
        dialog.showModal();
      } else {
        dialog.show();
      }
    }
    selectContactChannel(dialog, 'mail', true);
  }

  function installContactDialog() {
    document.querySelectorAll('[data-contact-open]').forEach(button => {
      if (button.dataset.contactInstalled === 'true') return;
      button.dataset.contactInstalled = 'true';
      button.addEventListener('click', openContactDialog);
    });
  }

  function isAppleMobile() {
    return /iP(hone|ad|od)/.test(navigator.userAgent)
      || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function installPopoverAlignment() {
    if (document.documentElement.dataset.footerToolsDismiss !== 'true') {
      document.documentElement.dataset.footerToolsDismiss = 'true';
      document.addEventListener('pointerdown', closeOtherFooterToolMenus, true);
    }
    document.querySelectorAll('.footer-tools-popover, .footer-tool-popover').forEach(panel => {
      const menu = panel.closest('details');
      if (!menu || menu.dataset.footerToolsAligned === 'true') return;
      menu.dataset.footerToolsAligned = 'true';
      const summary = menu.querySelector(':scope > summary');
      if (summary) {
        const appleMobile = isAppleMobile();
        summary.style.textDecoration = appleMobile ? 'none' : 'underline';
        summary.style.textUnderlineOffset = appleMobile ? '' : '3px';
        summary.style.display = appleMobile ? 'inline-block' : '';
        summary.style.paddingBottom = appleMobile ? '1px' : '';
        summary.style.borderBottom = appleMobile ? '1px solid currentColor' : 'none';
        summary.addEventListener('pointerdown', () => rememberScrollPosition(menu), { passive:true });
        summary.addEventListener('click', () => rememberScrollPosition(menu));
      }
      menu.addEventListener('toggle', () => {
        if (menu.open) requestAnimationFrame(() => {
          alignPopover(panel);
          restoreScrollPosition(menu);
        });
      });
      if (menu.open) requestAnimationFrame(() => alignPopover(panel));
    });
  }

  function prepareFooterToolsPanel(panel, newTab) {
    panel.classList.add('footer-tools-popover');
    panel.dataset.footerToolsPanel = '';
    panel.toggleAttribute('data-footer-tools-new-tab', newTab);
    panel.setAttribute('role', 'group');
    renderFooterTools(panel, footerToolsManifest, 'fallback');
  }

  function createFooterToolsMenu(newTab = false) {
    const menu = document.createElement('details');
    menu.className = 'footer-tools-menu';
    const summary = document.createElement('summary');
    summary.dataset.footerToolsSummary = '';
    const panel = document.createElement('div');
    prepareFooterToolsPanel(panel, newTab);
    menu.append(summary, panel);
    menu.addEventListener('toggle', () => {
      if (menu.open) refreshFooterTools();
    });
    return menu;
  }

  function installPortableFooterTools() {
    const mounts = document.querySelectorAll('[data-footer-tools-mount]:not([data-footer-tools-mounted])');
    for (const mount of mounts) {
      const newTab = mount.hasAttribute('data-footer-tools-new-tab');
      if (mount.dataset.footerToolsMount === 'panel') {
        mount.classList.add('footer-tools-inline-panel');
        prepareFooterToolsPanel(mount, newTab);
      } else {
        mount.replaceChildren(createFooterToolsMenu(newTab));
      }
      mount.dataset.footerToolsMounted = '';
    }
    if (mounts.length) installPopoverAlignment();
    if ([...mounts].some(mount => mount.dataset.footerToolsMount === 'panel'
      || !mount.hasAttribute('data-footer-tools-lazy'))) refreshFooterTools();
    translatePortableFooterTools();
  }

  function dismissPortableFooterTools(event) {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    const modal = document.querySelector('dialog[open], [role="dialog"][aria-modal="true"]:not([hidden])');
    if (modal?.getClientRects().length) return;
    const openMenus = [...document.querySelectorAll('[data-footer-tools-mount] details.footer-tools-menu[open]')];
    if (!openMenus.length) return;
    const focusedMenu = openMenus.find(menu => menu.contains(document.activeElement)) || openMenus[0];
    for (const menu of openMenus) menu.open = false;
    focusedMenu.querySelector(':scope > summary')?.focus({ preventScroll:true });
    event.preventDefault();
  }

  function addMenu(footer) {
    const previewMode = footer.dataset.footerPreview;
    const hidePreview = previewMode === 'hidden'
      || (previewMode === 'embedded' && window.parent !== window);
    if (hidePreview
      && new URLSearchParams(window.location.search).get('teacherPreview') === '1') footer.hidden = true;
    const contact = footer.querySelector('[data-contact-open]');
    const contactLine = contact?.closest('p');
    if (!contactLine) return;

    if (!contactLine.querySelector(':scope > .footer-contact-separator')) {
      const contactSeparator = document.createElement('span');
      contactSeparator.className = 'footer-contact-separator';
      contactSeparator.setAttribute('aria-hidden', 'true');
      contactSeparator.textContent = '·';
      contactLine.prepend(contactSeparator);
    }

    if (footer.dataset.footerPrivacy !== 'hide'
      && !contactLine.querySelector(':scope > .footer-privacy-link')) {
      const privacySeparator = document.createElement('span');
      privacySeparator.className = 'footer-privacy-separator';
      privacySeparator.setAttribute('aria-hidden', 'true');
      privacySeparator.textContent = '·';
      const privacyLink = document.createElement('a');
      privacyLink.className = 'footer-privacy-link';
      privacyLink.href = 'https://mathgamearcade.com/privacy';
      if (footer.dataset.footerPrivacy === 'seating-chart') {
        privacyLink.href = 'https://mathgamearcade.com/tools/seating-chart/privacy/';
      }
      privacyLink.dataset.footerPrivacyLabel = '';
      contactLine.append(privacySeparator, privacyLink);
    }

    if (footer.dataset.footerTools === 'hide') return;
    if (footer.querySelector('.footer-tool-menu, .footer-tools-menu')) return;

    const group = document.createElement('div');
    group.className = 'footer-contact-tools';
    contactLine.replaceWith(group);
    group.append(contactLine);

    if (footer.dataset.footerTerms !== 'hide') {
      const termsSeparator = document.createElement('span');
      termsSeparator.className = 'footer-terms-separator';
      termsSeparator.setAttribute('aria-hidden', 'true');
      termsSeparator.textContent = '·';
      const termsLink = document.createElement('a');
      termsLink.className = 'footer-terms-link';
      termsLink.href = 'https://mathgamearcade.com/terms';
      termsLink.dataset.footerTermsLabel = '';
      contactLine.append(termsSeparator, termsLink);
    }

    const separator = document.createElement('span');
    separator.className = 'footer-tools-separator';
    separator.setAttribute('aria-hidden', 'true');
    separator.textContent = '·';

    group.append(separator, createFooterToolsMenu());
    refreshFooterTools(true);
  }

  function translate() {
    const text = copy();
    const copyrightName = text.copyrightName || '박선동';
    document.querySelectorAll('.site-footer p, .game-footer p').forEach(paragraph => {
      for (const node of paragraph.childNodes) {
        if (node.nodeType !== Node.TEXT_NODE) continue;
        const localized = node.nodeValue.replace(/(Copyright © 2026 )(?:박선동|SunDong Park)(?=\.)/u, `$1${copyrightName}`);
        if (localized !== node.nodeValue) node.nodeValue = localized;
      }
    });
    document.querySelectorAll('[data-electronic-board-launcher]').forEach(element => {
      element.textContent = text.board;
      element.setAttribute('aria-label',text.boardTitle);
      element.title = text.boardTitle;
    });
    document.querySelectorAll('[data-contact-open]:not([data-i18n])').forEach(element => { element.textContent = text.contact; });
    document.querySelectorAll('a[data-contact-kakao]').forEach(element => { element.href = KAKAO_CONTACT_URL; });
    document.querySelectorAll('[data-contact-dialog]').forEach(translateContactDialog);
    document.querySelectorAll('[data-footer-privacy-label]').forEach(element => { element.textContent = text.privacy; });
    document.querySelectorAll('[data-footer-terms-label]').forEach(element => { element.textContent = text.terms; });
    translateFooterTools();
  }

  function translateFooterTools() {
    const text = copy();
    const menuCopy = footerToolsManifest?.ui?.[footerToolsLocale()];
    document.querySelectorAll('[data-footer-tools-summary]').forEach(element => { element.textContent = menuCopy?.moreTools || text.moreTools; });
    document.querySelectorAll('[data-footer-tools-panel]').forEach(element => { element.setAttribute('aria-label', menuCopy?.otherTools || text.otherTools); });
    document.querySelectorAll('[data-footer-tools-key]').forEach(element => {
      const label = element.querySelector('[data-footer-tools-label]');
      const item = footerToolsManifest?.items.find(entry => entry.key === element.dataset.footerToolsKey);
      if (label) label.textContent = item?.labels?.[footerToolsLocale()] || text[element.dataset.footerToolsKey] || '';
    });
    document.querySelectorAll('[data-footer-tools-tooltip]').forEach(element => { element.textContent = menuCopy?.comingSoon || text.comingSoon; });
    document.querySelectorAll('[data-footer-tools-hot]').forEach(element => { element.textContent = menuCopy?.hot || text.hot; });
  }

  function translatePortableFooterTools() {
    translateFooterTools();
    document.querySelectorAll('a[data-footer-contact-link]').forEach(link => {
      link.href = legacyContactUrl();
      link.textContent = copy().contact;
    });
  }

  function boardLauncherHref() {
    const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href');
    let hostname = String(window.location.hostname || '').toLowerCase();
    try {
      hostname = new URL(canonical || window.location.href, window.location.href).hostname.toLowerCase();
    } catch (_) {}
    const examArchive = hostname === 'exam.mathgamearcade.com'
      || hostname === 'graduation.mathgamearcade.com';
    return examArchive
      ? 'https://mathgamearcade.com/tools/electronic-board/?focus=exam'
      : '/tools/electronic-board/';
  }

  function installElectronicBoardLauncher() {
    if (document.documentElement.dataset.boardLauncher === 'hide') return;
    const pathname = String(window.location.pathname || '');
    const isBoardPage = /^\/tools\/electronic-board\/(?:index\.html)?$/.test(pathname);
    const isExcludedPage = /^\/(?:admin|privacy|terms)(?:\.html)?\/?$/.test(pathname)
      || /^\/auth(?:\/|$)/.test(pathname);
    const params = new URLSearchParams(window.location.search);
    const isTeacherPreview = params.get('teacherPreview') === '1' || params.get('teacherView') === '1';
    if (isBoardPage || isExcludedPage || isTeacherPreview) return;
    if (document.querySelector('[data-electronic-board-launcher]')) return;
    const utilitySelector = '.utility-bar, .utility, .utility-row, .pi-utility, .nav-actions, .topnav';
    const identity = document.querySelector('#studentChip, #student-chip, .student-chip');
    const locale = document.querySelector('[data-locale-select], .locale-select');
    const fullscreen = document.querySelector('[data-fullscreen], [id*="fullscreen" i], [class*="fullscreen" i]');
    const utility = identity?.closest(utilitySelector)
      || locale?.closest(utilitySelector)
      || fullscreen?.closest(utilitySelector);
    if (!utility) return;
    const link = document.createElement('a');
    link.className = 'electronic-board-launcher';
    link.href = boardLauncherHref();
    link.target = '_blank';
    link.rel = 'noopener';
    link.dataset.electronicBoardLauncher = '';
    const mathSongControl = utility.querySelector(':scope > .math-song-compact');
    const utilityIdentity = identity?.closest(utilitySelector) === utility ? identity : null;
    const utilityLocale = locale?.closest(utilitySelector) === utility ? locale : null;
    const utilityFullscreen = fullscreen?.closest(utilitySelector) === utility ? fullscreen : null;
    const insertionTarget = mathSongControl || utilityIdentity || utilityLocale || utilityFullscreen;
    const insertionParent = insertionTarget?.parentElement || utility;
    insertionParent.insertBefore(link,insertionTarget || null);
  }

  function install() {
    if (FOOTER_TOOLS_ONLY) {
      installPortableFooterTools();
      new MutationObserver(translatePortableFooterTools)
        .observe(document.documentElement, { attributeFilter:['lang'] });
      window.addEventListener('matharchive:footer-tools-mount', installPortableFooterTools);
      document.addEventListener('keydown', dismissPortableFooterTools);
      return;
    }
    document.querySelectorAll('.site-footer, .game-footer').forEach(addMenu);
    installContactDialog();
    installPopoverAlignment();
    try {
      installElectronicBoardLauncher();
    } catch (error) {
      console.error('Failed to install the electronic board launcher.',error);
    }
    translate();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install, { once:true });
  else install();
  window.addEventListener('matharchive:locale-changed', FOOTER_TOOLS_ONLY ? translatePortableFooterTools : translate);
})();
