/**
 * site-ui.js
 * ----------
 * - nbsp / 공백 자동삽입 제거
 * - 사이트 전역 레이지로드 코드
 * - 공용 할인율/가격 세팅
 * - 아코디언 (FAQ 펼치기/닫기)
 * ----------
 */

/* ------------------------------------------------------
 * 01. &nbsp; / 공백 자동삽입 제거
 * - 실제 공백 문자, NBSP(\u00A0), 문자열 "&nbsp;" 제거
 * - 최초 1회 + load 후 1회만 실행
 * - MutationObserver 미사용으로 과부하 최소화
 * ------------------------------------------------------ */
(function () {
  var TARGET_SELECTOR = 'img,input,br,hr,meta,link,source,track,col,area,base,wbr,embed,param';

  function isRemovableSpace(node) {
      if (!node || node.nodeType !== 3) return false;
      return /^(?:[\s\u00A0]|&nbsp;)+$/.test(node.nodeValue || '');
  }

  function clean(root) {
      if (!root || !root.querySelectorAll) return;

      root.querySelectorAll(TARGET_SELECTOR).forEach(function (element) {
          var nextNode = element.nextSibling;

          while (isRemovableSpace(nextNode)) {
              var nextSibling = nextNode.nextSibling;
              nextNode.parentNode.removeChild(nextNode);
              nextNode = nextSibling;
          }
      });
  }

  function run() {
      clean(document);
  }

  if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', run);
  } else {
      run();
  }

  window.addEventListener('load', run);
})();

/* ------------------------------------------------------
 * 02. 사이트 전역 레이지로드 코드
 * ------------------------------------------------------ */
(function () {
    document.addEventListener('DOMContentLoaded', function () {
        var started = false;
        var lazyloadThrottleTimeout;

        // -----------------------------
        // 공통: 비디오 로드 완료 표시
        // -----------------------------
        function markVideoLoaded(videoEl) {
            if (!videoEl) return;

            var wrap = videoEl.closest('.fr-video');
            if (!wrap) return;

            function onLoaded() {
                videoEl.removeEventListener('loadeddata', onLoaded);
                setTimeout(function () {
                    wrap.classList.add('is-video-loaded'); // CSS에서 커버/opacity 제거
                }, 10);
            }

            if (videoEl.readyState >= 2) {
                // 이미 어느 정도 로드됨
                onLoaded();
            } else {
                videoEl.addEventListener('loadeddata', onLoaded);
            }
        }

        // -----------------------------
        // lazy-src 가진 영상용 스크롤 핸들러
        // -----------------------------
        function lazyload() {
            if (lazyloadThrottleTimeout) {
                clearTimeout(lazyloadThrottleTimeout);
            }

            lazyloadThrottleTimeout = setTimeout(function () {

                $('video[lazy-src]').each(function () {
                    var $video  = $(this);
                    var videoEl = this;

                    // 기존 스크롤 조건 그대로
                    if ($(window).scrollTop() > $video.offset().top - (window.innerHeight * 2)) {

                        var lazyVideoSrc = $video.attr('lazy-src');
                        if (!lazyVideoSrc) return;

                        // 1) lazy-src → src 교체
                        $video.attr('src', lazyVideoSrc);
                        $video.removeAttr('lazy-src');

                        // 2) 로딩 완료 후 커버 제거
                        markVideoLoaded(videoEl);
                    }
                });

                // 더 이상 lazy 대상 없으면 스크롤 감시 종료
                if ($('video[lazy-src]').length === 0) {
                    document.removeEventListener('scroll', lazyload);
                }

            }, 20);
        }

        // -----------------------------
        // lazy + 일반(src) 영상 모두 시작
        // -----------------------------
        function startAllVideos() {
            if (started) return;
            started = true;

            // 1) lazy-src 가진 영상: 스크롤 기반 로딩
            if ($('.fr-video video[lazy-src]').length) {
                document.addEventListener('scroll', lazyload);
                lazyload();            // 첫 진입 시 한 번 실행
            }

            // 2) 처음부터 src 있는 영상: 그냥 로드되면 커버 제거
            $('.fr-video video').each(function () {
                var videoEl = this;

                // lazy-src 애들은 위에서 처리하므로 패스
                if (videoEl.hasAttribute('lazy-src')) return;

                if (videoEl.getAttribute('src')) {
                    markVideoLoaded(videoEl);
                }
            });
        }

        // -----------------------------
        // 크리마 iframe 끝나면 전체 시작
        // -----------------------------
        var cremas = document.querySelectorAll('iframe[id^="crema-product-reviews"]');

        // 크리마 iframe 없으면 바로 시작
        if (!cremas.length) {
            startAllVideos();
            return;
        }

        var pending = cremas.length;

        cremas.forEach(function (frame) {
            frame.addEventListener('load', function () {
                pending--;
                if (pending <= 0) {
                    startAllVideos();
                }
            });
        });

        // 혹시 load 이벤트 못 잡는 케이스 대비: 최대 3초 후 강제 시작
        setTimeout(startAllVideos, 3000);
    });
})();

/* =========================================================
* 03. 공용 할인율/가격 세팅
* 1) .u-product .item, [data-account='price'] 있을 때만 동작
* 2) 가격은 ec-data-price / ec-data-custom(속성값) 기준
* 3) .priceStrong/.priceLine에 '원'이 원래 있으면 유지해서 주입
* 4) 부모에 .rateOn 있으면 현재 블록에서 .rate 찾아 할인율(버림) 주입
* ========================================================= */
(function () {

    // 숫자 파싱: "37,500.00" / "37500원" → 37500
    function PD5_toInt(v) {
        v = parseFloat(String(v || '').replace(/[^\d.]/g, ''));
        return isNaN(v) ? 0 : Math.floor(v);
    }

    // 콤마 포맷
    function PD5_comma(n) {
        return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }

    // 공용 타겟
    $(".u-product .item, [data-account='price']").each(function () {
        var $PD5_root = $(this);

        // ec-data-* 가진 요소(가격 박스) 찾기
        var $PD5_box = $PD5_root.find("[ec-data-price][ec-data-custom]").first();
        if (!$PD5_box.length) return;

        var PD5_sell = PD5_toInt($PD5_box.attr("ec-data-price"));
        var PD5_cons = PD5_toInt($PD5_box.attr("ec-data-custom"));
        if (!PD5_sell || !PD5_cons) return;

        // '원' 유지 여부
        var $PD5_sellEl = $PD5_box.find(".priceStrong").first();
        var $PD5_consEl = $PD5_box.find(".priceLine").first();

        var PD5_sellWon = $PD5_sellEl.length && /원/.test($PD5_sellEl.text());
        var PD5_consWon = $PD5_consEl.length && /원/.test($PD5_consEl.text());

        if ($PD5_sellEl.length)
            $PD5_sellEl.text(PD5_comma(PD5_sell) + (PD5_sellWon ? "원" : ""));

        if ($PD5_consEl.length)
            $PD5_consEl.text(PD5_comma(PD5_cons) + (PD5_consWon ? "원" : ""));

        // 부모에 rateOn 있으면 할인율(버림) 주입
        if ($PD5_root.closest(".rateOn").length) {
            var PD5_pct = Math.floor(((PD5_cons - PD5_sell) * 100) / PD5_cons);
            $PD5_root.find(".rate").first().html(`${PD5_pct}<em>%</em>`);
        }
    });
})();

/* ------------------------------------------------------
* 04. 아코디언 (FAQ 펼치기/닫기)
* ------------------------------------------------------ */
(function () {
    $(function () {
        $(".u-accordion .item").click(function(){
            $(this).toggleClass("on").find(".answer").slideToggle();
        });
    });
})();

