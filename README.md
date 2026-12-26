# 🌘 개기일식 추격대 (Eclipse Chaser)

2026년 8월 12일 개기일식의 그림자 길로 돌아가, 구름을 피해 달리고 필터와 노출을 맞춰 다이아몬드 링을 찍는 3D 촬영 게임입니다. API 키 없이 끝까지 플레이할 수 있습니다.

**바로 플레이:** https://djai32521.github.io/Eclipse_Chaser/
**데모 모드(AI 심사위원을 사전 준비된 예시로 체험):** https://djai32521.github.io/Eclipse_Chaser/?demo

![개기일식 추격대 게임 화면](docs/game_ko.png)

> ⚠️ **안전:** 실제 일식에서는 해가 완전히 가려진 개기 동안만 맨눈으로 볼 수 있습니다. 부분식 내내, 그리고 다이아몬드 링이 보이는 동안에도 일식 안경을 쓰고 카메라에는 태양 필터를 끼우세요. 게임 속 필터 타이밍은 카메라 센서 이야기이며 눈에는 적용되지 않습니다.

## 주요 기능

| 기능 | 설명 |
|---|---|
| 🌍 3D 지구와 달 그림자 | 본그림자와 반그림자가 실제 시각대로 지나갑니다. 관측지 여섯 곳의 개기 지속 시간, 해의 높이, 시작 시각을 비교해 고릅니다 |
| 🚙 구름 추격 | 12초 안에 구름 틈으로 이동합니다. 중심선에서 멀어지면 개기가 짧아지고, 한계선을 넘으면 개기가 사라집니다 |
| 📷 일식 촬영 | 부분식, 베일리의 구슬, 다이아몬드 링, 채층, 안팎의 코로나, 두 번째 링까지 일곱 장면. 순간마다 필터와 노출이 다릅니다 |
| 🔥 필터와 센서 열 | 해가 드러나 있는데 필터를 벗기면 센서가 뜨거워지고, 늦으면 타 버립니다 |
| 🌬️ 관측지마다 새 조건 | 돌풍, 배의 흔들림, 얇은 구름, 능선, 지평선의 붉은 해 |
| 🪐 개기의 하늘 | 어두워진 하늘에서 금성·목성·수성을 찾습니다. 위치는 그날의 계산값입니다 |
| 🖼️ 앨범과 도감 | 가장 좋은 사진이 관측지별로 남고 PNG로 저장할 수 있습니다. 별 18개, 결말, 최고 기록 |
| ♾️ 무한 추격 | 지도에 없는 가상의 일식이 이어집니다. 세 번 실패하면 끝납니다 |
| 🤖 AI 심사위원 | 키가 있으면 Gemini가 사진을 보고 어떤 순간인지 맞히고 조언합니다. 키가 없으면 사전 준비된 예시를 보여 줍니다 |

## 플레이 방법

1. **첫 셔터 눌러 보기**에서 필터 벗기기 → 노출 1/60 → 셔터를 연습합니다.
2. 지구에서 관측지를 고르고, 흰 점선(도착할 때의 구름 자리) 바깥에 차를 세웁니다.
3. 개기 직전에 필터를 벗기고, 촬영 계획표를 따라 노출을 바꾸며 찍습니다. 해가 다시 나오면 바로 필터를 끼웁니다.

| 조작 | 마우스·터치 | 키보드 |
|---|---|---|
| 이동 | 가고 싶은 곳을 누르고 있기 | 방향키, WASD |
| 여기에 세우기 | 버튼 | Enter |
| 필터 | 필터 버튼 | F |
| 노출 | 여섯 칸 버튼 | 1~6, ← → |
| 셔터 | 셔터 버튼 | Space |
| 하늘 둘러보기 | 하늘을 끌기, 행성 누르기 | – |
| 일시정지 / 다시 찍기 | ❚❚ 버튼 | P / R |

## 수치와 출처

