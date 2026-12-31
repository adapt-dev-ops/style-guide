/**
 * 사이트 포워딩 스크립트
 * 
 * 사용 방법:
 * 카페24에 아래 스크립트 추가:
 * <script src="https://d3eb4iplp7zplj.cloudfront.net/js/site-forwarding.js"></script>
 * 
 * → style-guide 저장소의 assets/js/site-forwarding.js가 자동으로 업데이트됨
 * → 설정이 스크립트에 직접 포함되어 있어 별도 fetch 불필요
 * → 상단 띠배너: FORWARDING_SETTINGS 행에 "banners" 추가 (사용법은 applyDateVisibility 주석)
 */
 
(function() {
  'use strict';
  const BRAND_MAP = {
    'food-ology.co.kr': '푸드',
    'obge.co.kr': '오브제',
    '95problems.com': '95',
    'full-y.co.kr': '풀리',
    '8apm.co.kr': '8apm',
    'drdayr.co.kr': 'drdayr',
    'epais.kr': '에이페',
    'duorexin.com': '듀오렉신',
    'm.drdayr.co.kr': 'drdayr',
    'm.food-ology.co.kr': '푸드',
    'm.obge.co.kr': '오브제',
    'm.95problems.com': '95',
    'manfidence.cafe24.com': '푸드',
    'obge.cafe24.com': '오브제',
    'problem95.cafe24.com': '95',
    'fully08.cafe24.com': '풀리',
    'apm8.cafe24.com': 'drdayr',
    'epais2.cafe24.com': '에이페'
  }; 

  /**
  * 포워딩 설정 (Lambda가 자동으로 업데이트)
  */
  const FORWARDING_SETTINGS = [
    {
      "brands": [
        "푸드"
      ],
      "openDays": [
        "토",
        "일"
      ],
      "landingUrl": "https://food-ology.co.kr/event/bestsale26.html",
      "targetPath": "/event/friendsale26.html",
      "banners": [
          // { "days": ["토", "일"], "text": "<i><em>2026년 마지막 적립금</em>으로 인기상품을 <em>최저가</em>에 구매하세요</i><p style='font-size: min(3.4vw, 24px); font-weight: 600; padding-bottom: 10px; color: #fff;'>보유 적립금에 따라 <em style='color: #FFFF0A;'>더 저렴한 금액</em>으로 구매 가능합니다!</p>", "blink": false }
          // { "days": ["수", "목"], "text": "<i>오늘종료! <em>내일부터 모든 상품이 정상가로 변경됩니다</em></i>", "blink": false },
          { "days": ["토", "일"], "text": "<i><em>신년맞이 최저가 당첨!</em>오늘만 선착순 무료증정까지!</i>", "class": "", "blink": false }
      ]
    },
    {
      "brands": [
        "푸드"
      ],
      "openDays": [
        "토",
        "일"
      ],
      "landingUrl": "https://food-ology.co.kr/event/bestsale26.html",
      "targetPath": "/event/friendsale26ver2.html",
      "banners": [
          // { "days": ["수", "목"], "text": "<i>오늘종료! <em>내일부터 모든 상품이 정상가로 변경됩니다</em></i>", "blink": false },
          { "days": ["토", "일"], "text": "<i><em>신년맞이 최저가 당첨!</em>오늘만 선착순 무료증정까지!</i>", "blink": false }
      ]
    },
    {
      "brands": [
        "푸드"
      ],
      "openDays": [
        "수",
        "목"
      ],
      "landingUrl": "https://food-ology.co.kr/event/bestsale26.html",
      "targetPath": "/event/secretsale.html",
      "banners": [
          { "days": ["수", "목"], "text": "<i><em>2026년 마지막 적립금</em>으로 인기상품을 <em>최저가</em>에 구매하세요</i><p style='font-size: min(3.4vw, 24px); font-weight: 600; padding-bottom: 10px; color: #fff;'>보유 적립금에 따라 <em style='color: #FFFF0A;'>더 저렴한 금액</em>으로 구매 가능합니다!</p>", "blink": false },
          // { "days": ["토", "일"], "text": "<i><em>2026년 마지막 적립금</em>으로 인기상품을 <em>최저가</em>에 구매하세요</i><p style='font-size: min(3.4vw, 24px); font-weight: 600; padding-bottom: 10px; color: #fff;'>보유 적립금에 따라 <em style='color: #FFFF0A;'>더 저렴한 금액</em>으로 구매 가능합니다!</p>", "blink": false }
      ]
    },
    {
      "brands": [
        "푸드"
      ],
      "openDays": [
        "수",
        "목"
      ],
      "landingUrl": "https://food-ology.co.kr/event/bestsale26.html",
      "targetPath": "/event/secretsalever2.html",
      "banners": [
        { "days": ["수", "목"], "text": "<i><em>2026년 마지막 적립금</em>으로 인기상품을 <em>최저가</em>에 구매하세요</i><p style='font-size: min(3.4vw, 24px); font-weight: 600; padding-bottom: 10px; color: #fff;'>보유 적립금에 따라 <em style='color: #FFFF0A;'>더 저렴한 금액</em>으로 구매 가능합니다!</p>", "blink": false },
        // { "days": ["토", "일"], "text": "<i><em>2026년 마지막 적립금</em>으로 인기상품을 <em>최저가</em>에 구매하세요</i><p style='font-size: min(3.4vw, 24px); font-weight: 600; padding-bottom: 10px; color: #fff;'>보유 적립금에 따라 <em style='color: #FFFF0A;'>더 저렴한 금액</em>으로 구매 가능합니다!</p>", "blink": false }
      ]
    },
    {
      "brands": [
        "푸드"
      ],
      "openDays": [
      ],
      "landingUrl": "https://food-ology.co.kr/event/bestsale26.html",
      "targetPath": "/event/comeback25.html"
    },
    {
      "brands": [
        "푸드"
      ],
      "openDays": [
        "수",
        "목",
        "토",
        "일"
      ],
      "landingUrl": "https://food-ology.co.kr/event/bestsale26.html",
      "targetPath": "/event/newfriend.html"
    },
    {
      "brands": [
        "푸드"
      ],
      "openDays": [],
      "landingUrl": "https://food-ology.co.kr/event/bestsale26.html",
      "targetPath": "/event/membershipsale.html"
    },
    {
      "brands": [
        "푸드"
      ],
      "openDays": [],
      "landingUrl": "https://food-ology.co.kr/event/bestsale26.html",
      "targetPath": "/event/specialmember.html"
    },
    {
      "brands": [
        "푸드"
      ],
      "openDays": [],
      "landingUrl": "https://food-ology.co.kr/event/bestsale26.html",
      "targetPath": "/event/familysale.html"
    },
    {
      "brands": [
        "푸드"
      ],
      "openDays": [],
      "landingUrl": "https://food-ology.co.kr/event/bestsale26.html",
      "targetPath": "/event/familysale.html?type=friendtalk"
    },
    {
      "brands": [
        "오브제"
      ],
      "openDays": [
        "토",
        "일"
      ],
      "landingUrl": "https://obge.co.kr/event/bestsale26.html",
      "targetPath": "/event/friendsale26.html",
      "banners": [
          // { "days": ["수", "목"], "text": "<i>오늘종료! <em>내일부터 모든 상품이 정상가로 변경됩니다</em></i>", "blink": false },
          { "days": ["토", "일"], "text": "<i><em>신년맞이 최저가 당첨!</em>오늘만 선착순 무료증정까지!</i>", "blink": false }
      ]
    },    
    {
      "brands": [
        "오브제"
      ],
      "openDays": [
        "수",
        "목"
      ],
      "landingUrl": "https://obge.co.kr/event/bestsale26.html",
      "targetPath": "/event/secretsale.html",
      "banners": [
        { "days": ["수", "목"], "text": "<i><em>2026년 마지막 적립금</em>으로 인기상품을 <em>최저가</em>에 구매하세요</i><p style='font-size: min(3.4vw, 24px); font-weight: 600; padding-bottom: 10px; color: #fff;'>보유 적립금에 따라 <em style='color: #FFFF0A;'>더 저렴한 금액</em>으로 구매 가능합니다!</p>", "blink": false },
        // { "days": ["토", "일"], "text": "<i><em>2026년 마지막 적립금</em>으로 인기상품을 <em>최저가</em>에 구매하세요</i><p style='font-size: min(3.4vw, 24px); font-weight: 600; padding-bottom: 10px; color: #fff;'>보유 적립금에 따라 <em style='color: #FFFF0A;'>더 저렴한 금액</em>으로 구매 가능합니다!</p>", "blink": false }
      ]      
    },
    {
      "brands": [
        "오브제"
      ],
      "openDays": [],
      "landingUrl": "https://obge.co.kr/event/bestsale26.html",
      "targetPath": "/event/comeback25.html"
    },
    {
      "brands": [
        "오브제"
      ],
      "openDays": [
        "수",
        "목",
        "토",
        "일"
      ],
      "landingUrl": "https://obge.co.kr/event/bestsale26.html",
      "targetPath": "/event/newfriend.html"
    },
    {
      "brands": [
        "오브제"
      ],
      "openDays": [],
      "landingUrl": "https://obge.co.kr/event/friendsale26.html",
      "targetPath": "/event/membershipsale.html"
    },
    {
      "brands": [
        "오브제"
      ],
      "openDays": [],
      "landingUrl": "https://obge.co.kr/event/friendsale26.html",
      "targetPath": "/event/specialmember.html"
    },
    {
      "brands": [
        "오브제"
      ],
      "openDays": [],
      "landingUrl": "https://obge.co.kr/event/bestsale26.html",
      "targetPath": "/event/familysale.html"
    },
    {
      "brands": [
        "오브제"
      ],
      "openDays": [],
      "landingUrl": "https://obge.co.kr/event/bestsale26.html",
      "targetPath": "/event/familysale.html?type=friendtalk"
    },
    {
      "brands": [
        "95"
      ],
      "openDays": [
        "토",
        "일"
      ],
      "landingUrl": "https://95problems.com/event/bestsale26.html",
      "targetPath": "/event/friendsale26.html",
      "banners": [
          // { "days": ["수", "목"], "text": "<i>오늘종료! <em>내일부터 모든 상품이 정상가로 변경됩니다</em></i>", "blink": false },
          { "days": ["토", "일"], "text": "<i><em>신년맞이 최저가 당첨!</em>오늘만 선착순 무료증정까지!</i>", "blink": false }
      ]
    },    
    {
      "brands": [
        "95"
      ],
      "openDays": [
        "수",
        "목"
      ],
      "landingUrl": "https://95problems.com/event/bestsale26.html",
      "targetPath": "/event/secretsale.html",
      "banners": [
        { "days": ["수", "목"], "text": "<i><em>2026년 마지막 적립금</em>으로 인기상품을 <em>최저가</em>에 구매하세요</i>", "blink": false },
        // { "days": ["토", "일"], "text": "<i><em>2026년 마지막 적립금</em>으로 인기상품을 <em>최저가</em>에 구매하세요</i>", "blink": false }
      ]      
    },
    {
      "brands": [
        "95"
      ],
      "openDays": [],
      "landingUrl": "https://95problems.com/event/bestsale26.html",
      "targetPath": "/event/comeback25.html"
    },
    {
      "brands": [
        "95"
      ],
      "openDays": [
        "수",
        "목",
        "토",
        "일"
      ],
      "landingUrl": "https://95problems.com/event/bestsale26.html",
      "targetPath": "/event/newfriend.html"
    },    
    {
      "brands": [
        "95"
      ],
      "openDays": [],
      "landingUrl": "https://95problems.com/event/bestsale26.html",
      "targetPath": "/event/familysale.html"
    },
    {
      "brands": [
        "95"
      ],
      "openDays": [],
      "landingUrl": "https://95problems.com/event/bestsale26.html",
      "targetPath": "/event/familysale.html?type=friendtalk"
    },
    {
      "brands": [
        "풀리"
      ],
      "openDays": [
        "토",
        "일"
      ],
      "landingUrl": "https://full-y.co.kr/event/bestsale26.html",
      "targetPath": "/event/friendsale26.html",
      "banners": [
          // { "days": ["수", "목"], "text": "<i>오늘종료! <em>내일부터 모든 상품이 정상가로 변경됩니다</em></i>", "blink": false },
          { "days": ["토", "일"], "text": "<i><em>신년맞이 최저가 당첨!</em>오늘만 선착순 무료증정까지!</i>", "blink": false }
      ]
    },    
    {
      "brands": [
        "풀리"
      ],
      "openDays": [
        "수",
        "목"
      ],
      "landingUrl": "https://full-y.co.kr/event/bestsale26.html",
      "targetPath": "/event/secretsale.html",
      "banners": [
        { "days": ["수", "목"], "text": "<i><em>2026년 마지막 적립금</em>으로 인기상품을 <em>최저가</em>에 구매하세요</i><p style='font-size: min(3.4vw, 24px); font-weight: 600; padding-bottom: 10px; color: #fff;'>보유 적립금에 따라 <em style='color: #FFFF0A;'>더 저렴한 금액</em>으로 구매 가능합니다!</p>", "blink": false },
        // { "days": ["토", "일"], "text": "<i><em>2026년 마지막 적립금</em>으로 인기상품을 <em>최저가</em>에 구매하세요</i><p style='font-size: min(3.4vw, 24px); font-weight: 600; padding-bottom: 10px; color: #fff;'>보유 적립금에 따라 <em style='color: #FFFF0A;'>더 저렴한 금액</em>으로 구매 가능합니다!</p>", "blink": false }
      ]      
    },
    {
      "brands": [
        "풀리"
      ],
      "openDays": [],
      "landingUrl": "https://full-y.co.kr/event/bestsale26.html",
      "targetPath": "/event/summerbf26.html"
    },
    {
      "brands": [
        "풀리"
      ],
      "openDays": [],
      "landingUrl": "https://full-y.co.kr/event/bestsale26.html",
      "targetPath": "/event/familysale.html"
    },
    {
      "brands": [
        "풀리"
      ],
      "openDays": [],
      "landingUrl": "https://full-y.co.kr/event/bestsale26.html",
      "targetPath": "/event/familysale.html?type=friendtalk"
    },
    {
      "brands": [
        "drdayr"
      ],
      "openDays": [
        "토",
        "일"
      ],
      "landingUrl": "https://drdayr.co.kr/product/list.html?cate_no=24",
      "targetPath": "/event/friendsale26.html",
      "banners": [
          // { "days": ["수", "목"], "text": "<i>오늘종료! <em>내일부터 모든 상품이 정상가로 변경됩니다</em></i>", "blink": false },
          { "days": ["토", "일"], "text": "<i><em>신년맞이 최저가 당첨!</em>오늘만 선착순 무료증정까지!</i>", "blink": false }
      ]        
    },    
    {
      "brands": [
        "drdayr"
      ],
      "openDays": [
        "수",
        "목"
      ],
      "landingUrl": "https://drdayr.co.kr/product/list.html?cate_no=24",
      "targetPath": "/event/secretsale.html",
      "banners": [
        { "days": ["수", "목"], "text": "<i><em>2026년 마지막 적립금</em>으로 인기상품을 <em>최저가</em>에 구매하세요</i><p style='font-size: min(3.4vw, 24px); font-weight: 600; padding-bottom: 10px; color: #fff;'>보유 적립금에 따라 <em style='color: #FFFF0A;'>더 저렴한 금액</em>으로 구매 가능합니다!</p>", "blink": false },
        // { "days": ["토", "일"], "text": "<i><em>2026년 마지막 적립금</em>으로 인기상품을 <em>최저가</em>에 구매하세요</i><p style='font-size: min(3.4vw, 24px); font-weight: 600; padding-bottom: 10px; color: #fff;'>보유 적립금에 따라 <em style='color: #FFFF0A;'>더 저렴한 금액</em>으로 구매 가능합니다!</p>", "blink": false }
      ]      
    },
    {
      "brands": [
        "drdayr"
      ],
      "openDays": [],
      "landingUrl": "https://drdayr.co.kr/product/list.html?cate_no=24",
      "targetPath": "/event/dayrfriendsale26.html"
    },
    {
      "brands": [
        "drdayr"
      ],
      "openDays": [],
      "landingUrl": "https://drdayr.co.kr/product/list.html?cate_no=24",
      "targetPath": "/product/list.html?cate_no=24&page_type=friendsale26"
    },
    {
      "brands": [
        "drdayr"
      ],
      "openDays": [],
      "landingUrl": "https://drdayr.co.kr/product/list.html?cate_no=51",
      "targetPath": "/product/list.html?cate_no=51&page_type=friendsale26"
    },
    {
      "brands": [
        "듀오렉신"
      ],
      "openDays": [],
      "landingUrl": "https://duorexin.com/product/detail.html?product_no=11",
      "targetPath": "/product/detail.html?product_no=32"
    },
    {
      "brands": [
        "듀오렉신"
      ],
      "openDays": [],
      "landingUrl": "https://duorexin.com/product/detail.html?product_no=11",
      "targetPath": "/product/detail.html?product_no=51"
    },
    {
      "brands": [
        "듀오렉신"
      ],
      "openDays": [],
      "landingUrl": "https://duorexin.com/product/detail.html?product_no=11",
      "targetPath": "/product/detail.html?product_no=52"
    },
    {
      "brands": [
        "듀오렉신"
      ],
      "openDays": [],
      "landingUrl": "https://duorexin.com/product/detail.html?product_no=11",
      "targetPath": "/product/detail.html?product_no=53"
    },
    {
      "brands": [
        "듀오렉신"
      ],
      "openDays": [],
      "landingUrl": "https://duorexin.com/product/detail.html?product_no=11",
      "targetPath": "/product/detail.html?product_no=54"
    },
    {
      "brands": [
        "에이페"
      ],
      "openDays": [
        "토",
        "일"
      ],
      "landingUrl": "https://epais.kr/product/detail.html?product_no=166",
      "targetPath": "/event/friendsale26.html",
      "banners": [
          // { "days": ["수", "목"], "text": "<i>오늘종료! <em>내일부터 모든 상품이 정상가로 변경됩니다</em></i>", "blink": false },
          { "days": ["토", "일"], "text": "<i><em>신년맞이 최저가 당첨!</em>오늘만 선착순 무료증정까지!</i>", "blink": false }
      ]
    },
    {
      "brands": [
        "에이페"
      ],
      "openDays": [
        "수",
        "목"
      ],
      "landingUrl": "https://epais.kr/product/detail.html?product_no=166",
      "targetPath": "/event/secretsale.html",
      "banners": [
        { "days": ["수", "목"], "text": "<i><em>2026년 마지막 적립금</em>으로 인기상품을 <em>최저가</em>에 구매하세요</i><p style='font-size: min(3.4vw, 24px); font-weight: 600; padding-bottom: 10px; color: #fff;'>보유 적립금에 따라 <em style='color: #FFFF0A;'>더 저렴한 금액</em>으로 구매 가능합니다!</p>", "blink": false },
        // { "days": ["토", "일"], "text": "<i><em>2026년 마지막 적립금</em>으로 인기상품을 <em>최저가</em>에 구매하세요</i><p style='font-size: min(3.4vw, 24px); font-weight: 600; padding-bottom: 10px; color: #fff;'>보유 적립금에 따라 <em style='color: #FFFF0A;'>더 저렴한 금액</em>으로 구매 가능합니다!</p>", "blink": false }
      ]
    }
  ];




  /**
   * 호스트명에서 앞쪽 www. 제거 — apex와 www 접속을 동일하게 매칭할 때 사용
   */
  function hostnameWithoutWww(host) {
    return String(host || '').replace(/^www\./i, '');
  }

  /**
   * 현재 브랜드 감지 (경로 포함, 패턴 매칭 지원)
   */
  function getCurrentBrand() {
    const rawHostname = window.location.hostname;
    const hostname = hostnameWithoutWww(rawHostname);
    const pathname = window.location.pathname;
    const fullPath = hostname + pathname;

    console.log('[Forwarding] 브랜드 감지 시도 - hostname:', rawHostname, ', 매칭용 호스트:', hostname, ', pathname:', pathname, ', fullPath:', fullPath);
    
    // 1. 먼저 전체 경로(도메인 + 경로)로 매칭 시도 (패턴 매칭 포함)
    for (const [key, brand] of Object.entries(BRAND_MAP)) {
      if (key.includes('/')) {
        // 경로를 포함한 키인 경우
        // skin-skin으로 끝나는 경우 패턴 매칭 (skin-skin으로 시작하는 모든 경로)
        if (key.endsWith('/skin-skin')) {
          if (fullPath.startsWith(key)) {
            console.log('[Forwarding] 패턴 매칭 성공:', key, '→', brand, '(현재 경로:', fullPath, ')');
            return brand;
          }
        } else {
          // 정확한 경로 매칭
          if (fullPath.startsWith(key)) {
            console.log('[Forwarding] 경로 매칭 성공:', key, '→', brand);
            return brand;
          }
        }
      }
    }
    
    // 2. 경로 매칭 실패 시 도메인만으로 매칭
    const brandByHostname = BRAND_MAP[hostname];
    if (brandByHostname) {
      console.log('[Forwarding] 도메인 매칭 성공:', hostname, '→', brandByHostname);
      return brandByHostname;
    }
    
    console.log('[Forwarding] 브랜드 감지 실패 - 매칭되는 브랜드가 없습니다.');
    return null;
  }

  /**
   * 현재 요일 가져오기
   */
  function getCurrentDay() {
    const days = ['일', '월', '화', '수', '목', '금', '토'];
    return days[new Date().getDay()];
  }

  /**
   * 우회 키(관리자용) 확인 — 키 원문 대신 SHA-256 해시 앞 16자만 저장
   * URL 파라미터 이름을 하나씩 해시해서 BYPASS_HASH와 같으면 우회
   * 해시 기능이 없는 환경에서는 우회하지 않음(일반 고객과 같게 동작)
   */
  const BYPASS_HASH = 'cf0b854f5a17fdad';

  function checkBypass(callback) {
    const names = Array.from(new URLSearchParams(window.location.search).keys()).filter(Boolean);
    if (!names.length || !(window.crypto && window.crypto.subtle && window.TextEncoder)) {
      callback(false);
      return;
    }
    Promise.all(names.map(function(name) {
      return window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(name)).then(function(buf) {
        return Array.from(new Uint8Array(buf), function(x) { return ('0' + x.toString(16)).slice(-2); }).join('').slice(0, 16);
      });
    })).then(function(hashes) {
      callback(hashes.indexOf(BYPASS_HASH) !== -1);
    }, function() {
      callback(false);
    });
  }

  /**
   * 포워딩 체크 및 실행
   */
  function checkAndForward() {
    // 우회 파라미터 체크 (관리자용)
    checkBypass(function(isBypass) {
      if (isBypass) {
        console.log('[Forwarding] 우회 파라미터 감지. 리다이렉트 건너뜀.');
        return;
      }
      runForward();
    });
  }

  function runForward() {
    const currentBrand = getCurrentBrand();
    const currentDay = getCurrentDay();

    // 브랜드를 감지할 수 없으면 종료
    if (!currentBrand) {
      console.log('[Forwarding] 알 수 없는 브랜드 도메인:', window.location.hostname + window.location.pathname);
      return;
    }

    console.log('[Forwarding] 현재 브랜드:', currentBrand, '/ 요일:', currentDay);
    console.log('[Forwarding] 설정 개수:', FORWARDING_SETTINGS.length, '개');

    // 현재 페이지 경로 정보
    const currentPath = window.location.pathname;
    const currentSearch = window.location.search;
    const currentPathWithQuery = currentPath + currentSearch;
    const currentPathOnly = currentPath;

    // 무한 루프 방지: 제품 상세 페이지인 경우에만 적용
    // 이벤트 페이지는 연속 포워딩 허용 (friendsale → secretsale → bestsale 등)
    const currentFullUrl = window.location.href;
    const isProductDetailPage = currentPath.includes('/product/detail.html');
    
    if (isProductDetailPage) {
      // 제품 상세 페이지인 경우에만 무한루프 방지 적용
      for (const setting of FORWARDING_SETTINGS) {
        if (setting.landingUrl) {
          try {
            const landingUrlObj = new URL(setting.landingUrl);
            const currentUrlObj = new URL(currentFullUrl);
            
            // URL 비교 (도메인은 www. 무시 후 동일 여부, 경로·쿼리는 그대로 비교)
            const isLandingUrl =
              hostnameWithoutWww(landingUrlObj.hostname) === hostnameWithoutWww(currentUrlObj.hostname) &&
              landingUrlObj.pathname === currentUrlObj.pathname &&
              landingUrlObj.search === currentUrlObj.search;
            
            if (isLandingUrl) {
              console.log('[Forwarding] 현재 페이지가 랜딩 페이지입니다. 포워딩 건너뜀 (제품 상세 무한 루프 방지).');
              console.log('[Forwarding] 현재 URL:', currentFullUrl);
              console.log('[Forwarding] 랜딩 URL:', setting.landingUrl);
              return; // 제품 상세 랜딩 페이지에서는 포워딩하지 않음
            }
          } catch (e) {
            // URL 파싱 실패 시 무시하고 계속 진행
          }
        }
      }
    } else {
      // 이벤트 페이지 등은 무한루프 방지 건너뛰기 (연속 포워딩 허용)
      console.log('[Forwarding] 이벤트 페이지 감지 - 연속 포워딩 허용');
    }
    
    // 매칭되는 설정 찾기 (targetPath가 있는 설정을 우선적으로 매칭)
    // 1단계: targetPath가 있는 설정 중에서 매칭되는 것 찾기
    let matchedSetting = null;
    
    for (const setting of FORWARDING_SETTINGS) {
      // 브랜드 매칭
      if (!setting.brands || !setting.brands.includes(currentBrand)) {
        continue;
      }

      // targetPath가 지정된 경우에만 경로 매칭 확인
      if (setting.targetPath) {
        const targetPathOnly = setting.targetPath.split('?')[0];
        const targetPathWithQuery = setting.targetPath;
        const targetHasQuery = setting.targetPath.includes('?');
        
        let pathMatches = false;
        
        // targetPath에 쿼리 파라미터가 있는 경우: 개별 파라미터 비교
        if (targetHasQuery) {
          // 경로 부분 매칭 확인
          const pathPartMatches = 
            currentPathOnly === targetPathOnly || 
            currentPathOnly.endsWith(targetPathOnly);
          
          if (pathPartMatches) {
            // 쿼리 파라미터 개별 비교 (targetPath의 모든 파라미터가 현재 URL에 포함되어 있는지 확인)
            const targetQueryString = setting.targetPath.split('?')[1] || '';
            const targetParams = new URLSearchParams(targetQueryString);
            const currentParams = new URLSearchParams(currentSearch);
            
            let allParamsMatch = true;
            for (const [key, value] of targetParams.entries()) {
              if (currentParams.get(key) !== value) {
                allParamsMatch = false;
                break;
              }
            }
            
            pathMatches = allParamsMatch;
          }
        } else {
          // targetPath에 쿼리 파라미터가 없는 경우: 기존 로직 사용
          // 1. 정확한 매칭
          // 2. 경로 끝부분 매칭 (skin-skin249/event/friendsale25.html → /event/friendsale25.html)
          // 3. 쿼리 파라미터 고려한 매칭
          pathMatches = 
            // 정확한 매칭
            currentPathWithQuery === targetPathWithQuery ||
            currentPathOnly === targetPathOnly ||
            // 경로 끝부분 매칭 (테스트 도메인의 /skin-skin249 같은 앞쪽 경로 무시)
            currentPathWithQuery.endsWith(targetPathWithQuery) ||
            currentPathOnly.endsWith(targetPathOnly) ||
            // 쿼리 파라미터가 있는 경우
            currentPathWithQuery.startsWith(targetPathWithQuery + '?') ||
            currentPathWithQuery.startsWith(targetPathWithQuery + '&') ||
            // 경로 끝부분 + 쿼리 파라미터 조합
            (currentPathOnly.endsWith(targetPathOnly) && currentPathWithQuery.includes('?'));
        }
        
        if (pathMatches) {
          console.log('[Forwarding] 경로 매칭 성공 (targetPath 있음):', setting.targetPath, '← 현재 경로:', currentPathWithQuery);
          matchedSetting = setting;
          break; // targetPath가 있는 설정을 찾으면 즉시 사용
        }
      }
    }
    
    // 2단계: targetPath가 있는 설정을 찾지 못한 경우, targetPath가 없는 설정으로 보조 매칭
    if (!matchedSetting) {
      for (const setting of FORWARDING_SETTINGS) {
        // 브랜드 매칭
        if (!setting.brands || !setting.brands.includes(currentBrand)) {
          continue;
        }

        // targetPath가 없는 설정만 선택 (모든 페이지에서 작동)
        if (!setting.targetPath) {
          console.log('[Forwarding] 기본 설정 매칭 (targetPath 없음 = 모든 페이지)');
          matchedSetting = setting;
          break;
        }
      }
    }
    
    // 매칭된 설정이 없으면 종료
    if (!matchedSetting) {
      console.log('[Forwarding] 매칭되는 설정이 없습니다.');
      return;
    }
    
    const setting = matchedSetting;
    console.log('[Forwarding] 브랜드 매칭:', setting.brands);

      // 플친 오픈일 체크 (플친 오픈일이면 포워딩 안 함)
      const openDays = setting.openDays || setting.excludeDays; // 호환성 유지
      if (openDays && openDays.includes(currentDay)) {
        console.log('[Forwarding]', currentDay + '은(는) 플친 오픈일입니다. 포워딩 건너뜀.');
        return;
      }

      // 플친 오픈일이 아닌 요일이면 랜딩 URL로 이동
      console.log('[Forwarding]', currentDay + '은(는) 플친 오픈일이 아닙니다. 포워딩 실행!');
      console.log('[Forwarding] 리다이렉트:', setting.landingUrl);
      
      // 리다이렉트 실행
      setTimeout(function() {
        window.location.href = setting.landingUrl;
      }, 100);
  }

  /**
   * 상단 띠배너 노출 제어 — FORWARDING_SETTINGS 행의 banners
   * (기존 data-reserved-day / data-remove-day 속성 방식은 쓰지 않음. 이 함수로 대체)
   *
   * [페이지] 빈 자리 하나만 둠
   *   div class="Emergency top-alert-banner hide" data-forwarding-banner
   *   ※ data-common-reserved-day 같은 site-ui.js 속성은 붙이지 말 것 (site-ui.js가 먼저 지울 수 있음)
   *
   * [설정] 같은 브랜드 + targetPath 행에 적음
   *   "banners": [
   *     { "days": ["수", "목"], "text": "메시지 받으신 회원님 한정! <em>블프 최저가 혜택</em>", "blink": false },
   *     { "days": ["토", "일"], "text": "오늘종료! <em>내일부터 정상가</em>", "blink": true },
   *     { "days": ["월"], "text": "주말 특가!", "class": "type-weekend is-large" }
   *   ]
   *   · days  : 노출 요일 (openDays처럼 배열). 오늘이 든 항목이 없으면 띠배너 숨김
   *   · 같은 요일이 여러 항목에 있으면 위에 적은 항목 사용
   *   · text  : 태그 사용 가능 (노란 강조는 <em>…</em>, 줄바꿈은 <br> 등). 전체를 <i>로 자동으로 감쌈
   *             → 이미 <i>…</i>로 감싸 적었으면 한 번 더 감싸지 않음
   *             → 태그 속성에 따옴표가 필요하면 작은따옴표 사용 (ex. <span style='color:red'>)
   *   · blink : true면 깜빡임(no-ani 클래스 제거), false거나 안 적으면 깜빡임 없음(no-ani 추가)
   *   · class : (선택) 띠배너에 추가할 클래스. 공백으로 구분한 문자열("a b") 또는 배열(["a","b"])
   *             → 안 적으면 아무것도 추가하지 않음 (기존 동작 그대로)
   *             → blink와 별개로 동작하며, 'hide'와 클래스명으로 쓸 수 없는 값은 무시됨
   *             → 클래스의 스타일은 스킨 CSS에 따로 정의해야 함
   *   · 요일은 사용자 PC 시간 기준
   */
  function applyDateVisibility() {
    var el = document.querySelector('[data-forwarding-banner]');
    if (!el) return;

    var currentBrand = getCurrentBrand();
    if (!currentBrand) return;

    var DAYS = ['일', '월', '화', '수', '목', '금', '토'];
    var currentDay = getCurrentDay();

    function hideBanner(reason) {
      el.classList.add('hide');
      console.log('[Forwarding] 띠배너 숨김 -', reason);
    }

    // banner.class → 추가할 클래스 배열 ("a b" 문자열 / ["a","b"] 배열 모두 허용)
    // 클래스명으로 쓸 수 없는 값과 노출 제어용 'hide'는 제외
    function toClassList(value) {
      var arr = Array.isArray(value) ? value : String(value == null ? '' : value).split(/\s+/);
      return arr.filter(function(c) {
        return typeof c === 'string' && /^[A-Za-z_][\w-]*$/.test(c) && c !== 'hide';
      });
    }

    // targetPath 비교: 경로 끝부분 + (있으면) 쿼리 파라미터까지
    function matchesTargetPath(targetPath) {
      var parts = targetPath.split('?');
      if (!window.location.pathname.endsWith(parts[0])) return false;
      if (!parts[1]) return true;
      var currentParams = new URLSearchParams(window.location.search);
      var ok = true;
      new URLSearchParams(parts[1]).forEach(function(value, key) {
        if (currentParams.get(key) !== value) ok = false;
      });
      return ok;
    }

    // 이 페이지의 banners가 있는 행 찾기 (쿼리까지 지정한 행 우선)
    var row = null;
    for (var i = 0; i < FORWARDING_SETTINGS.length; i++) {
      var s = FORWARDING_SETTINGS[i];
      if (!s.brands || !s.brands.includes(currentBrand)) continue;
      if (!s.targetPath || !Array.isArray(s.banners)) continue;
      if (!matchesTargetPath(s.targetPath)) continue;
      if (!row || (s.targetPath.includes('?') && !row.targetPath.includes('?'))) row = s;
    }
    if (!row) {
      console.log('[Forwarding] 띠배너 설정 없음 - 그대로 둠');
      return;
    }

    // 오늘 요일이 든 첫 번째 항목
    var banner = null;
    for (var k = 0; k < row.banners.length; k++) {
      var b = row.banners[k] || {};
      var days = Array.isArray(b.days) ? b.days : [];
      var badDays = days.filter(function(d) { return DAYS.indexOf(d) === -1; });
      if (!days.length || badDays.length) {
        console.warn('[Forwarding] 띠배너 days 형식 오류 - 항목 건너뜀:', b);
        continue;
      }
      if (days.indexOf(currentDay) === -1) continue;
      if (!b.text) {
        console.warn('[Forwarding] 띠배너 text 없음 - 항목 건너뜀:', b);
        continue;
      }
      banner = b;
      break;
    }
    if (!banner) return hideBanner('오늘(' + currentDay + ') 노출할 항목 없음');

    // 문구 채우기: 태그 그대로 넣고 <i>로 감쌈 (이미 <i>…</i> 하나로 적었으면 그대로)
    var text = String(banner.text).trim();
    el.innerHTML = text;
    var alreadyI = el.childNodes.length === 1 && el.firstChild.nodeName === 'I';
    // if (!alreadyI) el.innerHTML = '<i>' + text + '</i>';
    // 임시 구조 변경 - 261224
    if (!alreadyI) el.innerHTML = text;

    // 깜빡임: blink true면 no-ani 제거, 아니면 추가
    el.classList.toggle('no-ani', banner.blink !== true);
    el.classList.remove('hide');

    // 추가 클래스: banner.class에 적은 클래스를 더함 (없으면 아무 일도 안 함)
    var extraClasses = toClassList(banner.class);
    extraClasses.forEach(function(c) { el.classList.add(c); });

    console.log('[Forwarding] 띠배너 노출:', currentDay, '→', text, '/ blink:', banner.blink === true, '/ class:', extraClasses.join(' ') || '(없음)');
  }

  // 띠배너 처리 중 오류가 나도 포워딩은 계속되게
  function runDateVisibility() {
    try {
      applyDateVisibility();
    } catch (e) {
      console.warn('[Forwarding] 띠배너 처리 오류:', e);
    }
  }

  // 페이지 로드 시 실행
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      runDateVisibility();
      checkAndForward();
    });
  } else {
    runDateVisibility();
    checkAndForward();
  }
})();