/* ============================================================
* 05. 컨텐츠 노출/비노출 처리
* - 노출 속성: data-common-reserved-day="2026-04-01 00:00:00"
* - 비노출 클래스 및 속성: class="hide" data-common-remove-day="2026-04-01 00:00:00"
* - 기간 노출: data-common-visible-month="2026-04-01~2026-04-30 00:00:00, 2026-06-01~2026-06-30 00:00:00" (쉼표 구간, ~로 시작·끝, 범위 밖이면 제거)
* - 날짜만 입력해도 됨: "2026-04-01" → "2026-04-01 00:00:00"으로 자동 보정
*   (remove-day를 날짜만 쓰면 해당 날짜 00:00에 제거되므로, 그 전날까지만 노출됨)
*
* [다음 오픈/종료 안내 알럿]
* - 사용법: 기간 속성(data-common-reserved-day)이 있는 버튼에 class="nextNoticeBtn" 추가
*   · 현재 노출 중인 버튼이 없을 때, 같은 위치에 투명 안내 버튼이 생기고 클릭 시 알럿 노출
*   · 다음 오픈 예정 있음 → '다음 이벤트는 YYYY년 M월 D일 HH시 mm분에 시작됩니다.'
*   · 모든 버튼 종료     → '이벤트가 종료되었습니다.'
* - [주의사항]
*   1) nextNoticeBtn 클래스가 없으면 기존 동작과 동일 (안내 버튼 생성 안 함)
*   2) data-common-reserved-day 속성이 없는 버튼은 nextNoticeBtn이 있어도 대상이 아님
*   3) 같은 부모 안의 nextNoticeBtn은 '같은 위치(style)에서 기간만 교대되는 버튼'이어야 함
*      → 위치가 다른 버튼(다른 상품/다른 영역)은 부모를 분리할 것 (부모 class명은 무관)
*      (안내 버튼은 부모당 1개, DOM상 첫 번째 버튼의 위치로 생성되고 날짜는 해당 부모 내 가장 빠른 오픈 시간 기준)
*   4) 버튼은 부모의 직계 자식이어야 하며, 부모는 position: relative 여야 함
*   5) 같은 부모에 nextNoticeBtn + '기간 속성 없는 상시 노출 버튼'을 섞지 말 것 (안내 버튼이 겹쳐 생길 수 있음)
*      → 종료일(data-common-remove-day)만 있는 버튼도 동일. 함께 써야 하면 과거 날짜의 data-common-reserved-day를 추가해 활성으로 인식시킬 것
*        ex.) data-common-reserved-day="2026-01-01 00:00:00" data-common-remove-day="2026-11-26 00:00:00"
*   6) 날짜 형식 오류(YYYY-MM-DD [HH:mm:ss] 외)면 hide 상태로 남고 안내도 생기지 않음
*   7) 안내 버튼은 태그명 + style만 복제해 새로 생성 (class는 adt-eventnotice-button만 부여)
*      → 버튼 위치/크기는 반드시 inline style(top/left/width/height)로 지정할 것
*      → a 태그는 href="javascript:", button 태그는 type="button"이 자동 부여됨
*      → 태그와 무관하게 공통 style이 적용됨 (기존 버튼 style의 해당 값은 덮어써짐)
*   8) 시간은 사용자 PC 시간 기준
* ============================================================ */
(function (){
  var now = new Date();

  // 문자열 → Date 객체 안전 변환
  function parseDateTime(str) {
      if (!str) return null;

      // 날짜만 있으면 00:00:00 보정
      if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
          str += ' 00:00:00';
      }

      // Safari 대응용 포맷 보정
      return new Date(str.replace(/-/g, '/'));
  }

  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  // 다음 오픈 안내 (nextNoticeBtn 클래스가 있는 요소만)
  var NOTICE_CLASS = 'nextNoticeBtn';
  var noticeGroups = []; // { parent: Element, starts: [Date], tpl: { tag, style } }

  function getGroup(parentEl) {
      for (var i = 0; i < noticeGroups.length; i++) {
          if (noticeGroups[i].parent === parentEl) return noticeGroups[i];
      }
      var g = { parent: parentEl, starts: [], tpl: null };
      noticeGroups.push(g);
      return g;
  }

  // 노출 처리
  $('[data-common-reserved-day]').each(function () {
      var start = parseDateTime($(this).data('common-reserved-day'));

      // 클래스가 있는 요소는 상태와 무관하게 그룹/템플릿을 먼저 등록
      var g = null;
      if ($(this).hasClass(NOTICE_CLASS)) {
          g = getGroup(this.parentNode);
          // 클래스는 브랜드마다 다를 수 있으므로 복제하지 않고 태그명/style만 저장
          if (!g.tpl) {
              g.tpl = {
                  tag: this.tagName.toLowerCase(),
                  style: $(this).attr('style') || ''
              };
          }
      }

      if (start && now >= start) {
          $(this).removeClass('hide');
      } else if (start && now < start) {
          if (g) g.starts.push(start); // 시작 전인 것만 다음 오픈 후보
          $(this).remove();
      }
  });

  // 제거 처리
  $('[data-common-remove-day]').each(function () {
      var end = parseDateTime($(this).data('common-remove-day'));
      if (end && now >= end) {
          $(this).remove();
      }
  });

  // 그룹별로, 현재 활성 버튼이 없을 때만 안내 버튼 생성
  // ex.) 다음 이벤트는 2026년 12월 2일 08시 05분에 시작됩니다.
  // ex.) 이벤트가 종료되었습니다.
  $.each(noticeGroups, function (i, g) {
      var $parent = $(g.parent);
      var hasActive = $parent.children('.' + NOTICE_CLASS + '[data-common-reserved-day]').length > 0;
      if (hasActive || !g.tpl) return;

      var msg;
      if (g.starts.length) {
          // 다음 오픈 예정이 있는 경우
          g.starts.sort(function (a, b) { return a - b; });
          var next = g.starts[0];
          msg = '다음 이벤트는 ' + next.getFullYear() + '년 '
              + (next.getMonth() + 1) + '월 '
              + next.getDate() + '일 '
              + pad(next.getHours()) + '시 '
              + pad(next.getMinutes()) + '분에 시작됩니다.';
      } else {
          // 마지막 버튼까지 모두 종료된 경우
          msg = '이벤트가 종료되었습니다.';
      }

      // 새 요소 생성: 태그명 + style만 이식 (브랜드별 클래스/전역 핸들러 영향 차단)
      var $btn = $('<' + g.tpl.tag + '/>')
          .attr({
              'class': 'adt-eventnotice-button',
              'style': g.tpl.style,
              'aria-label': msg
          })
          .css({ position: 'absolute', display: 'block', padding: '0', background: 'transparent', border: '0', outline: '0', cursor: 'pointer' })
          .on('click', function (e) {
              e.preventDefault();
              alert(msg);
          });

      // 태그별 속성 분기: a → href, button → type (form 내부 submit 방지)
      if (g.tpl.tag === 'a') {
          $btn.attr('href', 'javascript:');
      } else if (g.tpl.tag === 'button') {
          $btn.attr('type', 'button');
      }

      $btn.appendTo($parent);
  }); 

  // 기간 내에만 노출, 범위 밖이면 제거 처리
  $('[data-common-visible-month]').each(function () {
      var $el = $(this);
      var attr = $el.attr('data-common-visible-month');
      if (!attr) return;

      var ranges = attr.split(',').map(function (r) {
          var parts = r.trim().split('~');
          if (parts.length < 2) return null;
          return {
              start: parseDateTime(parts[0].trim()),
              end: parseDateTime(parts[1].trim())
          };
      }).filter(function (x) { return x; });

      var visible = ranges.some(function (range) {
          return range.start && range.end && now >= range.start && now <= range.end;
      });

      if (!visible) {
          $el.addClass('hide');
      } else {
          $el.removeClass('hide');
      }
  });
})();

