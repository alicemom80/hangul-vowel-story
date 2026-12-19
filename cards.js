// 모음 카드놀이: 동물 18마리 × 화면 3장 (그림 → 모음(소리 글자) → 이름). 공용 모듈 cardplay.js(공용/카드놀이의 복사본)를 써요.
// 읽는 말은 모두 한글이에요. 모음 글자(ㅏ)는 낱글자 이름으로 읽히지 않게 소리 이름(아)을 읽어요.
// 3권은 모음이 아니라 이름의 첫 글자(하·나·사·고·두·부)와 그 소리예요.
// 지금 소리는 브라우저 기본 음성이에요. 녹음 파일(mp3)이 생기면 speak() 만 바꾸면 돼요.
import { isInApp, openOutside } from "./js/outside.js";

const SPEECH_LANG = "ko-KR";
const SPEECH_RATE = 0.85;   // 아이가 따라 하기 쉽게 조금 천천히
const config = window.PLAYGROUND_CONFIG ?? {};

// key: images/animals/<key>.webp, letter: 화면에 크게 보일 글자, sound: 그 글자의 소리(읽어 줄 말), volume: 몇 권에 나오는지
// (한글-모음편 앱의 zoo4~6.js 와 같은 값이에요)
const ANIMALS = [
  { key: "crocodile", name: "악어", letter: "ㅏ", sound: "아", volume: 1 },
  { key: "zebra", name: "얼룩말", letter: "ㅓ", sound: "어", volume: 1 },
  { key: "duck", name: "오리", letter: "ㅗ", sound: "오", volume: 1 },
  { key: "axolotl", name: "우파루파", letter: "ㅜ", sound: "우", volume: 1 },
  { key: "sweetfish", name: "은어", letter: "ㅡ", sound: "으", volume: 1 },
  { key: "iguana", name: "이구아나", letter: "ㅣ", sound: "이", volume: 1 },
  { key: "yak", name: "야크", letter: "ㅑ", sound: "야", volume: 2 },
  { key: "goat", name: "염소", letter: "ㅕ", sound: "여", volume: 2 },
  { key: "dragon", name: "용", letter: "ㅛ", sound: "요", volume: 2 },
  { key: "unicorn", name: "유니콘", letter: "ㅠ", sound: "유", volume: 2 },
  { key: "caterpillar", name: "애벌레", letter: "ㅐ", sound: "애", volume: 2 },
  { key: "emu", name: "에뮤", letter: "ㅔ", sound: "에", volume: 2 },
  { key: "hippo", name: "하마", letter: "하", sound: "하", volume: 3 },
  { key: "butterfly", name: "나비", letter: "나", sound: "나", volume: 3 },
  { key: "lion", name: "사자", letter: "사", sound: "사", volume: 3 },
  { key: "whale", name: "고래", letter: "고", sound: "고", volume: 3 },
  { key: "mole", name: "두더지", letter: "두", sound: "두", volume: 3 },
  { key: "owl", name: "부엉이", letter: "부", sound: "부", volume: 3 },
];

const cards = ANIMALS.map((a) => ({
  id: a.key,
  meta: `${a.volume}권`,
  steps: [
    { type: "image", src: `images/animals/${a.key}.webp`, alt: a.name, say: a.name },
    { type: "text", text: a.letter, say: a.sound, tone: 1 },
    { type: "text", text: a.name, say: a.name, tone: 2 },
  ],
}));

let koreanVoice = null;
function pickVoice() {
  if (!("speechSynthesis" in window)) return;
  koreanVoice = speechSynthesis.getVoices().find((v) => v.lang.replace("_", "-").toLowerCase().startsWith("ko")) ?? null;
}
pickVoice();
if ("speechSynthesis" in window) speechSynthesis.addEventListener("voiceschanged", pickVoice);

function speak(text) {
  if (!("speechSynthesis" in window) || !text) return;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = SPEECH_LANG;
  utterance.rate = SPEECH_RATE;
  if (koreanVoice) utterance.voice = koreanVoice;
  speechSynthesis.speak(utterance);
}
const stopSpeech = () => { if ("speechSynthesis" in window) speechSynthesis.cancel(); };

function homeButton() {
  const bar = document.createElement("div");
  bar.className = "cards__bar";
  const link = document.createElement("a");
  link.className = "btn";
  link.href = "index.html";
  link.setAttribute("aria-label", "처음으로");
  link.textContent = "🏠";
  link.addEventListener("click", stopSpeech);
  bar.append(link);
  return bar;
}

function play() {
  const root = document.getElementById("cardplay");
  document.getElementById("cards-start").hidden = true;
  root.hidden = false;
  window.CardPlay.start({
    root,
    cards,
    speak,
    stopSpeech,
    header: homeButton(),
    onExit: () => { location.href = "index.html"; },
    labels: { exit: "🏠 처음으로" },
  });
}

document.getElementById("copyright").textContent =
  `© ${config.COPYRIGHT_YEAR ?? new Date().getFullYear()} alicemom80. All rights reserved.`;

// 열리면 바로 시작한다(순서는 섞여요). 카카오톡 같은 앱 안 브라우저에서는 소리가 안 나올 수 있어서,
// 그때만 시작 화면을 보여 주고 누르면 기본 브라우저로 연다
if (isInApp()) {
  document.getElementById("cards-start").hidden = false;
  document.getElementById("cards-go").addEventListener("click", () => {
    openOutside(location.href, (message) => window.alert(message));
  });
} else {
  play();
}
