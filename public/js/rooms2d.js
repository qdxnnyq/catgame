/* =========================================================
   Illustrated 2D rooms (no-WebGL fallback backdrop)
   ---------------------------------------------------------
   Each room is a flat-vector Greek-island interior drawn on an
   800 x 460 canvas, in the same palette as the 3D house:
   whitewash walls, Aegean blue, terracotta, olive, warm wood.
   The stage renders the SVG full-bleed behind the hotspot buttons;
   ROOM2D_ANCHORS gives the centre of each interactive object as a
   percentage of that 800 x 460 viewBox (x% = px / 800 * 100).
   ========================================================= */

const ROOM_IDS = ['living', 'kitchen', 'bedroom', 'bathroom'];

/* Lit from above, flat fills, no outlines; every gradient/pattern/clip id is
   prefixed with the room id so several rooms can live in one document. */

function livingRoom() {
  return `<rect width="800" height="322" fill="url(#living-wall)"/>
  <ellipse cx="190" cy="150" rx="240" ry="180" fill="#ffe9bd" opacity=".5"/>
  <rect y="322" width="800" height="138" fill="url(#living-floor)"/>
  <path d="M0 350 H800 M0 380 H800 M0 412 H800 M0 444 H800" fill="none" stroke="#8f5e34" stroke-width="2" opacity=".35"/>
  <path d="M90 322 V350 M240 350 V380 M520 322 V350 M660 380 V412 M150 380 V412 M380 412 V444 M610 412 V444 M270 444 V460 M720 350 V380" fill="none" stroke="#8f5e34" stroke-width="2" opacity=".28"/>

  <!-- Greek-key frieze + blue skirting -->
  <rect y="282" width="800" height="18" fill="#1f6fa8"/>
  <rect y="282" width="800" height="18" fill="url(#living-key)"/>
  <rect y="300" width="800" height="22" fill="#1c6398"/>
  <rect y="300" width="800" height="3" fill="#4c9fd0"/>

  <!-- window with sea view and blue shutters -->
  <rect x="94" y="38" width="168" height="162" rx="6" fill="#2f7fb4"/>
  <rect x="106" y="50" width="144" height="138" rx="3" fill="url(#living-sky)"/>
  <circle cx="222" cy="84" r="21" fill="#ffe1a0" opacity=".35"/>
  <circle cx="222" cy="84" r="11" fill="#ffe7b0"/>
  <g fill="#fffaf0" opacity=".85"><ellipse cx="138" cy="72" rx="16" ry="6"/><circle cx="132" cy="67" r="7"/><circle cx="143" cy="66" r="8"/></g>
  <rect x="106" y="126" width="144" height="62" fill="url(#living-sea)"/>
  <path d="M114 126 c12 -13 32 -14 48 -1 z" fill="#7d9bb0" opacity=".7"/>
  <path d="M200 138 v16 h12 z" fill="#fffaf0"/>
  <path d="M194 154 h24 l-4 6 h-15 z" fill="#143f60"/>
  <path d="M116 144 q8 -4 16 0 M148 162 q8 -4 16 0 M204 174 q8 -4 16 0 M122 178 q8 -4 16 0 M224 140 q7 -4 14 0" fill="none" stroke="#bfe3f2" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>
  <path d="M178 50 V188 M106 126 H250" fill="none" stroke="#2f7fb4" stroke-width="5"/>
  <rect x="66" y="38" width="28" height="162" rx="4" fill="#1f6fa8"/>
  <rect x="262" y="38" width="28" height="162" rx="4" fill="#1f6fa8"/>
  <path d="M72 56 H88 M72 72 H88 M72 88 H88 M72 104 H88 M72 120 H88 M72 136 H88 M72 152 H88 M72 168 H88 M72 184 H88 M268 56 H284 M268 72 H284 M268 88 H284 M268 104 H284 M268 120 H284 M268 136 H284 M268 152 H284 M268 168 H284 M268 184 H284" fill="none" stroke="#4c9fd0" stroke-width="3" stroke-linecap="round"/>
  <rect x="86" y="198" width="184" height="10" rx="3" fill="#ead2ac"/>
  <path d="M113 180 h24 l-4 18 h-16 z" fill="#c8663f"/>
  <rect x="110" y="176" width="30" height="7" rx="3" fill="#d97a4f"/>
  <g fill="#74894a"><circle cx="116" cy="168" r="7"/><circle cx="132" cy="166" r="8"/><circle cx="124" cy="157" r="8"/><circle cx="138" cy="174" r="5"/></g>

  <!-- bougainvillea cascading over the shutter -->
  <path d="M26 0 C42 34 58 58 74 92 M40 26 C58 26 72 34 88 28" fill="none" stroke="#6b4a32" stroke-width="5" stroke-linecap="round"/>
  <g fill="#6f8a45"><ellipse cx="46" cy="18" rx="10" ry="5" transform="rotate(28 46 18)"/><ellipse cx="66" cy="28" rx="10" ry="5" transform="rotate(-18 66 28)"/><ellipse cx="40" cy="42" rx="10" ry="5" transform="rotate(-36 40 42)"/><ellipse cx="70" cy="58" rx="10" ry="5" transform="rotate(24 70 58)"/></g>
  <g fill="#d94f86"><circle cx="34" cy="14" r="7"/><circle cx="56" cy="34" r="6"/><circle cx="26" cy="38" r="6"/><circle cx="60" cy="52" r="7"/><circle cx="78" cy="46" r="6"/><circle cx="80" cy="96" r="6"/><circle cx="62" cy="86" r="5"/><circle cx="74" cy="114" r="5"/></g>
  <g fill="#f39bbb"><circle cx="34" cy="12" r="2.4"/><circle cx="60" cy="50" r="2.6"/><circle cx="80" cy="94" r="2.2"/></g>

  <!-- evil-eye charm above the sofa -->
  <path d="M456 0 V68" fill="none" stroke="#b99b6b" stroke-width="2"/>
  <circle cx="456" cy="96" r="28" fill="#1f6fa8"/>
  <circle cx="456" cy="96" r="21" fill="#fbf5e8"/>
  <circle cx="456" cy="96" r="15" fill="#2f8fc4"/>
  <circle cx="456" cy="96" r="8" fill="#132a46"/>
  <circle cx="452" cy="92" r="2.6" fill="#fbf5e8"/>

  <!-- woven rug in front of the sofa -->
  <ellipse cx="450" cy="430" rx="230" ry="26" fill="#3b2414" opacity=".18"/>
  <rect x="230" y="406" width="440" height="42" rx="12" fill="#d9764a"/>
  <rect x="246" y="412" width="408" height="30" rx="8" fill="none" stroke="#f6e2c2" stroke-width="3" stroke-dasharray="16 9"/>
  <path d="M248 427 H652" fill="none" stroke="#1f6fa8" stroke-width="6" stroke-dasharray="22 14" stroke-linecap="round"/>
  <path d="M230 430 l-16 5 M232 440 l-14 6 M570 430 l16 5 M568 440 l14 6" fill="none" stroke="#d9764a" stroke-width="4" stroke-linecap="round"/>

  <!-- blue bench-sofa with cushions and throw -->
  <ellipse cx="450" cy="414" rx="168" ry="13" fill="#3b2414" opacity=".3"/>
  <rect x="314" y="244" width="272" height="116" rx="26" fill="#1f6fa8"/>
  <rect x="326" y="258" width="120" height="66" rx="16" fill="#2b82b8"/>
  <rect x="454" y="258" width="120" height="66" rx="16" fill="#2b82b8"/>
  <rect x="306" y="326" width="288" height="38" rx="12" fill="#3a97ca"/>
  <rect x="312" y="358" width="276" height="34" rx="8" fill="#1c6398"/>
  <rect x="294" y="296" width="38" height="98" rx="14" fill="#1a5a8c"/>
  <rect x="568" y="296" width="38" height="98" rx="14" fill="#1a5a8c"/>
  <path d="M318 392 l-5 20 M582 392 l5 20 M334 392 l-3 16 M566 392 l3 16" fill="none" stroke="#3a2218" stroke-width="7" stroke-linecap="round"/>
  <rect x="334" y="268" width="62" height="58" rx="14" fill="#e08a5a" transform="rotate(-8 365 297)"/>
  <circle cx="365" cy="297" r="4" fill="#f6c9a4"/>
  <rect x="510" y="276" width="58" height="54" rx="13" fill="#f4c675" transform="rotate(7 539 303)"/>
  <circle cx="539" cy="303" r="10" fill="#fff3d6" stroke="#2f8fc4" stroke-width="3"/>
  <circle cx="539" cy="303" r="4" fill="#132a46"/>
  <path d="M398 332 C420 320 438 344 462 330 C484 318 502 338 522 334 L522 360 C500 364 482 346 462 356 C440 368 420 346 398 358 Z" fill="#fbf5e8" opacity=".95"/>
  <path d="M398 352 C420 340 438 364 462 350 C484 338 502 358 522 354" fill="none" stroke="#1f6fa8" stroke-width="5" stroke-linecap="round"/>
  <path d="M408 360 l-4 8 M420 364 l-3 8 M432 364 l-2 8 M444 361 l-1 8" fill="none" stroke="#fbf5e8" stroke-width="3" stroke-linecap="round"/>

  <!-- floor lamp -->
  <ellipse cx="636" cy="416" rx="30" ry="12" fill="#ffe7b0" opacity=".55"/>
  <ellipse cx="636" cy="412" rx="24" ry="7" fill="#3a2218"/>
  <path d="M636 178 V410" fill="none" stroke="#3a2218" stroke-width="6" stroke-linecap="round"/>
  <path d="M606 178 L666 178 L650 128 L622 128 Z" fill="#f4c675"/>
  <path d="M614 168 H658" fill="none" stroke="#e0a84e" stroke-width="4"/>

  <!-- potted olive tree -->
  <ellipse cx="716" cy="440" rx="48" ry="10" fill="#3b2414" opacity=".28"/>
  <path d="M688 388 h56 l-8 48 h-40 z" fill="#c8663f"/>
  <rect x="682" y="380" width="68" height="12" rx="5" fill="#d97a4f"/>
  <path d="M716 382 C714 352 720 332 714 308 M714 344 C702 330 692 322 684 310 M715 326 C728 314 738 306 748 300" fill="none" stroke="#7a5a3a" stroke-width="7" stroke-linecap="round"/>
  <g fill="#6f8546"><ellipse cx="700" cy="300" rx="36" ry="26"/><ellipse cx="738" cy="292" rx="34" ry="26"/><ellipse cx="718" cy="264" rx="38" ry="28"/></g>
  <g fill="#8a9d5c"><ellipse cx="692" cy="282" rx="20" ry="13"/><ellipse cx="736" cy="268" rx="20" ry="13"/><ellipse cx="718" cy="248" rx="18" ry="11"/></g>
  <g fill="#3f4a2a"><circle cx="688" cy="306" r="4"/><circle cx="710" cy="286" r="4"/><circle cx="740" cy="304" r="4"/><circle cx="726" cy="262" r="3.5"/></g>

  <!-- framed photo of Ash on the wall beside the evil eye -->
  <g>
    <rect x="320" y="106" width="122" height="122" rx="6" fill="#8a5a36"/>
    <rect x="326" y="112" width="110" height="110" rx="4" fill="#cfa25b"/>
    <rect x="330" y="116" width="102" height="102" rx="3" fill="#f8f4ea"/>
    <image href="img/ash-wall.webp" x="335" y="121" width="92" height="92" preserveAspectRatio="xMidYMid slice"/>
    <rect x="366" y="232" width="30" height="9" rx="3" fill="#cfa25b"/>
  </g>

  <!-- golden-hour sunbeam from the window -->
  <path d="M106 208 L250 208 L560 460 L220 460 Z" fill="#ffe7b0" opacity=".16"/>`;
}