/* ============================================================
* 06. Apple 기기 WebP -> GIF 강제 복구
* - 카페24 로직: 동일한 파일명, 경로에 webp 파일이 있다면 gif -> webp 자동 변환
* - 애플 환경  : 변환된 webp 확장자를 gif로 강제 복구(프레임 깨지는 현상 방지)
* ============================================================ */
document.addEventListener("DOMContentLoaded", function() {
  // 1. 애플 기기(iOS, iPad, Mac) 환경 판별
  const isApple = /Macintosh|iPhone|iPad|iPod/i.test(navigator.userAgent);       

  // 2. 애플 기기일 때만 실행 (WebP -> GIF 강제 복구)
  if (isApple) {
      const gifImages = document.querySelectorAll('.gifToWebp');
      
      gifImages.forEach(function(img) {
          // 카페24가 HTML을 출력하면서 WebP로 변환했을 수 있으므로 ec-data-src 확인 후 gif로 복구
          const ecDataSrc = img.getAttribute('ec-data-src');
          if (ecDataSrc && ecDataSrc.toLowerCase().includes('.webp')) {
              img.setAttribute('ec-data-src', ecDataSrc.replace(/\.webp$/i, '.gif'));
          }

          // 만약 이미 지연로딩이 실행되어 src에 WebP가 들어갔을 경우를 대비해 src도 체크 및 복구
          const src = img.getAttribute('src');
          if (src && src.toLowerCase().includes('.webp')) {
              // 투명 픽셀(data:image...)이 아닐 경우에만 확장자 변경
              if (!src.startsWith('data:')) {
                  img.setAttribute('src', src.replace(/\.webp$/i, '.gif'));
              }
          }
      });
  }
  // 비애플 기기(!isApple)일 때는 아무 작업도 하지 않음 -> 카페24의 자동 WebP 변환 및 지연 로딩이 정상 작동함
});


/**
 * site-ui.js
 * ----------
 * - <site-swiper> : Swiper 슬라이더 래퍼
 * - <site-modal>  : 모달 컴포넌트
 * - <site-tabs>   : 탭 UI 컴포넌트
 * - <site-toast>  : 토스트 메시지 컴포넌트
 * - <site-accordion> : 아코디언 컴포넌트
 * - <site-countdown> : 카운트다운 컴포넌트
 * - <site-scroll-reveal> : 스크롤 리빌 컴포넌트
 * - <site-scroll-typewriter> : 스크롤 타이핑 컴포넌트
 * - <site-scroll-color> : 스크롤 색상 변화 컴포넌트
 * - <site-parallax> : 패럴럭스 효과 컴포넌트
 * - <site-scroll-progress> : 스크롤 진행률 표시 컴포넌트 
 * ----------
 */

/* =========================
   site-swiper 커스텀 엘리먼트
=========================== */
class SiteSwiper extends HTMLElement {
  constructor() {
    super();
    this.swiper = null;
    this._config = null;
    this._isDestroyed = false;
  }

  static get observedAttributes() { return ['data-config']; }

  // 기본 설정을 쉽게 오버라이드할 수 있는 메서드
  getDefaultConfig() {
    return {
      slidesPerView: 1,
      spaceBetween: 0,
      navigation: {
        nextEl: this.querySelector('.swiper-button-next'),
        prevEl: this.querySelector('.swiper-button-prev')
      },
      observer: true,
      observeParents: true,
      pagination: {
        el: this.querySelector('.swiper-pagination'),
        clickable: true
      },
      speed: 600
    };
  }
  
  // 기본 설정과 사용자 설정 병합
  mergeConfig(defaultConfig, customConfig) {
    const deepMerge = (target, source) => {
      if (!source) return target;
      
      for (const key in source) {
        const value = source[key];
        if (value && typeof value === 'object' && !Array.isArray(value)) {
          target[key] = target[key] || {};
          deepMerge(target[key], value);
        } else {
          target[key] = value;
        }
      }
      return target;
    };
    return deepMerge({ ...defaultConfig }, customConfig);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (name === 'data-config' && oldVal !== newVal) {
      this._initSwiper();
    }
  }

  connectedCallback() {
    if (!this._isDestroyed) {
      this.style.display = 'block';
      this._render();
      this._initSwiper();
    }
  }

  disconnectedCallback() {
    this.destroy();
  }

  _render() {
    try {
      // 설정 파싱
      this._config = this._parseConfig();

      // DOM 요소 캐싱
      const elements = this._cacheElements();
      
      // Swiper 구조 생성 및 설정
      this._createSwiperStructure(elements);

    } catch(error) {
      console.error('Error in _render:', error);
    }
  }

  _parseConfig() {
    try {
      return JSON.parse(this.getAttribute('data-config') || '{}');
    } catch(e) {
      console.warn('Invalid data-config:', e);
      return {};
    }
  }

  _cacheElements() {
    return {
      slides: Array.from(this.querySelectorAll('.swiper-slide')),
      pagination: this.querySelector('.swiper-pagination'),
      prevBtn: this.querySelector('.swiper-button-prev'),
      nextBtn: this.querySelector('.swiper-button-next'),
      container: this.querySelector('.swiper') || this._createElement('div', 'swiper'),
      wrapper: this.querySelector('.swiper-wrapper') || this._createElement('div', 'swiper-wrapper')
    };
  }

  _createElement(tag, className) {
    const element = document.createElement(tag);
    element.className = className;
    return element;
  }

  _createSwiperStructure({ slides, pagination, prevBtn, nextBtn, container, wrapper }) {
    // 기존 클래스들 보존
    const originalClasses = this.className;
    const originalAttributes = {};
    Array.from(this.attributes).forEach(attr => {
      if (attr.name !== 'data-config') {
        originalAttributes[attr.name] = attr.value;
      }
    });
    
    // 기존 구조가 있는지 확인
    const existingSwiper = this.querySelector('.swiper');
    const existingWrapper = this.querySelector('.swiper-wrapper');
    
    if (existingSwiper && existingWrapper) {
      // 기존 구조가 있으면 그대로 사용
      container = existingSwiper;
      wrapper = existingWrapper;
    } else {
      // 기존 구조가 없으면 새로 생성
      slides.forEach(slide => wrapper.appendChild(slide));
      
      // 컨테이너에 wrapper 추가
      if (!container.contains(wrapper)) {
        container.appendChild(wrapper);
      }

      // 네비게이션 처리
      this._setupNavigation(container, prevBtn, nextBtn);

      // 페이지네이션 처리
      this._setupPagination(container, pagination);

      // 기존 내용 제거 후 새로운 구조 추가
      this.innerHTML = '';
      this.appendChild(container);
    }
    
    // 클래스와 속성 복원
    this.className = originalClasses;
    Object.entries(originalAttributes).forEach(([name, value]) => {
      this.setAttribute(name, value);
    });
  }



  _setupNavigation(container, existingPrevBtn, existingNextBtn) {
    if (this._config.navigation !== false && this._config.navigation !== "false") {
      if (!existingPrevBtn && !existingNextBtn) {
        const buttonContainer = this._createElement('div', 'swiper-button-container');
        buttonContainer.innerHTML = `
          <div class="swiper-button-next"></div>
          <div class="swiper-button-prev"></div>
        `;
        container.appendChild(buttonContainer);
      } else {
        if (existingPrevBtn) container.appendChild(existingPrevBtn);
        if (existingNextBtn) container.appendChild(existingNextBtn);
      }
    }
  }

  _setupPagination(container, existingPagination) {
    if (this._config.pagination !== false && this._config.pagination !== "false") {
      if (!existingPagination) {
        const pagination = this._createElement('div', 'swiper-pagination');
        container.appendChild(pagination);
      } else {
        container.appendChild(existingPagination);
      }
    }
  }

  _initSwiper() {
    // 기존 Swiper 인스턴스 정리
    this.destroy();
    
    // 설정 병합
    const config = this._prepareSwiperConfig();

    // Swiper 인스턴스 생성
    try {
      this.swiper = new Swiper(this.querySelector('.swiper'), config);
      this._isDestroyed = false;
      this.style.opacity = '1';
    } catch (error) {
      console.error('Error initializing Swiper:', error);
      this.style.opacity = '1';
    }
  }

  _prepareSwiperConfig() {
    const defaultConfig = this.getDefaultConfig();
    const config = this.mergeConfig(defaultConfig, this._config);

    // 설정 최적화
    this._optimizeConfig(config);

    // 패럴럭스 설정
    if (config.parallax) {
      this._setupParallaxConfig(config);
    }

    return config;
  }

  _optimizeConfig(config) {
    // navigation이 false나 "false"인 경우 처리
    if (config.navigation === false || config.navigation === "false") {
      config.navigation = false;
    }
    
    // pagination이 false나 "false"인 경우 처리
    if (config.pagination === false || config.pagination === "false") {
      config.pagination = false;
    }

    // loop 모드 설정 처리
    if (config.loop) {
      const slides = this.querySelectorAll('.swiper-slide');
      const minSlides = (config.slidesPerView || 1) * 2;

      if (slides.length < minSlides) {
        if (config.loopFix) {
          // loop 유지 + 슬라이드 복제
          const wrapper = this.querySelector('.swiper-wrapper');
          if (wrapper && slides.length === 1) {
            wrapper.appendChild(slides[0].cloneNode(true));
          }
        } else {
          // 기존 안전장치 유지
          config.loop = false;
        }
      }
    }
  }