| 값 | 출처 |
|---|---|
| 접촉 시각, 지속 시간, 해의 높이·방위, 달의 위치와 크기 | [NASA GSFC 베셀 요소](https://eclipse.gsfc.nasa.gov/SEbeselm/SEbeselm2001/SE2026Aug12Tbeselm.html)(Fred Espenak, ΔT 71.4초)로 앱이 계산 |
| 중심선과 남북 한계선 | [NASA GSFC 경로표](https://eclipse.gsfc.nasa.gov/SEpath/SEpath2001/SE2026Aug12Tpath.html) |
| 노출과 밝기 | [Espenak 일식 노출표](https://www.mreclipse.com/SEphoto/SEphoto.html)(f/8, ISO 100) |
| 일식의 순서와 안전 수칙 | [NASA: What to Expect](https://science.nasa.gov/eclipses/future-eclipses/eclipse-2024/what-to-expect) |
| 행성의 위치 | JPL 근사 궤도요소로 미리 계산 |
| 해안선 | [Natural Earth](https://www.naturalearthdata.com/) 1:110m, 1:50m (퍼블릭 도메인) |

계산 결과는 NASA의 최대식(지속 138.2초, 해의 높이 25.8°)과 [스페인 국립지리원](https://astronomia.ign.es/en/eclipses-de-sol-y-luna/eclipse-total-sol-de-12-de-agosto-2026)의 아코루냐(76초, 12°)·부르고스(104초, 8°) 값과 맞는지 확인했습니다. 달 가장자리의 산과 골짜기를 뺀 값이라 실제와 1~3초 다를 수 있습니다.

**게임용 근사:** 구름, 길, 지형, 바람, 배의 흔들림, 기온, 새소리, 능선의 높이, 지평선 근처의 감광, 달 가장자리의 굴곡, 코로나와 홍염의 모양, 센서가 타는 속도, 무한 추격의 일식. 그날의 실제 날씨를 나타내지 않습니다. 접촉 앞뒤를 뺀 시간은 압축하며, 화면에 배율을 표시합니다.

## Gemini API 키 (선택)

[Google AI Studio](https://aistudio.google.com/apikey)에서 키를 만들어 앱의 **API 키** 창에 붙여 넣습니다. 키는 이 브라우저의 localStorage에만 저장되고 Google Gemini API로만 전송됩니다. 기본 모델은 `gemini-4-neon`이며 창에서 바꿀 수 있습니다.

## 로컬 실행

```bash
git clone https://github.com/djai32521/Eclipse_Chaser.git
cd Eclipse_Chaser
npx serve .        # 또는 python -m http.server 8080
```

## 파일 구조

```
index.html   화면 구조와 메타 정보
astro.js     베셀 요소로 접촉 시각·지속 시간·해와 달의 위치 계산
logic.js     관측지, 시간 압축, 촬영 판정, 가상 일식
lens.js      망원 렌즈 셰이더(광구·채층·코로나·빛 번짐·구름)와 사진 만들기
globe.js     달 그림자가 지나가는 지구
chase.js     구름 추격 지도
land.js      관측지의 하늘과 땅, 행성
app.js       화면 흐름, 입력, 결과, AI 심사위원
coast.js     해안선 좌표
core.js      공통: 언어, Gemini REST 호출, 키 대화상자, WebAudio 효과음
i18n.js      한국어/영어 문구
styles.css   화면 모양(데스크톱, 세로·가로 휴대폰)
```

## 라이선스

MIT (three.js 0.160은 CDN에서 불러오며 MIT 라이선스입니다)

---

**Eclipse Chaser** is a 3D photography game set on the path of the 12 August 2026 total solar eclipse. Pick a site on the globe, outrun the clouds, then handle the filter, exposure and shutter to catch Baily's beads, the diamond ring and the corona. Contact times, durations and Sun altitudes are computed from NASA GSFC Besselian elements; weather, roads, terrain and corona shapes are invented. Works without an API key; with one, Gemini judges your photos. Korean and English.

**Eye safety:** look without protection only during totality. Wear eclipse glasses for every partial phase, including the diamond ring.