function kitchenRoom() {
  return `<rect width="800" height="322" fill="url(#kitchen-wall)"/>
  <ellipse cx="410" cy="140" rx="290" ry="165" fill="#fff8e6" opacity=".55"/>

  <!-- tiled backsplash with a few blue accent tiles -->
  <rect x="112" y="186" width="576" height="92" fill="url(#kitchen-tile)"/>
  <g fill="#bfe0ee" opacity=".8"><rect x="180" y="186" width="34" height="28"/><rect x="350" y="214" width="34" height="28"/><rect x="520" y="242" width="34" height="28"/><rect x="282" y="242" width="34" height="28"/><rect x="588" y="186" width="34" height="28"/><rect x="146" y="214" width="34" height="28"/></g>

  <!-- window over the sink -->
  <rect x="322" y="30" width="176" height="150" rx="6" fill="#2f7fb4"/>
  <rect x="334" y="42" width="152" height="126" rx="3" fill="url(#kitchen-sky)"/>
  <circle cx="456" cy="74" r="18" fill="#ffe1a0" opacity=".35"/>
  <circle cx="456" cy="74" r="9.5" fill="#ffe7b0"/>
  <g fill="#fffaf0" opacity=".9"><ellipse cx="372" cy="68" rx="16" ry="6"/><circle cx="366" cy="63" r="7"/><circle cx="377" cy="62" r="8"/></g>
  <rect x="334" y="110" width="152" height="58" fill="url(#kitchen-sea)"/>
  <path d="M340 110 c10 -11 28 -12 42 -1 z" fill="#7d9bb0" opacity=".65"/>
  <path d="M432 120 v14 h10 z" fill="#fffaf0"/>
  <path d="M426 134 h22 l-4 5 h-14 z" fill="#143f60"/>
  <path d="M342 126 q8 -4 16 0 M450 140 q8 -4 16 0 M350 152 q8 -4 16 0 M446 158 q7 -4 14 0 M392 142 q8 -4 16 0" fill="none" stroke="#c8e8f4" stroke-width="2.5" stroke-linecap="round" opacity=".85"/>
  <path d="M410 42 V168 M334 110 H486" fill="none" stroke="#2f7fb4" stroke-width="5"/>
  <rect x="312" y="180" width="196" height="9" rx="3" fill="#ead2ac"/>

  <!-- herb rail with three hanging bunches -->
  <path d="M122 34 H300" fill="none" stroke="#8a5f38" stroke-width="6" stroke-linecap="round"/>
  <path d="M152 34 V58 M204 34 V62 M256 34 V54" fill="none" stroke="#b99b6b" stroke-width="2"/>
  <rect x="146" y="56" width="12" height="5" rx="2" fill="#c8663f"/><rect x="198" y="60" width="12" height="5" rx="2" fill="#c8663f"/><rect x="250" y="52" width="12" height="5" rx="2" fill="#c8663f"/>
  <g fill="#74894a"><ellipse cx="145" cy="74" rx="6" ry="15" transform="rotate(18 145 74)"/><ellipse cx="159" cy="74" rx="6" ry="15" transform="rotate(-18 159 74)"/><ellipse cx="152" cy="80" rx="6" ry="16"/></g>
  <g fill="#8a9d5c"><ellipse cx="197" cy="78" rx="6" ry="15" transform="rotate(18 197 78)"/><ellipse cx="211" cy="78" rx="6" ry="15" transform="rotate(-18 211 78)"/><ellipse cx="204" cy="84" rx="6" ry="16"/></g>
  <g fill="#6f8546"><ellipse cx="249" cy="70" rx="6" ry="14" transform="rotate(18 249 70)"/><ellipse cx="263" cy="70" rx="6" ry="14" transform="rotate(-18 263 70)"/><ellipse cx="256" cy="76" rx="6" ry="15"/></g>

  <!-- shelf with jars of honey, tomatoes, olives and a pot of basil -->
  <path d="M544 157 v10 M666 157 v10" fill="none" stroke="#8a5f38" stroke-width="5" stroke-linecap="round"/>
  <rect x="522" y="149" width="166" height="9" rx="3" fill="#b98552"/>
  <rect x="536" y="115" width="32" height="34" rx="5" fill="#e8f1ef"/>
  <rect x="538" y="108" width="28" height="8" rx="3" fill="#c8663f"/>
  <rect x="539" y="131" width="26" height="15" rx="4" fill="#d9a441"/>
  <rect x="580" y="111" width="34" height="38" rx="5" fill="#e8f1ef"/>
  <rect x="582" y="104" width="30" height="8" rx="3" fill="#1f6fa8"/>
  <rect x="583" y="127" width="28" height="19" rx="4" fill="#c8663f"/>
  <rect x="626" y="119" width="28" height="30" rx="5" fill="#e8f1ef"/>
  <rect x="628" y="112" width="24" height="8" rx="3" fill="#7f8f4a"/>
  <rect x="629" y="133" width="22" height="13" rx="4" fill="#7f8f4a"/>
  <path d="M662 135 h22 l-3 14 h-16 z" fill="#c8663f"/>
  <g fill="#74894a"><circle cx="666" cy="127" r="6"/><circle cx="678" cy="123" r="7"/><circle cx="672" cy="117" r="6"/></g>

  <!-- terracotta tiled floor -->
  <rect y="322" width="800" height="138" fill="url(#kitchen-floor)"/>
  <rect y="322" width="800" height="138" fill="url(#kitchen-tiles)"/>
  <rect y="321" width="800" height="4" fill="#8f4e2e" opacity=".5"/>

  <!-- counter, sink and blue cabinets -->
  <ellipse cx="400" cy="364" rx="300" ry="8" fill="#5a2c14" opacity=".28"/>
  <rect x="122" y="294" width="556" height="68" rx="4" fill="#2f7fb4"/>
  <g fill="#3a90c4"><rect x="130" y="300" width="96" height="48" rx="5"/><rect x="236" y="300" width="96" height="48" rx="5"/><rect x="342" y="300" width="96" height="48" rx="5"/><rect x="448" y="300" width="96" height="48" rx="5"/><rect x="554" y="300" width="96" height="48" rx="5"/></g>
  <g fill="#f4c675"><circle cx="212" cy="324" r="4.5"/><circle cx="318" cy="324" r="4.5"/><circle cx="424" cy="324" r="4.5"/><circle cx="530" cy="324" r="4.5"/><circle cx="636" cy="324" r="4.5"/></g>
  <rect x="122" y="350" width="556" height="12" fill="#1c5a88"/>
  <rect x="110" y="274" width="580" height="20" rx="5" fill="#fbf5e8"/>
  <!-- cupcake stand on the counter -->
  <g>
    <ellipse cx="598" cy="273" rx="30" ry="5" fill="#d8c7a8"/>
    <rect x="593" y="262" width="10" height="11" fill="#e8dcc0"/>
    <ellipse cx="598" cy="262" rx="26" ry="5.5" fill="#f8f4ea" stroke="#d8c7a8" stroke-width="1.6"/>
    <path d="M586 257 h12 l-2 6 h-8 z" fill="#c8663f"/><ellipse cx="592" cy="252" rx="8" ry="5" fill="#f6ecd9"/>
    <path d="M604 257 h12 l-2 6 h-8 z" fill="#c8663f"/><ellipse cx="610" cy="252" rx="8" ry="5" fill="#e8a48b"/>
    <path d="M595 249 h12 l-2 6 h-8 z" fill="#c8663f"/><ellipse cx="601" cy="244" rx="8" ry="5" fill="#9cc4e0"/>
    <circle cx="601" cy="239" r="2.4" fill="#a04a2e"/>
    <circle cx="592" cy="248" r="1.8" fill="#a04a2e"/><circle cx="610" cy="248" r="1.8" fill="#a04a2e"/>
  </g>
  <rect x="110" y="288" width="580" height="7" rx="3" fill="#d8c7a8"/>
  <rect x="350" y="266" width="120" height="16" rx="7" fill="#cfe3ea"/>
  <rect x="358" y="269" width="104" height="6" rx="3" fill="#9fc3d0"/>
  <path d="M410 268 V240 q0 -12 13 -12 q12 0 12 12 v5" fill="none" stroke="#8fa6b0" stroke-width="7" stroke-linecap="round"/>
  <rect x="150" y="250" width="20" height="24" rx="4" fill="#7f8f4a"/>
  <rect x="154" y="242" width="12" height="10" rx="2" fill="#3a2218"/>
  <ellipse cx="588" cy="266" rx="28" ry="8" fill="#1f6fa8"/>
  <g fill="#f2cf4a"><circle cx="576" cy="260" r="8"/><circle cx="592" cy="256" r="9"/><circle cx="604" cy="262" r="7"/></g>
  <g fill="#fff6cf"><circle cx="573" cy="257" r="2"/><circle cx="589" cy="253" r="2.2"/><circle cx="602" cy="259" r="1.8"/></g>

  <!-- woven mat with Ash's dinner bowl and water bowl side by side -->
  <rect x="284" y="372" width="232" height="54" rx="14" fill="#e9c17a"/>
  <rect x="296" y="379" width="208" height="40" rx="9" fill="none" stroke="#c8663f" stroke-width="3" stroke-dasharray="12 8"/>
  <ellipse cx="350" cy="418" rx="36" ry="7" fill="#5a2c14" opacity=".3"/>
  <path d="M314 396 h72 l-8 18 q-3 5 -10 5 h-36 q-7 0 -10 -5 z" fill="#c8663f"/>
  <ellipse cx="350" cy="396" rx="36" ry="9" fill="#e08a5a"/>
  <g fill="#8a5a34"><circle cx="336" cy="393" r="4.2"/><circle cx="349" cy="389" r="4.2"/><circle cx="362" cy="393" r="4.2"/><circle cx="343" cy="385" r="4"/><circle cx="356" cy="384" r="4"/></g>
  <ellipse cx="452" cy="418" rx="36" ry="7" fill="#5a2c14" opacity=".3"/>
  <path d="M416 396 h72 l-8 18 q-3 5 -10 5 h-36 q-7 0 -10 -5 z" fill="#1f6fa8"/>
  <ellipse cx="452" cy="396" rx="36" ry="9" fill="#3f9bcc"/>
  <ellipse cx="452" cy="396" rx="28" ry="6" fill="#a9d9f0"/>
  <path d="M434 396 q6 -4 12 0 q6 4 12 0 q5 -3 10 0" fill="none" stroke="#fbf5e8" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="348" cy="406" r="3" fill="#fbf5e8" opacity=".85"/><circle cx="450" cy="406" r="3" fill="#fbf5e8" opacity=".85"/>`;
}