  _setupParallaxConfig(config) {
    config.watchSlidesProgress = true;
    config.parallax = true;
    config.speed = config.speed || 1000;

    config.on = {
      ...config.on,
      init: () => {
        requestAnimationFrame(() => this._initParallaxElements());
      },
      progress: (swiper, progress) => {
        this._handleParallax(swiper, progress);
      }
    };
  }

  _initParallaxElements() {
    if (!this.swiper) return;

    const parallaxElements = this._getParallaxElements();
    
    parallaxElements.forEach(el => {
      const speed = this.swiper.params.speed || 1000;
      const parallaxDuration = el.dataset.swiperParallaxDuration || speed;
      
      el.style.transitionDuration = `${parallaxDuration}ms`;
      
      // 초기 transform 설정
      const parallaxX = el.dataset.swiperParallaxX || el.dataset.swiperParallax || '0';
      const parallaxY = el.dataset.swiperParallaxY || '0';
      
      el.style.transform = `translate3d(${parallaxX}px, ${parallaxY}px, 0)`;
    });
  }

  _handleParallax(swiper, progress) {
    if (!swiper) return;

    const parallaxElements = this._getParallaxElements();
    
    parallaxElements.forEach(el => {
      const {
        swiperParallaxX: parallaxX = el.dataset.swiperParallax || '0',
        swiperParallaxY: parallaxY = '0',
        swiperParallaxOpacity: parallaxOpacity,
        swiperParallaxScale: parallaxScale
      } = el.dataset;

      const translateX = parseFloat(parallaxX) * (1 - progress);
      const translateY = parseFloat(parallaxY) * (1 - progress);
      
      let transform = `translate3d(${translateX}px, ${translateY}px, 0)`;
      
      if (parallaxScale) {
        const scale = 1 - ((1 - parseFloat(parallaxScale)) * (1 - Math.abs(progress)));
        transform += ` scale(${scale})`;
      }
      
      el.style.transform = transform;
      
      if (parallaxOpacity) {
        const opacity = parseFloat(parallaxOpacity) * Math.abs(progress) + (1 - parseFloat(parallaxOpacity));
        el.style.opacity = opacity;
      }
    });
  }

  _getParallaxElements() {
    return this.querySelectorAll(
      '[data-swiper-parallax], [data-swiper-parallax-x], [data-swiper-parallax-y], [data-swiper-parallax-opacity], [data-swiper-parallax-scale]'
    );
  }

  // Swiper 인스턴스 반환
  getSwiper() {
    return this.swiper;
  }

  // Swiper 인스턴스 제거
  destroy() {
    if (this.swiper && !this._isDestroyed) {
      this.swiper.destroy(true, true);
      this.swiper = null;
      this._isDestroyed = true;
    }
  }

  // 설정 가져오기
  getConfig() {
    return this._config;
  }
}

/* =========================
   site-modal 커스텀 엘리먼트
=========================== */
class SiteModal extends HTMLElement {
  constructor() {
    super();
    // ESC 키 이벤트 핸들러를 바인드
    this._handleKeydown = this._handleKeydown.bind(this);
    this._originalContent = '';
    this._backdrop = null;
    this._modal = null;
  }

  connectedCallback() {
    // 기존 클래스와 속성 보존
    const originalClasses = this.className;
    const originalAttributes = {};
    Array.from(this.attributes).forEach(attr => {
      if (!attr.name.startsWith('data-modal-')) {
        originalAttributes[attr.name] = attr.value;
      }
    });
    
    // 원본 컨텐츠 보존 (모달 구조는 나중에 생성)
    this._originalContent = this.innerHTML;
    this.innerHTML = ''; // 빈 컨테이너로 유지
    
    // 클래스와 속성 복원
    this.className = originalClasses;
    Object.entries(originalAttributes).forEach(([name, value]) => {
      this.setAttribute(name, value);
    });
  }

  disconnectedCallback() {
    // 키보드 이벤트 리스너 제거
    document.removeEventListener('keydown', this._handleKeydown);
    // 열려있는 모달 정리
    this._cleanup();
  }

  _handleKeydown(e) {
    // 모달이 열려있을 때만 ESC 키 처리
    if (e.key === 'Escape' && this.hasAttribute('open')) {
      this.close();
    }
  }

  _createModalElements() {
    // backdrop을 document.body에 직접 추가
    this._backdrop = document.createElement('div');
    this._backdrop.className = 'site-modal-backdrop';
    this._backdrop.style.display = 'none';
    this._backdrop.onclick = () => this.close();
    
    // modal을 document.body에 직접 추가
    this._modal = document.createElement('div');
    this._modal.className = 'site-modal-content';
    this._modal.style.display = 'none';
    this._modal.innerHTML = this._originalContent;
    
    // 사이즈 클래스 적용
    const size = this.getAttribute('size');
    if (size) {
      this._modal.classList.add(size);
    }
    
    // 커스텀 사이즈 적용
    const width = this.getAttribute('width');
    const height = this.getAttribute('height');
    if (width) {
      this._modal.style.setProperty('--modal-width', width);
    }
    if (height) {
      this._modal.style.setProperty('--modal-height', height);
    }
    
    // body에 추가
    document.body.appendChild(this._backdrop);
    document.body.appendChild(this._modal);
  }

  _cleanup() {
    // DOM에서 모달 요소들 제거
    if (this._backdrop && this._backdrop.parentNode) {
      this._backdrop.parentNode.removeChild(this._backdrop);
    }
    if (this._modal && this._modal.parentNode) {
      this._modal.parentNode.removeChild(this._modal);
    }
    this._backdrop = null;
    this._modal = null;
  }

  open() {
    // 모달 요소가 없으면 생성
    if (!this._backdrop || !this._modal) {
      this._createModalElements();
    }
    
    // 모달 표시
    this._backdrop.style.display = 'block';
    this._modal.style.display = 'block';
    this.setAttribute('open', '');
    
    // 바디 스크롤 방지
    document.body.style.overflow = 'hidden';
    
    // 키보드 이벤트 리스너 추가
    document.addEventListener('keydown', this._handleKeydown);
  }

  close() {
    if (this._backdrop && this._modal) {
      this._backdrop.style.display = 'none';
      this._modal.style.display = 'none';
    }
    this.removeAttribute('open');
    
    // 바디 스크롤 복구
    document.body.style.overflow = '';
    
    // 키보드 이벤트 리스너 제거
    document.removeEventListener('keydown', this._handleKeydown);
  }

  // 사이즈 변경 메서드 추가
  setSize(size) {
    if (this._modal) {
      // 기존 사이즈 클래스 제거
      this._modal.classList.remove('small', 'medium', 'large', 'xlarge', 'fullscreen');
      // 새로운 사이즈 클래스 추가
      if (size) {
        this._modal.classList.add(size);
      }
    }
  }

  setCustomSize(width, height) {
    if (this._modal) {
      if (width) {
        this._modal.style.setProperty('--modal-width', width);
      }
      if (height) {
        this._modal.style.setProperty('--modal-height', height);
      }
    }
  }
}

