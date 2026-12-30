export const styles = `
* { box-sizing: border-box; margin: 0; }
body {
  font: 21px/1.42 "Segoe UI", "Microsoft JhengHei", "Noto Sans CJK TC", "Noto Sans CJK SC", sans-serif;
  font-variant-numeric: tabular-nums;
  color: #f6f9ff;
  background: #263447;
}
main { width: 1600px; padding: 32px; }
.hero, article {
  background: #354559;
  border: 1px solid #50647b;
  border-radius: 18px;
  box-shadow: 0 4px 10px #111d3033;
}
.hero {
  display: flex;
  align-items: center;
  gap: 30px;
  padding: 10px 44px 10px 24px;
  background: linear-gradient(110deg, #476278, #35495f 48%, #304157);
}
.portrait { display: grid; place-items: center; width: 190px; height: 174px; }
img { width: 100%; height: 100%; object-fit: contain; image-rendering: pixelated; }
.portrait img { max-height: 174px; }
.missing { font-size: 36px; color: #8b9cb6; }
h1 { font-size: 48px; }
aside { margin-left: auto; text-align: right; font-size: 28px; color: #a7dfff; }
aside p { font-size: 22px; }
aside .best { display: block; color: #ffdc76; margin-bottom: 6px; }
.preset-notice { margin: 16px 0 0; text-align: center; color: #ffdc76; font-size: 26px; }
h1 span { font-size: 27px; color: #a7dfff; padding-left: 16px; }
p { color: #d4e4f5; margin-top: 6px; font-size: 24px; }
h2 { display: flex; align-items: center; gap: 14px; margin: 28px 0 16px; font-size: 29px; }
h2:before { content: ''; background: #86ccff; height: 28px; width: 7px; border-radius: 5px; }
h2:after { content: ''; flex: 1; height: 2px; background: #475c74; }
.row { display: flex; gap: 16px; justify-content: center; }
.row + .row { margin-top: 16px; }
article { display: flex; flex-direction: column; flex: 1; min-width: 0; max-width: 760px; padding: 18px; overflow-wrap: anywhere; }
.stars {
  text-align: center; font: 19px/1.2 "Segoe UI Symbol", sans-serif;
  color: #ffd444; word-spacing: 8px; margin-bottom: 10px;
}
.radiant {
  position: relative;
  color: #ffdf38;
  text-shadow: 0 0 5px #ffbf3480;
  background: radial-gradient(ellipse, #ffd0531f, transparent 72%);
}
.radiant::before, .radiant::after {
  content: '✦';
  position: absolute;
  top: 22px;
  left: calc(50% - 147px);
  color: #fffbd6;
  font-size: 21px;
  line-height: 1;
  text-shadow: 0 0 5px #ffdd60, 0 0 12px #ffbf26;
}
.radiant::after { left: auto; right: calc(50% - 147px); top: 5px; }
.radiant i {
  position: absolute;
  left: calc(50% - 160px);
  top: 9px;
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: #fff2ac;
  box-shadow: 0 0 6px 2px #ffd265, 17px -4px 3px #ffdf6b, 5px 29px 3px #fff3b0,
    37px 14px 4px 1px #ffcd50, 48px 30px 2px #fff9c5;
}
.radiant i:last-child { left: auto; right: calc(50% - 160px); top: 34px; transform: rotate(180deg); }
.identity { display: flex; align-items: center; gap: 14px; }
.icon { flex: none; display: grid; place-items: center; background: #53667a; border-radius: 14px; padding: 9px; width: 78px; height: 78px; }
.icon img { width: 60px; height: 60px; }
h3 { font-size: 24px; line-height: 1.3; }
em { font: bold 20px "Segoe UI", sans-serif; color: #d6e9ff; background: #435f81; border-radius: 8px; padding: 3px 9px; white-space: nowrap; }
.stats { border-top: 1px solid #52677d; padding-top: 12px; margin-top: 14px; }
.stat { display: flex; justify-content: space-between; gap: 5px; line-height: 1.5; }
.stat > div { text-align: right; }
label { color: #d8e3f0; white-space: nowrap; font-weight: 600; }
small { color: #e2ebf6; font-size: 20px; font-weight: 600; margin-left: 6px; display: inline-block; }
small span { margin-left: 4px; white-space: nowrap; }
.flame { color: #62f4a7; }
.scroll { color: #ffda58; }
.star { color: #d5b9ff; }
.extra { color: #ffac80; }
.options { margin-top: auto; }
.potential { margin-top: 12px; padding: 10px 14px; border-radius: 12px; background: #29384b; --accent: #d9e6f6; }
.green { background: #23454b; --accent: #6af3b1; }
.gold { background: #494338; --accent: #ffdc7e; }
.purple { background: #3c3b59; --accent: #dabaff; }
.blue { background: #2a415e; --accent: #90d5ff; }
header { font-weight: 700; display: flex; justify-content: space-between; color: var(--accent); margin-bottom: 3px; }
.potential div:before { content: '▪'; color: var(--accent); margin-right: 7px; }
`;