function bedroomRoom() {
  return `<rect width="800" height="322" fill="url(#bedroom-wall)"/>
  <ellipse cx="204" cy="130" rx="230" ry="160" fill="#fff3d6" opacity=".5"/>
  <rect y="322" width="800" height="138" fill="url(#bedroom-floor)"/>
  <path d="M0 350 H800 M0 380 H800 M0 412 H800 M0 444 H800" fill="none" stroke="#7c5230" stroke-width="2" opacity=".35"/>
  <path d="M120 322 V350 M330 350 V380 M560 322 V350 M670 380 V412 M210 380 V412 M430 412 V444 M620 412 V444 M300 444 V460 M720 350 V380" fill="none" stroke="#7c5230" stroke-width="2" opacity=".28"/>
  <rect y="302" width="800" height="20" fill="#2b6f9e"/>
  <rect y="302" width="800" height="3" fill="#5fa9d2"/>
  <rect y="296" width="800" height="6" fill="#e7d4b4"/>

  <!-- window with blue shutters -->
  <rect x="122" y="26" width="164" height="134" rx="6" fill="#2f7fb4"/>
  <rect x="134" y="38" width="140" height="110" rx="3" fill="url(#bedroom-sky)"/>
  <circle cx="250" cy="70" r="16" fill="#ffe1a0" opacity=".35"/>
  <circle cx="250" cy="70" r="9" fill="#ffe7b0"/>
  <g fill="#fffaf0" opacity=".9"><ellipse cx="166" cy="62" rx="15" ry="6"/><circle cx="160" cy="57" r="7"/><circle cx="171" cy="56" r="7"/></g>
  <rect x="134" y="98" width="140" height="50" fill="url(#bedroom-sea)"/>
  <path d="M140 98 c12 -12 30 -13 46 -1 z" fill="#7d9bb0" opacity=".65"/>
  <path d="M192 70 q5 -5 10 0 M206 78 q5 -5 10 0" fill="none" stroke="#fffaf0" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M142 112 q7 -4 14 0 M238 108 q7 -4 14 0 M152 134 q7 -4 14 0 M232 132 q7 -4 14 0" fill="none" stroke="#c8e8f4" stroke-width="2.5" stroke-linecap="round" opacity=".85"/>
  <path d="M204 38 V148 M134 98 H274" fill="none" stroke="#2f7fb4" stroke-width="5"/>
  <rect x="94" y="26" width="28" height="134" rx="4" fill="#1f6fa8"/>
  <rect x="286" y="26" width="28" height="134" rx="4" fill="#1f6fa8"/>
  <path d="M100 42 H116 M100 56 H116 M100 70 H116 M100 84 H116 M100 98 H116 M100 112 H116 M100 126 H116 M100 140 H116 M292 42 H308 M292 56 H308 M292 70 H308 M292 84 H308 M292 98 H308 M292 112 H308 M292 126 H308 M292 140 H308" fill="none" stroke="#4c9fd0" stroke-width="3" stroke-linecap="round"/>
  <rect x="114" y="160" width="180" height="9" rx="3" fill="#ead2ac"/>
  <path d="M190 160 h24 l-4 -16 h-16 z" fill="#c8663f"/>
  <g fill="#6f8546"><ellipse cx="192" cy="136" rx="6" ry="13" transform="rotate(-24 192 136)"/><ellipse cx="212" cy="136" rx="6" ry="13" transform="rotate(24 212 136)"/><ellipse cx="202" cy="130" rx="6" ry="14"/></g>

  <!-- moon-and-stars print above the bed -->
  <rect x="392" y="72" width="96" height="84" rx="4" fill="#b98552"/>
  <rect x="400" y="80" width="80" height="68" rx="2" fill="#1b3a63"/>
  <path d="M450 92 a18 18 0 1 0 12 30 a14 14 0 1 1 -12 -30 z" fill="#ffe7a8"/>
  <g fill="#ffe7a8"><circle cx="414" cy="94" r="2.4"/><circle cx="426" cy="132" r="2"/><circle cx="466" cy="92" r="2.2"/><circle cx="470" cy="134" r="2.6"/><circle cx="412" cy="130" r="1.8"/></g>
  <path d="M428 108 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 z" fill="#fff5d6"/>

  <!-- reading nook: armchair and floor lamp -->
  <ellipse cx="170" cy="428" rx="78" ry="10" fill="#3b2414" opacity=".25"/>
  <ellipse cx="274" cy="206" rx="44" ry="20" fill="#ffe7b0" opacity=".5"/>
  <ellipse cx="274" cy="422" rx="22" ry="6" fill="#3a2218"/>
  <path d="M274 210 V420" fill="none" stroke="#3a2218" stroke-width="6" stroke-linecap="round"/>
  <path d="M246 210 L302 210 L290 170 L258 170 Z" fill="#f4c675"/>
  <path d="M252 200 H296" fill="none" stroke="#e0a84e" stroke-width="4"/>
  <rect x="110" y="300" width="122" height="100" rx="34" fill="#7f8f4a"/>
  <rect x="126" y="316" width="90" height="70" rx="24" fill="#93a35e"/>
  <rect x="140" y="338" width="54" height="46" rx="12" fill="#e9c17a" transform="rotate(-8 167 361)"/>
  <rect x="147" y="354" width="40" height="10" rx="5" fill="#c8663f" transform="rotate(-8 167 359)"/>
  <rect x="100" y="378" width="140" height="34" rx="12" fill="#8a9b55"/>
  <rect x="92" y="352" width="26" height="66" rx="12" fill="#6a7c3e"/>
  <rect x="222" y="352" width="26" height="66" rx="12" fill="#6a7c3e"/>
  <path d="M108 416 l-6 14 M232 416 l6 14" fill="none" stroke="#3a2218" stroke-width="7" stroke-linecap="round"/>

  <!-- bed: headboard, pillows, patchwork quilt -->
  <ellipse cx="470" cy="420" rx="152" ry="12" fill="#3b2414" opacity=".25"/>
  <rect x="334" y="198" width="30" height="188" rx="14" fill="#a9743f"/>
  <rect x="350" y="320" width="264" height="40" rx="12" fill="#fbf5e8"/>
  <rect x="344" y="354" width="276" height="30" rx="6" fill="#8a5f38"/>
  <path d="M360 384 l-4 28 M596 384 l4 28" fill="none" stroke="#3a2218" stroke-width="8" stroke-linecap="round"/>
  <rect x="378" y="288" width="64" height="42" rx="18" fill="#f1e6d2" transform="rotate(5 410 309)"/>
  <rect x="356" y="290" width="64" height="42" rx="18" fill="#3a97ca" transform="rotate(-7 388 311)"/>
  <path d="M368 312 H404" fill="none" stroke="#fbf5e8" stroke-width="4" stroke-linecap="round" transform="rotate(-7 388 311)"/>
  <rect x="430" y="310" width="176" height="96" rx="12" fill="#1f6fa8"/>
  <g><rect x="434" y="318" width="26" height="26" rx="3" fill="#fbf5e8"/><rect x="464" y="318" width="26" height="26" rx="3" fill="#e08a5a"/><rect x="494" y="318" width="26" height="26" rx="3" fill="#f4c675"/><rect x="524" y="318" width="26" height="26" rx="3" fill="#fbf5e8"/><rect x="554" y="318" width="26" height="26" rx="3" fill="#93a35e"/><rect x="584" y="318" width="20" height="26" rx="3" fill="#fbf5e8"/><rect x="434" y="348" width="26" height="26" rx="3" fill="#f4c675"/><rect x="464" y="348" width="26" height="26" rx="3" fill="#fbf5e8"/><rect x="494" y="348" width="26" height="26" rx="3" fill="#93a35e"/><rect x="524" y="348" width="26" height="26" rx="3" fill="#e08a5a"/><rect x="554" y="348" width="26" height="26" rx="3" fill="#fbf5e8"/><rect x="584" y="348" width="20" height="26" rx="3" fill="#f4c675"/><rect x="434" y="378" width="26" height="26" rx="3" fill="#93a35e"/><rect x="464" y="378" width="26" height="26" rx="3" fill="#f4c675"/><rect x="494" y="378" width="26" height="26" rx="3" fill="#fbf5e8"/><rect x="524" y="378" width="26" height="26" rx="3" fill="#fbf5e8"/><rect x="554" y="378" width="26" height="26" rx="3" fill="#e08a5a"/><rect x="584" y="378" width="20" height="26" rx="3" fill="#93a35e"/></g>
  <rect x="430" y="310" width="176" height="22" rx="10" fill="#e9c17a"/>

  <!-- bedside table with lamp and books -->
  <ellipse cx="640" cy="420" rx="40" ry="8" fill="#3b2414" opacity=".25"/>
  <rect x="618" y="362" width="46" height="52" rx="4" fill="#2f7fb4"/>
  <rect x="624" y="368" width="34" height="16" rx="3" fill="#3a90c4"/>
  <rect x="624" y="388" width="34" height="20" rx="3" fill="#3a90c4"/>
  <circle cx="641" cy="376" r="3" fill="#f4c675"/>
  <circle cx="641" cy="398" r="3" fill="#f4c675"/>
  <path d="M624 414 l-3 8 M658 414 l3 8" fill="none" stroke="#3a2218" stroke-width="5" stroke-linecap="round"/>
  <rect x="612" y="356" width="58" height="8" rx="3" fill="#e9d3b0"/>
  <ellipse cx="646" cy="314" rx="28" ry="20" fill="#ffe7b0" opacity=".35"/>
  <ellipse cx="648" cy="352" rx="11" ry="4" fill="#3a2218"/>
  <path d="M648 352 V326" fill="none" stroke="#3a2218" stroke-width="4"/>
  <path d="M632 326 L664 326 L657 300 L639 300 Z" fill="#f4c675"/>
  <rect x="614" y="350" width="24" height="6" rx="2" fill="#c8663f"/>
  <rect x="612" y="344" width="22" height="6" rx="2" fill="#93a35e"/>
  <rect x="617" y="338" width="18" height="6" rx="2" fill="#fbf5e8"/>

  <!-- Danai's gaming corner: tactical poster, desk, monitor, RGB tower and chair -->
  <g>
    <rect x="696" y="62" width="84" height="100" rx="4" fill="#1d2733"/>
    <rect x="702" y="68" width="72" height="88" rx="2" fill="#b93a2e"/>
    <circle cx="738" cy="104" r="20" fill="none" stroke="#f8f4ea" stroke-width="2.6"/>
    <path d="M738 76 V88 M738 120 V132 M710 104 H722 M754 104 H766" stroke="#f8f4ea" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M724 94 L738 122 L752 94" fill="none" stroke="#fffaf0" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="738" y="150" text-anchor="middle" font-family="Georgia, serif" font-size="8.5" font-weight="700" letter-spacing="1.2" fill="#f8f4ea">VALORANT</text>

    <rect x="682" y="298" width="118" height="12" rx="4" fill="#8a5a36"/>
    <rect x="688" y="310" width="11" height="76" rx="3" fill="#6f4a2c"/>
    <rect x="784" y="310" width="11" height="76" rx="3" fill="#6f4a2c"/>
    <rect x="700" y="292" width="42" height="6" rx="2" fill="#f8f4ea"/>
    <rect x="748" y="292" width="12" height="6" rx="3" fill="#f8f4ea"/>

    <!-- monitor with a tactical crosshair screen -->
    <rect x="708" y="220" width="84" height="54" rx="5" fill="#1d2733"/>
    <rect x="714" y="226" width="72" height="42" rx="3" fill="#22344a"/>
    <circle cx="750" cy="247" r="12" fill="none" stroke="#f8f4ea" stroke-width="2.4"/>
    <path d="M750 230 V240 M750 254 V264 M733 247 H743 M757 247 H767" stroke="#d9573a" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M742 240 L750 256 L758 240" fill="none" stroke="#fffaf0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="742" y="274" width="16" height="12" fill="#3a2a20"/>
    <rect x="724" y="286" width="52" height="7" rx="3" fill="#3a2a20"/>

    <!-- RGB tower glowing beside the desk -->
    <rect x="766" y="312" width="28" height="60" rx="4" fill="#1d2733" stroke="#9cc4e0" stroke-width="2"/>
    <circle cx="780" cy="326" r="7" fill="none" stroke="#4f93c8" stroke-width="3"/>
    <circle cx="780" cy="326" r="2.4" fill="#efb05e"/>
    <path d="M773 344 V362 M780 344 V362 M787 344 V362" stroke="#2f7dbb" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="772" cy="316" r="1.8" fill="#d9573a"/>

    <!-- gaming chair in front of the desk -->
    <rect x="658" y="316" width="30" height="52" rx="11" fill="#2f7dbb"/>
    <rect x="662" y="322" width="22" height="34" rx="8" fill="#4f93c8"/>
    <rect x="652" y="352" width="42" height="16" rx="7" fill="#1f6fb0"/>
    <rect x="668" y="368" width="10" height="20" rx="3" fill="#3a2a20"/>
    <path d="M654 392 H694 M670 388 L656 396 M678 388 L692 396" fill="none" stroke="#3a2a20" stroke-width="5" stroke-linecap="round"/>
  </g>`;
}