/* =========================
   site-tabs 커스텀 엘리먼트
=========================== */
class SiteTabs extends HTMLElement {
  connectedCallback() {
    // 기존 탭 구조에서 요소들 추출
    const tabNames = Array.from(this.querySelector('.tab-names')?.children || []);
    const tabContents = Array.from(this.querySelector('.tab-contents')?.children || []);
    
    this.innerHTML = `
      <div class="tab-names" role="tablist"></div>
      <div class="tab-contents"></div>
    `;
    
    const tabsEl = this.querySelector('.tab-names');
    const contentsEl = this.querySelector('.tab-contents');
    
    // 탭 버튼들 생성 및 이벤트 바인딩
    tabNames.forEach((tab, i) => {
      const tabEl = tab.cloneNode(true);
      tabEl.className = 'tab-name';
      tabEl.setAttribute('role', 'tab');
      tabEl.setAttribute('tabindex', i === 0 ? '0' : '-1');
      tabEl.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
      
      // 클릭 이벤트
      tabEl.onclick = () => this._activateTab(i);
      
      // 키보드 내비게이션
      tabEl.onkeydown = (e) => {
        const tabs = this.querySelectorAll('.tab-name');
        let newIndex = i;
        
        switch(e.key) {
          case 'ArrowLeft':
            newIndex = i > 0 ? i - 1 : tabs.length - 1;
            break;
          case 'ArrowRight':
            newIndex = i < tabs.length - 1 ? i + 1 : 0;
            break;
          case 'Home':
            newIndex = 0;
            break;
          case 'End':
            newIndex = tabs.length - 1;
            break;
          default:
            return;
        }
        
        e.preventDefault();
        this._activateTab(newIndex);
        tabs[newIndex].focus();
      };
      
      tabsEl.appendChild(tabEl);
    });
    
    // 탭 컨텐츠들 생성
    tabContents.forEach((content, i) => {
      const contentEl = content.cloneNode(true);
      contentEl.className = 'tab-content';
      contentEl.setAttribute('role', 'tabpanel');
      contentEl.setAttribute('tabindex', '0');
      contentsEl.appendChild(contentEl);
    });
    
    // 첫 번째 탭 활성화
    this._activateTab(0);
  }

  _activateTab(index) {
    // 모든 탭과 컨텐츠의 활성 상태 토글
    this.querySelectorAll('.tab-name').forEach((tab, i) => {
      const isActive = i === index;
      tab.classList.toggle('active', isActive);
      tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
      tab.setAttribute('tabindex', isActive ? '0' : '-1');
    });
    this.querySelectorAll('.tab-content').forEach((content, i) => 
      content.classList.toggle('active', i === index)
    );
  }
}

/* =========================
   site-toast 커스텀 엘리먼트
=========================== */
class SiteToast extends HTMLElement {
  connectedCallback() {
    // 기존 클래스와 속성 보존
    const originalClasses = this.className;
    const originalAttributes = {};
    Array.from(this.attributes).forEach(attr => {
      if (!attr.name.startsWith('data-toast-')) {
        originalAttributes[attr.name] = attr.value;
      }
    });
    
    // 기존 토스트 컨테이너 확인
    const existingContainer = this.querySelector('.site-toast-container, [data-toast-container]');
    
    if (!existingContainer) {
      // 기존 컨테이너가 없으면 새로 생성
      const container = document.createElement('div');
      container.className = 'site-toast-container';
      this.appendChild(container);
    }
    
    // 클래스와 속성 복원
    this.className = originalClasses;
    Object.entries(originalAttributes).forEach(([name, value]) => {
      this.setAttribute(name, value);
    });
  }

  show(message, opts = {}) {
    const container = this.querySelector('.site-toast-container');
    
    // 기존 토스트 모두 제거
    container.innerHTML = '';
    
    // 새 토스트 생성
    const toast = document.createElement('div');
    toast.className = 'site-toast';
    toast.textContent = message;
    
    // 타입 설정
    if (opts.type) {
      toast.classList.add(`site-toast-${opts.type}`);
    }
    
    container.appendChild(toast);
    
    // 애니메이션을 위한 지연
    requestAnimationFrame(() => {
      toast.classList.add('show');
    });

    // 자동 제거
    setTimeout(() => {
      toast.classList.add('hide');
      toast.classList.remove('show');
      setTimeout(() => {
        toast.remove();
      }, 300);
    }, opts.duration || 2000);
  }
}

// 전역 토스트 함수
window.showToast = (message, opts) => {
  // 기존 토스트 요소 찾거나 새로 생성
  let toast = document.querySelector('site-toast');
  if (!toast) {
    toast = document.createElement('site-toast');
    document.body.appendChild(toast);
  }
  toast.show(message, opts);
};

/* =========================
   site-accordion 커스텀 엘리먼트
=========================== */
class SiteAccordion extends HTMLElement {
  constructor() {
    super();
    // 트랜지션 중인 아이템들 추적
    this._transitioning = new Set();
  }

  connectedCallback() {
    // 기존 클래스와 속성 보존
    const originalClasses = this.className;
    const originalAttributes = {};
    Array.from(this.attributes).forEach(attr => {
      if (!attr.name.startsWith('data-accordion-')) {
        originalAttributes[attr.name] = attr.value;
      }
    });
    
    // 각 아코디언 아이템 초기화
    Array.from(this.children)
      .filter(child => child.classList.contains('accordion-item'))
      .forEach(item => this._initItem(item));
    
    // 클래스와 속성 복원
    this.className = originalClasses;
    Object.entries(originalAttributes).forEach(([name, value]) => {
      this.setAttribute(name, value);
    });
  }

  _initItem(item) {
    const title = item.querySelector('.accordion-title');
    const content = item.querySelector('.accordion-content');
    if (!title || !content) return;

    title.style.cursor = 'pointer';
    
    if (!content.querySelector('.accordion-body')) {
      const body = document.createElement('div');
      body.className = 'accordion-body';
      body.innerHTML = content.innerHTML;
      content.innerHTML = '';
      content.appendChild(body);
    }
    
    // 초기 클래스 설정
    content.classList.add('collapse');
    if (item.classList.contains('open')) content.classList.add('show');
    
    // 클릭 이벤트 바인딩
    title.onclick = () => {
      // 트랜지션 중이면 무시
      if (this._transitioning.has(item)) return;
      
      const isOpen = item.classList.contains('open');
      
      // multi 속성이 없으면 다른 아이템들 닫기
      if (!this.hasAttribute('multi')) {
        Array.from(this.children).forEach(i => {
          if (i !== item && i.classList.contains('open')) {
            i.classList.remove('open');
            this._hide(i.querySelector('.accordion-content'), i);
          }
        });
      }
      
      // 현재 아이템 토글
      item.classList.toggle('open');
      isOpen ? this._hide(content, item) : this._show(content, item);
    };
  }

  _show(content, item) {
    if (this._transitioning.has(item) || content.classList.contains('show')) return;
    
    // 트랜지션 시작
    this._transitioning.add(item);
    content.classList.remove('collapse');
    content.classList.add('collapsing');
    content.style.height = '0';
    
    // 브라우저 렌더링 후 높이 설정
    requestAnimationFrame(() => {
      content.style.height = content.scrollHeight + 'px';
    });
    
    // 트랜지션 완료 처리
    this._onTransitionEnd(content, () => {
      content.classList.remove('collapsing');
      content.classList.add('collapse', 'show');
      content.style.height = '';
      this._transitioning.delete(item);
    });
  }

  _hide(content, item) {
    if (this._transitioning.has(item) || !content.classList.contains('show')) return;
    
    // 트랜지션 시작
    this._transitioning.add(item);
    content.style.height = content.getBoundingClientRect().height + 'px';
    content.offsetHeight; // 강제 리플로우
    
    content.classList.add('collapsing');
    content.classList.remove('collapse', 'show');
    content.style.height = '';
    
    // 트랜지션 완료 처리
    this._onTransitionEnd(content, () => {
      content.classList.remove('collapsing');
      content.classList.add('collapse');
      this._transitioning.delete(item);
    });
  }

  _onTransitionEnd(element, callback) {
    // 트랜지션 종료 이벤트 한 번만 실행
    const handler = () => {
      callback();
      element.removeEventListener('transitionend', handler);
    };
    element.addEventListener('transitionend', handler);
  }
}

/* =========================
   site-countdown 커스텀 엘리먼트
=========================== */
class SiteCountdown extends HTMLElement {
  constructor() {
    super();
    this._interval = null;
    this._targetDate = null;
  }

  static get observedAttributes() {
    return ['data-target', 'data-format'];
  }

  connectedCallback() {
    this._render();
    this._start();
  }

  disconnectedCallback() {
    if (this._interval) {
      clearInterval(this._interval);
      this._interval = null;
    }
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (this.isConnected && oldVal !== newVal) {
      this._render();
      this._start();
    }
  }

  _render() {
    // 기존 클래스와 속성 보존
    const originalClasses = this.className;
    const originalAttributes = {};
    Array.from(this.attributes).forEach(attr => {
      if (!attr.name.startsWith('data-')) {
        originalAttributes[attr.name] = attr.value;
      }
    });
    
    // 기존 카운트다운 구조 확인
    const existingContainer = this.querySelector('.countdown-container, [data-countdown-container]');
    
    if (!existingContainer) {
      // 기존 구조가 없으면 새로 생성
      const format = this.getAttribute('data-format') || 'DHMS';
      
      this.innerHTML = `
        <div class="countdown-container">
          ${format.includes('D') ? '<div class="countdown-item"><span class="countdown-value" data-unit="days">00</span><span class="countdown-label">일</span></div>' : ''}
          ${format.includes('H') ? '<div class="countdown-item"><span class="countdown-value" data-unit="hours">00</span><span class="countdown-label">시간</span></div>' : ''}
          ${format.includes('M') ? '<div class="countdown-item"><span class="countdown-value" data-unit="minutes">00</span><span class="countdown-label">분</span></div>' : ''}
          ${format.includes('S') ? '<div class="countdown-item"><span class="countdown-value" data-unit="seconds">00</span><span class="countdown-label">초</span></div>' : ''}
        </div>
      `;
    }
    
    // 클래스와 속성 복원
    this.className = originalClasses;
    Object.entries(originalAttributes).forEach(([name, value]) => {
      this.setAttribute(name, value);
    });
  }

  _start() {
    if (this._interval) {
      clearInterval(this._interval);
      this._interval = null;
    }
    
    const target = this.getAttribute('data-target');
    if (!target) return;

    this._targetDate = this._parseDate(target);
    if (isNaN(this._targetDate.getTime())) {
      console.error('Invalid date format for site-countdown');
      return;
    }

    this._update();
    this._interval = setInterval(() => this._update(), 1000);
  }

  _parseDate(dateString) {
    // 간단한 포맷들을 표준 포맷으로 변환
    let processedDate = dateString;

    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
      processedDate = dateString + 'T00:00:00';
    } else if (/^\d{4}\/\d{2}\/\d{2}$/.test(dateString)) {
      processedDate = dateString.replace(/\//g, '-') + 'T00:00:00';
    } else if (/^\d{4}\.\d{2}\.\d{2}$/.test(dateString)) {
      processedDate = dateString.replace(/\./g, '-') + 'T00:00:00';
    } else if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(dateString)) {
      processedDate = dateString.replace(' ', 'T') + ':00';
    } else if (/^\d{4}\/\d{2}\/\d{2} \d{2}:\d{2}$/.test(dateString)) {
      processedDate = dateString.replace(/\//g, '-').replace(' ', 'T') + ':00';
    }

    return new Date(processedDate);
  }

  _update() {
    const now = new Date().getTime();
    const distance = this._targetDate.getTime() - now;

    // 시간이 지났어도 계속 카운트 (음수로 표시)
    const days = Math.floor(Math.abs(distance) / (1000 * 60 * 60 * 24));
    const hours = Math.floor((Math.abs(distance) % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((Math.abs(distance) % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((Math.abs(distance) % (1000 * 60)) / 1000);

    // 시간이 지났으면 "+" 표시
    const prefix = distance < 0 ? '+' : '';
    
    this._setValue('days', prefix + days.toString().padStart(2, '0'));
    this._setValue('hours', hours.toString().padStart(2, '0'));
    this._setValue('minutes', minutes.toString().padStart(2, '0'));
    this._setValue('seconds', seconds.toString().padStart(2, '0'));
  }

  _setValue(unit, value) {
    const element = this.querySelector(`[data-unit="${unit}"]`);
    if (element && element.textContent !== value) {
      element.textContent = value;
      element.parentElement.classList.add('updated');
      setTimeout(() => element.parentElement.classList.remove('updated'), 200);
    }
  }
}

/* =========================
   site-scroll-reveal 커스텀 엘리먼트
   스크롤 시 뷰포트에 들어올 때 애니메이션
=========================== */
class SiteScrollReveal extends HTMLElement {
  constructor() {
    super();
    this._observer = null;
    this._hasTriggered = false;
    this._isVisible = false;
    this._repeatMode = 'once';
  }

  connectedCallback() {
    // 기존 클래스와 속성 보존
    const originalClasses = this.className;
    const originalAttributes = {};
    Array.from(this.attributes).forEach(attr => {
      if (!attr.name.startsWith('data-')) {
        originalAttributes[attr.name] = attr.value;
      }
    });
    
    this._setupObserver();
    this._setInitialState();
    
    // 클래스와 속성 복원
    this.className = originalClasses;
    Object.entries(originalAttributes).forEach(([name, value]) => {
      this.setAttribute(name, value);
    });
  }

  disconnectedCallback() {
    if (this._observer) {
      this._observer.disconnect();
    }
  }

  _setInitialState() {
    const animation = this.getAttribute('data-animation') || 'fadeInUp';
    const duration = this.getAttribute('data-duration') || '0.6s';
    const delay = this.getAttribute('data-delay') || '0s';
    
    // 초기 스타일 설정
    this.style.transition = `all ${duration} ease-out ${delay}`;
    this.style.opacity = '0';
    
    // 애니메이션 타입별 초기 상태
    switch(animation) {
      case 'fadeIn':
        this.style.opacity = '0';
        this.style.transform = '';
        break;
      case 'fadeInUp':
        this.style.opacity = '0';
        this.style.transform = 'translateY(30px)';
        break;
      case 'fadeInDown':
        this.style.opacity = '0';
        this.style.transform = 'translateY(-30px)';
        break;
      case 'fadeInLeft':
        this.style.opacity = '0';
        this.style.transform = 'translateX(-30px)';
        break;
      case 'fadeInRight':
        this.style.opacity = '0';
        this.style.transform = 'translateX(30px)';
        break;
      case 'zoomIn':
        this.style.opacity = '0';
        this.style.transform = 'scale(0.8)';
        break;
      case 'slideInUp':
        this.style.opacity = '1';
        this.style.transform = 'translateY(100%)';
        break;
      case 'slideInLeft':
        this.style.opacity = '1';
        this.style.transform = 'translateX(-100%)';
        break;
    }
  }

  _setupObserver() {
    const threshold = parseFloat(this.getAttribute('data-threshold') || '0.1');
    
    // 반복 모드 설정 (하위 호환성을 위해 data-once도 지원)
    const repeat = this.getAttribute('data-repeat') || 
                  (this.getAttribute('data-once') === 'false' ? 'always' : 'once');
    
    this._repeatMode = repeat;
    
    this._observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          // 반복 모드에 따른 실행 로직
          switch(this._repeatMode) {
            case 'once':
              if (!this._hasTriggered) {
                this._reveal();
                this._hasTriggered = true;
              }
              break;
            case 'always':
              this._reveal();
              this._hasTriggered = true;
              break;
            case 'visible':
              if (!this._isVisible) {
                this._reveal();
                this._isVisible = true;
                this._hasTriggered = true;
              }
              break;
          }
        } else {
          // 뷰포트에서 벗어났을 때의 처리
          if (this._repeatMode === 'always' || this._repeatMode === 'visible') {
            this._hide();
            if (this._repeatMode === 'visible') {
              this._isVisible = false;
            }
          }
        }
      });
    }, {
      threshold: threshold,
      rootMargin: '0px 0px -20px 0px'
    });
    
    this._observer.observe(this);
  }

  _reveal() {
    const animation = this.getAttribute('data-animation') || 'fadeInUp';
    
    this.style.opacity = '1';
    
    // 애니메이션 타입별 최종 상태
    switch(animation) {
      case 'fadeIn':
        this.style.transform = '';
        break;
      case 'fadeInUp':
      case 'fadeInDown':
      case 'fadeInLeft':
      case 'fadeInRight':
        this.style.transform = 'translateY(0) translateX(0)';
        break;
      case 'zoomIn':
        this.style.transform = 'scale(1)';
        break;
      case 'slideInUp':
      case 'slideInLeft':
        this.style.transform = 'translateY(0) translateX(0)';
        break;
      default:
        this.style.transform = 'translateY(0) translateX(0) scale(1)';
    }
    
    // 커스텀 이벤트 발생
    this.dispatchEvent(new CustomEvent('revealed', { 
      detail: { element: this } 
    }));
  }

  _hide() {
    this._setInitialState();
  }
}