function bathroomRoom() {
  return `<rect width="800" height="190" fill="url(#bath-wall)"/>
  <ellipse cx="420" cy="90" rx="320" ry="120" fill="#ffffff" opacity=".4"/>
  <rect y="190" width="800" height="132" fill="url(#bath-walltiles)"/>
  <rect y="184" width="800" height="8" fill="#1f6fa8"/>
  <rect y="192" width="800" height="3" fill="#5fa9d2"/>

  <!-- blue-and-white checker floor -->
  <rect y="322" width="800" height="138" fill="url(#bath-floor)"/>
  <rect y="322" width="800" height="5" fill="#143f60" opacity=".45"/>

  <!-- round mirror over the washstand -->
  <circle cx="176" cy="110" r="46" fill="#2f7fb4"/>
  <circle cx="176" cy="110" r="38" fill="url(#bath-mirror)"/>
  <path d="M152 106 q10 -20 34 -24 M160 122 q6 -8 14 -10" fill="none" stroke="#fbfaf4" stroke-width="5" stroke-linecap="round" opacity=".8"/>
  <circle cx="176" cy="162" r="5" fill="#1f6fa8"/>
  <circle cx="176" cy="162" r="2" fill="#fbfaf4"/>

  <!-- towel rail -->
  <path d="M258 132 H322" fill="none" stroke="#b98552" stroke-width="6" stroke-linecap="round"/>
  <rect x="264" y="134" width="24" height="76" rx="5" fill="#fbfaf4"/>
  <path d="M264 192 H288 M264 200 H288" fill="none" stroke="#2f8fc4" stroke-width="4"/>
  <rect x="292" y="134" width="24" height="60" rx="5" fill="#e08a5a"/>
  <path d="M292 180 H316" fill="none" stroke="#fbfaf4" stroke-width="4"/>

  <!-- marble washstand with vessel basin -->
  <ellipse cx="176" cy="374" rx="80" ry="9" fill="#143f60" opacity=".25"/>
  <rect x="112" y="228" width="128" height="118" rx="4" fill="#1f6fa8"/>
  <rect x="120" y="238" width="54" height="100" rx="4" fill="#3a90c4"/>
  <rect x="178" y="238" width="54" height="100" rx="4" fill="#3a90c4"/>
  <circle cx="166" cy="292" r="4" fill="#f4c675"/>
  <circle cx="186" cy="292" r="4" fill="#f4c675"/>
  <rect x="112" y="336" width="128" height="12" fill="#164f7c"/>
  <rect x="102" y="210" width="148" height="20" rx="6" fill="#f6f3ea"/>
  <path d="M114 218 q14 -6 28 0 t30 0 M160 224 q14 -5 28 0 t28 0 M204 216 q10 -5 20 0 t18 0" fill="none" stroke="#cdc7b8" stroke-width="2.5"/>
  <ellipse cx="176" cy="194" rx="36" ry="9" fill="#fbfaf4"/>
  <path d="M140 194 h72 l-9 18 h-54 z" fill="#fbfaf4"/>
  <ellipse cx="176" cy="194" rx="27" ry="5.5" fill="#bfe0ee"/>
  <path d="M214 210 V182 q0 -10 10 -10 q10 0 10 10 v6" fill="none" stroke="#8fa6b0" stroke-width="6" stroke-linecap="round"/>
  <rect x="122" y="198" width="14" height="12" rx="5" fill="#93a35e"/>
  <rect x="126" y="188" width="6" height="10" rx="2" fill="#3a2218"/>

  <!-- painted hamam bathtub with bubbles -->
  <ellipse cx="445" cy="420" rx="130" ry="12" fill="#143f60" opacity=".25"/>
  <path d="M364 408 v12 M526 408 v12" fill="none" stroke="#1a5a8c" stroke-width="12" stroke-linecap="round"/>
  <path d="M330 342 H560 V350 q0 58 -58 58 H388 q-58 0 -58 -58 Z" fill="#2f8fc4"/>
  <path d="M332 378 H558" fill="none" stroke="#fbfaf4" stroke-width="6" opacity=".9"/>
  <g fill="#fbfaf4"><circle cx="368" cy="394" r="4"/><circle cx="406" cy="396" r="4"/><circle cx="445" cy="397" r="4"/><circle cx="484" cy="396" r="4"/><circle cx="522" cy="394" r="4"/></g>
  <path d="M340 342 q4 -16 20 -18 M552 342 q-4 -16 -20 -18" fill="none" stroke="#1f6fa8" stroke-width="10" stroke-linecap="round"/>
  <g fill="#f2fafd"><circle cx="356" cy="326" r="18"/><circle cx="384" cy="312" r="22"/><circle cx="418" cy="306" r="24"/><circle cx="454" cy="304" r="26"/><circle cx="490" cy="310" r="24"/><circle cx="522" cy="320" r="20"/><circle cx="540" cy="330" r="14"/><circle cx="340" cy="332" r="12"/><circle cx="436" cy="292" r="18"/><circle cx="472" cy="290" r="18"/></g>
  <g fill="#cfeaf5"><circle cx="386" cy="318" r="10"/><circle cx="426" cy="300" r="12"/><circle cx="464" cy="300" r="12"/><circle cx="500" cy="316" r="10"/><circle cx="360" cy="330" r="7"/><circle cx="524" cy="330" r="7"/></g>
  <g fill="#ffffff"><circle cx="380" cy="304" r="5"/><circle cx="420" cy="290" r="6"/><circle cx="458" cy="290" r="6"/><circle cx="494" cy="304" r="5"/><circle cx="352" cy="320" r="4"/><circle cx="518" cy="322" r="4"/></g>
  <rect x="322" y="334" width="246" height="16" rx="8" fill="#1f6fa8"/>
  <g fill="#d7eef7" stroke="#fbfaf4" stroke-width="2.5"><circle cx="372" cy="264" r="9"/><circle cx="408" cy="246" r="12"/><circle cx="446" cy="230" r="8"/><circle cx="482" cy="252" r="11"/><circle cx="518" cy="266" r="7"/><circle cx="546" cy="238" r="5"/><circle cx="336" cy="294" r="6"/><circle cx="558" cy="300" r="6"/></g>

  <!-- hooded blue litter tray in the corner with a little scoop -->
  <ellipse cx="652" cy="440" rx="70" ry="9" fill="#143f60" opacity=".28"/>
  <path d="M598 404 q0 -50 54 -50 q54 0 54 50 z" fill="#2f8fc4"/>
  <path d="M604 386 q10 -22 30 -26" fill="none" stroke="#5fb0d8" stroke-width="5" stroke-linecap="round" opacity=".8"/>
  <path d="M636 365 q9 -7 18 0 q-9 7 -18 0 z M654 365 l7 -5 v10 z" fill="#fbfaf4"/>
  <path d="M588 400 h128 l-8 34 q-2 6 -8 6 h-96 q-6 0 -8 -6 z" fill="#1f6fa8"/>
  <path d="M624 402 q0 -28 28 -28 q28 0 28 28 z" fill="#14314d"/>
  <path d="M632 400 q8 -6 16 0 q8 6 16 0 q5 -4 10 -1 v3 h-42 z" fill="#e9d3b0"/>
  <path d="M722 366 l12 34" fill="none" stroke="#c8663f" stroke-width="6" stroke-linecap="round"/>
  <path d="M726 396 l16 6 l-5 13 l-15 -6 z" fill="#e08a5a"/>`;
}

// __ROOMS_APPEND__

export const ROOM2D_ANCHORS = {
  living: [
    { action: 'window', label: 'Watch the world go by', icon: 'sun', x: 22, y: 26 },
    { action: 'cuddle', label: 'Sofa snuggles', icon: 'heart', x: 56, y: 75 },
  ],
  kitchen: [
    { action: 'feed', label: 'Serve dinner', icon: 'bowl', x: 44, y: 88 },
    { action: 'water', label: 'Fresh water', icon: 'drop', x: 56, y: 88 },
  ],
  bedroom: [
    { action: 'nap', label: 'Tuck in for a nap', icon: 'moon', x: 49, y: 68 },
    { action: 'story', label: 'Bedtime story', icon: 'cloud', x: 50, y: 89 },
    { action: 'gaming', label: "Danai's gaming corner", icon: 'sparkle', x: 80, y: 58 },
  ],
  bathroom: [
    { action: 'wash', label: 'Bubble bath for Ash', icon: 'drop', x: 56, y: 67 },
    { action: 'scoop', label: 'Scoop the litter tray', icon: 'sponge', x: 81, y: 86 },
  ],
};

const ROOM_DEFS = {
  living: `<defs>
    <linearGradient id="living-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdf4e3"/><stop offset="1" stop-color="#f3dfc0"/></linearGradient>
    <linearGradient id="living-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9925a"/><stop offset="1" stop-color="#a56f3f"/></linearGradient>
    <linearGradient id="living-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ecbe8"/><stop offset=".62" stop-color="#f6d9a8"/><stop offset="1" stop-color="#f9c98a"/></linearGradient>
    <linearGradient id="living-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f9bcc"/><stop offset="1" stop-color="#1c679f"/></linearGradient>
    <pattern id="living-key" width="20" height="14" patternUnits="userSpaceOnUse"><path d="M0 12 H20 M3 12 V3 H17 V9 H8 V6 H13" fill="none" stroke="#fbf1dc" stroke-width="2"/></pattern>
  </defs>`,
  kitchen: `<defs>
    <linearGradient id="kitchen-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdf6e7"/><stop offset="1" stop-color="#f4e3c6"/></linearGradient>
    <linearGradient id="kitchen-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d98c5c"/><stop offset="1" stop-color="#b7683f"/></linearGradient>
    <linearGradient id="kitchen-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fcbe9"/><stop offset=".7" stop-color="#dff0f2"/><stop offset="1" stop-color="#f6e4bd"/></linearGradient>
    <linearGradient id="kitchen-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f9bcc"/><stop offset="1" stop-color="#1c679f"/></linearGradient>
    <pattern id="kitchen-tile" width="34" height="28" patternUnits="userSpaceOnUse"><rect width="34" height="28" fill="#f7f2e8"/><path d="M0 0 H34 V28" fill="none" stroke="#d6cfc0" stroke-width="2"/></pattern>
    <pattern id="kitchen-tiles" width="48" height="36" patternUnits="userSpaceOnUse"><path d="M0 0 H48 V36" fill="none" stroke="#9c5230" stroke-width="2.5" opacity=".55"/></pattern>
  </defs>`,
  bedroom: `<defs>
    <linearGradient id="bedroom-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8f1e6"/><stop offset="1" stop-color="#ecdcc6"/></linearGradient>
    <linearGradient id="bedroom-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bd8852"/><stop offset="1" stop-color="#9c6b3e"/></linearGradient>
    <linearGradient id="bedroom-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ecbe8"/><stop offset=".6" stop-color="#f3d6a6"/><stop offset="1" stop-color="#f8c98d"/></linearGradient>
    <linearGradient id="bedroom-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f9bcc"/><stop offset="1" stop-color="#1c679f"/></linearGradient>
  </defs>`,
  bathroom: `<defs>
    <linearGradient id="bath-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4faf8"/><stop offset="1" stop-color="#e2efec"/></linearGradient>
    <linearGradient id="bath-mirror" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eaf7fc"/><stop offset="1" stop-color="#9fd0e6"/></linearGradient>
    <pattern id="bath-walltiles" width="48" height="48" patternUnits="userSpaceOnUse"><rect width="48" height="48" fill="#f8f6ee"/><rect width="24" height="24" fill="#cfe6ef"/><rect x="24" y="24" width="24" height="24" fill="#cfe6ef"/></pattern>
    <pattern id="bath-floor" width="88" height="68" patternUnits="userSpaceOnUse"><rect width="88" height="68" fill="#f1ede1"/><rect width="44" height="34" fill="#2f8fc4"/><rect x="44" y="34" width="44" height="34" fill="#2f8fc4"/></pattern>
  </defs>`,
};

const ROOM_BODY = {
  living: livingRoom,
  kitchen: kitchenRoom,
  bedroom: bedroomRoom,
  bathroom: bathroomRoom,
};

/* Full-bleed 800 x 460 backdrop for a room id; unknown ids fall back to the living room. */
export function roomBackdropSvg(room) {
  const id = ROOM_IDS.includes(room) ? room : 'living';
  return `<svg class="room2d-svg" viewBox="0 0 800 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${ROOM_DEFS[id]}${ROOM_BODY[id]()}</svg>`;
}