/* =========================
   site-parallax 커스텀 엘리먼트
   패럴랙스 스크롤 효과
=========================== */
class SiteParallax extends HTMLElement {
  constructor() {
    super();
    this._ticking = false;
    this._isIntersecting = false;
  }

  connectedCallback() {
    // 기존 클래스와 속성 보존
    const originalClasses = this.className;
    const originalAttributes = {};
    Array.from(this.attributes).forEach(attr => {
      if (!attr.name.startsWith('data-')) {
        originalAttributes[attr.name] = attr.value;
      }
    });
    
    this._setupParallax();
    this._setupIntersectionObserver();
    this._bindEvents();
    
    // 클래스와 속성 복원
    this.className = originalClasses;
    Object.entries(originalAttributes).forEach(([name, value]) => {
      this.setAttribute(name, value);
    });
  }

  disconnectedCallback() {
    window.removeEventListener('scroll', this._onScroll);
    window.removeEventListener('resize', this._onResize);
    if (this._observer) {
      this._observer.disconnect();
    }
  }

  _setupIntersectionObserver() {
    this._observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          this._isIntersecting = entry.isIntersecting;
        });
      },
      { 
        rootMargin: '100px 0px',
        threshold: 0 
      }
    );
    this._observer.observe(this);
  }

  _setupParallax() {
    this._speed = parseFloat(this.getAttribute('data-speed')) || 0.5;
    this._direction = this.getAttribute('data-direction') || 'up';
  }

  _bindEvents() {
    this._onScroll = this._handleScroll.bind(this);
    this._onResize = this._handleResize.bind(this);

    window.addEventListener('scroll', this._onScroll, { passive: true });
    window.addEventListener('resize', this._onResize, { passive: true });
    this._updateParallax(); // 초기 위치 설정
  }

  _handleScroll() {
    if (!this._isIntersecting) return; // 성능 최적화
    
    if (!this._ticking) {
      requestAnimationFrame(() => {
        this._updateParallax();
        this._ticking = false;
      });
      this._ticking = true;
    }
  }

  _handleResize() {
    this._updateParallax();
  }

  _updateParallax() {
    if (!this._isIntersecting) return; // 화면에 보이지 않으면 계산하지 않음
    
    const rect = this.getBoundingClientRect();
    const windowHeight = window.innerHeight;
    const elementHeight = rect.height;
    
    // 스크롤 진행률 계산 (-1에서 1 사이)
    const scrollProgress = (windowHeight - rect.top) / (windowHeight + elementHeight);
    const translateValue = (scrollProgress - 0.5) * Math.abs(this._speed) * 100;
    
    // 음수 속도일 경우 반대 방향으로 움직임
    const finalTranslateValue = this._speed < 0 ? -translateValue : translateValue;
    
    let transform = '';
    switch(this._direction) {
      case 'up':
        transform = `translateY(${-finalTranslateValue}px)`;
        break;
      case 'down':
        transform = `translateY(${finalTranslateValue}px)`;
        break;
      case 'left':
        transform = `translateX(${-finalTranslateValue}px)`;
        break;
      case 'right':
        transform = `translateX(${finalTranslateValue}px)`;
        break;
    }
    
    this.style.transform = transform;
  }
}

/* =========================
   site-scroll-progress 커스텀 엘리먼트
   스크롤 진행률 표시 바
=========================== */
class SiteScrollProgress extends HTMLElement {
  constructor() {
    super();
    this._ticking = false;
  }

  connectedCallback() {
    // 기존 클래스와 속성 보존
    const originalClasses = this.className;
    const originalAttributes = {};
    Array.from(this.attributes).forEach(attr => {
      if (!attr.name.startsWith('data-')) {
        originalAttributes[attr.name] = attr.value;
      }
    });
    
    this._render();
    this._bindEvents();
    this._updateProgress();
    
    // 클래스와 속성 복원
    this.className = originalClasses;
    Object.entries(originalAttributes).forEach(([name, value]) => {
      this.setAttribute(name, value);
    });
  }

  disconnectedCallback() {
    window.removeEventListener('scroll', this._onScroll);
    window.removeEventListener('resize', this._onResize);
  }

  _render() {
    const position = this.getAttribute('data-position') || 'top'; // top, bottom
    const height = this.getAttribute('data-height') || '4px';
    const color = this.getAttribute('data-color') || '#007bff';
    const target = this.getAttribute('data-target'); // 특정 요소의 스크롤 진행률
    
    this.innerHTML = `
      <div class="scroll-progress-bar" style="
        position: fixed;
        ${position}: 0;
        left: 0;
        width: 0%;
        height: ${height};
        background-color: ${color};
        z-index: 9999;
        transition: width 0.1s ease-out;
      "></div>
    `;
    
    this._progressBar = this.querySelector('.scroll-progress-bar');
    this._target = target;
    this._onScroll = this._handleScroll.bind(this);
    this._onResize = this._handleResize.bind(this);
  }

  _bindEvents() {
    window.addEventListener('scroll', this._onScroll, { passive: true });
    window.addEventListener('resize', this._onResize, { passive: true });
  }

  _handleScroll() {
    if (!this._ticking) {
      requestAnimationFrame(() => {
        this._updateProgress();
        this._ticking = false;
      });
      this._ticking = true;
    }
  }

  _handleResize() {
    this._updateProgress();
  }

  _updateProgress() {
    let scrollProgress = 0;
    
    if (this._target) {
      // 특정 요소 기준으로 진행률 계산
      const targetElement = document.querySelector(this._target);
      if (targetElement) {
        const rect = targetElement.getBoundingClientRect();
        const elementTop = rect.top + window.pageYOffset;
        const elementHeight = rect.height;
        const windowHeight = window.innerHeight;
        const scrollTop = window.pageYOffset;
        
        const startScroll = elementTop - windowHeight;
        const endScroll = elementTop + elementHeight;
        const currentScroll = scrollTop;
        
        scrollProgress = Math.max(0, Math.min(1, 
          (currentScroll - startScroll) / (endScroll - startScroll)
        ));
      }
    } else {
      // 전체 페이지 기준으로 진행률 계산
      const scrollTop = window.pageYOffset;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      scrollProgress = scrollTop / docHeight;
    }
    
    this._progressBar.style.width = `${scrollProgress * 100}%`;
    
    // 커스텀 이벤트 발생
    this.dispatchEvent(new CustomEvent('progress', { 
      detail: { progress: scrollProgress } 
    }));
  }
}

/* =========================
   site-sticky 커스텀 엘리먼트
   스크롤 시 고정되는 요소
=========================== */
class SiteSticky extends HTMLElement {
  constructor() {
    super();
    this._observer = null;
    this._isSticky = false;
  }

  connectedCallback() {
    // 기존 클래스와 속성 보존
    const originalClasses = this.className;
    const originalAttributes = {};
    Array.from(this.attributes).forEach(attr => {
      if (!attr.name.startsWith('data-')) {
        originalAttributes[attr.name] = attr.value;
      }
    });
    
    this._setupSticky();
    
    // 클래스와 속성 복원
    this.className = originalClasses;
    Object.entries(originalAttributes).forEach(([name, value]) => {
      this.setAttribute(name, value);
    });
  }

  disconnectedCallback() {
    if (this._observer) {
      this._observer.disconnect();
    }
  }

  _setupSticky() {
    const top = this.getAttribute('data-top') || '0px';
    const zIndex = this.getAttribute('data-z-index') || '1000';
    
    // 스타일 설정
    this.style.position = 'sticky';
    this.style.top = top;
    this.style.zIndex = zIndex;
    
    // Intersection Observer로 sticky 상태 감지
    this._observer = new IntersectionObserver(
      ([entry]) => {
        const wasSticky = this._isSticky;
        this._isSticky = entry.intersectionRatio < 1;
        
        if (wasSticky !== this._isSticky) {
          this.classList.toggle('is-sticky', this._isSticky);
          
          // 커스텀 이벤트 발생
          this.dispatchEvent(new CustomEvent(this._isSticky ? 'stuck' : 'unstuck', {
            detail: { element: this, isSticky: this._isSticky }
          }));
        }
      },
      { threshold: [1] }
    );
    
    this._observer.observe(this);
  }
}

/* =========================
   site-scroll-color 커스텀 엘리먼트
   스크롤에 따른 색상 변화
=========================== */
class SiteScrollColor extends HTMLElement {
  constructor() {
    super();
    this._ticking = false;
    this._observer = null;
  }

  connectedCallback() {
    // 기존 클래스와 속성 보존
    const originalClasses = this.className;
    const originalAttributes = {};
    Array.from(this.attributes).forEach(attr => {
      if (!attr.name.startsWith('data-')) {
        originalAttributes[attr.name] = attr.value;
      }
    });
    
    this._setupColorChange();
    this._bindEvents();
    
    // 클래스와 속성 복원
    this.className = originalClasses;
    Object.entries(originalAttributes).forEach(([name, value]) => {
      this.setAttribute(name, value);
    });
  }

  disconnectedCallback() {
    window.removeEventListener('scroll', this._onScroll);
    if (this._observer) {
      this._observer.disconnect();
    }
  }

  _setupColorChange() {
    this._fromColor = this.getAttribute('data-from') || '#ff0000';
    this._toColor = this.getAttribute('data-to') || '#0000ff';
    this._property = this.getAttribute('data-property') || 'background-color'; // background-color, color, border-color
    this._trigger = this.getAttribute('data-trigger') || 'viewport'; // viewport, element
    
    this._onScroll = this._handleScroll.bind(this);
    
    if (this._trigger === 'element') {
      this._setupIntersectionObserver();
    }
    
    this._updateColor();
  }

  _setupIntersectionObserver() {
    this._observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          this._progress = entry.intersectionRatio;
          this._updateColor();
        });
      },
      { threshold: Array.from({length: 101}, (_, i) => i / 100) }
    );
    this._observer.observe(this);
  }

  _bindEvents() {
    if (this._trigger === 'viewport') {
      window.addEventListener('scroll', this._onScroll, { passive: true });
    }
  }

  _handleScroll() {
    if (!this._ticking) {
      requestAnimationFrame(() => {
        this._updateColor();
        this._ticking = false;
      });
      this._ticking = true;
    }
  }

  _updateColor() {
    let progress = 0;
    
    if (this._trigger === 'viewport') {
      // 뷰포트 기준 진행률 계산
      const rect = this.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const elementHeight = rect.height;
      
      if (rect.bottom >= 0 && rect.top <= windowHeight) {
        progress = Math.max(0, Math.min(1, 
          (windowHeight - rect.top) / (windowHeight + elementHeight)
        ));
      }
    } else {
      // Intersection Observer에서 설정된 progress 사용
      progress = this._progress || 0;
    }
    
    const color = this._interpolateColor(this._fromColor, this._toColor, progress);
    // 내부 첫 번째 자식에 스타일 적용, 없으면 자기 자신에 적용
    const target = this.firstElementChild || this;
    target.style[this._property] = color;
    
    // 커스텀 이벤트 발생
    this.dispatchEvent(new CustomEvent('colorchange', {
      detail: { progress, color, property: this._property }
    }));
  }

  _interpolateColor(color1, color2, factor) {
    const rgb1 = this._hexToRgb(color1);
    const rgb2 = this._hexToRgb(color2);
    
    if (!rgb1 || !rgb2) return color1;
    
    const r = Math.round(rgb1.r + (rgb2.r - rgb1.r) * factor);
    const g = Math.round(rgb1.g + (rgb2.g - rgb1.g) * factor);
    const b = Math.round(rgb1.b + (rgb2.b - rgb1.b) * factor);
    
    return `rgb(${r}, ${g}, ${b})`;
  }

  _hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  }
}

/* =========================
   site-scroll-typewriter 커스텀 엘리먼트
   스크롤에 따른 텍스트 타이핑 효과
=========================== */
class SiteScrollTypewriter extends HTMLElement {
  constructor() {
    super();
    this._observer = null;
    this._isTyping = false;
    this._currentIndex = 0;
  }

  connectedCallback() {
    // 기존 클래스와 속성 보존
    const originalClasses = this.className;
    const originalAttributes = {};
    Array.from(this.attributes).forEach(attr => {
      if (!attr.name.startsWith('data-')) {
        originalAttributes[attr.name] = attr.value;
      }
    });
    
    this._setupTypewriter();
    
    // 클래스와 속성 복원
    this.className = originalClasses;
    Object.entries(originalAttributes).forEach(([name, value]) => {
      this.setAttribute(name, value);
    });
  }

  disconnectedCallback() {
    if (this._observer) {
      this._observer.disconnect();
    }
    if (this._typingInterval) {
      clearInterval(this._typingInterval);
    }
  }

  _setupTypewriter() {
    this._text = this.getAttribute('data-text') || this.textContent || '';
    this._speed = parseInt(this.getAttribute('data-speed')) || 50; // ms per character
    this._trigger = this.getAttribute('data-trigger') || 'viewport'; // viewport만 지원
    this._cursor = this.getAttribute('data-cursor') !== 'false'; // 커서 표시 여부
    
    if (!this.querySelector('.typewriter-text')) {
      if (this._cursor) {
        this.innerHTML = '<span class="typewriter-text"></span><span class="typewriter-cursor">|</span>';
        this._addCursorStyles();
      } else {
        this.innerHTML = '<span class="typewriter-text"></span>';
      }
    }
    this._textElement = this.querySelector('.typewriter-text');
    
    this._setupIntersectionObserver();
  }

  _addCursorStyles() {
    if (!document.querySelector('#typewriter-cursor-style')) {
      const style = document.createElement('style');
      style.id = 'typewriter-cursor-style';
      style.textContent = `
        .typewriter-cursor {
          animation: typewriter-blink 1s infinite;
          opacity: 1;
        }
        @keyframes typewriter-blink {
          0%, 50% { opacity: 1; }
          51%, 100% { opacity: 0; }
        }
      `;
      document.head.appendChild(style);
    }
  }

  _setupIntersectionObserver() {
    this._observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && !this._isTyping) {
            this._startTyping();
          }
        });
      },
      { threshold: 0.5 }
    );
    this._observer.observe(this);
  }

  _startTyping() {
    if (this._isTyping) return;
    
    this._isTyping = true;
    this._currentIndex = 0;
    this._textElement.textContent = '';
    
    this._typingInterval = setInterval(() => {
      if (this._currentIndex < this._text.length) {
        this._textElement.textContent += this._text[this._currentIndex];
        this._currentIndex++;
        
        // 커스텀 이벤트 발생
        this.dispatchEvent(new CustomEvent('typewriter-progress', {
          detail: { 
            progress: this._currentIndex / this._text.length,
            currentText: this._textElement.textContent,
            character: this._text[this._currentIndex - 1]
          }
        }));
      } else {
        clearInterval(this._typingInterval);
        this._isTyping = false;
        
        // 완료 이벤트 발생
        this.dispatchEvent(new CustomEvent('typewriter-complete', {
          detail: { text: this._text }
        }));
      }
    }, this._speed);
  }

  // 공개 메서드들
  reset() {
    this._currentIndex = 0;
    this._textElement.textContent = '';
    this._isTyping = false;
    if (this._typingInterval) {
      clearInterval(this._typingInterval);
    }
  }

  type() {
    this.reset();
    this._startTyping();
  }
}

// 커스텀 엘리먼트 등록
customElements.define('site-swiper', SiteSwiper);
customElements.define('site-modal', SiteModal);
customElements.define('site-tabs', SiteTabs);
customElements.define('site-toast', SiteToast);
customElements.define('site-accordion', SiteAccordion);
customElements.define('site-countdown', SiteCountdown);
customElements.define('site-scroll-reveal', SiteScrollReveal);
customElements.define('site-parallax', SiteParallax);
customElements.define('site-scroll-progress', SiteScrollProgress);
customElements.define('site-sticky', SiteSticky);
customElements.define('site-scroll-color', SiteScrollColor);
customElements.define('site-scroll-typewriter', SiteScrollTypewriter);