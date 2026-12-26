export const styles = `
* { box-sizing: border-box; margin: 0; }
body {
  font: 21px/1.42 "Segoe UI", "Microsoft JhengHei", "Noto Sans CJK TC", "Noto Sans CJK SC", sans-serif;
  font-variant-numeric: tabular-nums;
  color: #20334d;
  background: #edf3fa;
}
main { width: 1600px; padding: 32px; }
.hero, article {
  background: white;
  border: 1px solid #d5e1ee;
  border-radius: 18px;
  box-shadow: 0 4px 10px #173d7010;
}
.hero {
  display: flex;
  align-items: center;
  gap: 30px;
  padding: 10px 44px 10px 24px;
  background: linear-gradient(110deg, #d1f1fc, #fff 44%, #f8fbff);
}
.portrait { display: grid; place-items: center; width: 190px; height: 174px; }
img { width: 100%; height: 100%; object-fit: contain; image-rendering: pixelated; }
.portrait img { max-height: 174px; }
.missing { font-size: 36px; color: #8b9cb6; }
h1 { font-size: 48px; }
h1 span { font-size: 27px; color: #246ca7; padding-left: 16px; }
p { color: #516983; margin-top: 6px; font-size: 24px; }
aside { margin-left: auto; text-align: right; font-size: 29px; }
aside p { font-weight: 700; font-size: 21px; }
h2 { display: flex; align-items: center; gap: 14px; margin: 28px 0 16px; font-size: 29px; }
h2:before { content: ''; background: #397dbd; height: 28px; width: 7px; border-radius: 5px; }
h2:after { content: ''; flex: 1; height: 2px; background: #d5e1ef; }
.row { display: flex; gap: 16px; justify-content: center; }
.row + .row { margin-top: 16px; }
article { display: flex; flex-direction: column; flex: 1; min-width: 0; max-width: 760px; padding: 18px; overflow-wrap: anywhere; }
.stars {
  text-align: center; font: 19px/1.2 "Segoe UI Symbol", sans-serif;
  color: #efad00; word-spacing: 8px; margin-bottom: 10px;
}
.identity { display: flex; align-items: center; gap: 14px; }
.icon { flex: none; display: grid; place-items: center; background: #eff5fc; border-radius: 14px; padding: 9px; width: 78px; height: 78px; }
.icon img { width: 60px; height: 60px; }
h3 { font-size: 24px; line-height: 1.3; }
em { font: bold 20px "Segoe UI", sans-serif; color: #3755ae; background: #e7ecff; border-radius: 8px; padding: 3px 9px; white-space: nowrap; }
.stats { border-top: 1px solid #dfebf5; padding-top: 12px; margin-top: 14px; }
.stat { display: flex; justify-content: space-between; gap: 5px; line-height: 1.5; }
.stat > div { text-align: right; }
label { color: #50637c; white-space: nowrap; font-weight: 600; }
small { color: #536580; font-size: 19px; margin-left: 6px; display: inline-block; }
small span { margin-left: 4px; white-space: nowrap; }
.flame { color: #00865c; }
.scroll { color: #a96900; }
.star { color: #7851c0; }
.extra { color: #cc5431; }
.options { margin-top: auto; }
.potential { margin-top: 12px; padding: 10px 14px; border-radius: 12px; background: #f0f4fa; --accent: #42526d; }
.green { background: #e8f8f1; --accent: #087753; }
.gold { background: #fff5db; --accent: #976000; }
.purple { background: #f3eefe; --accent: #7443b4; }
.blue { background: #e9f4ff; --accent: #2166b0; }
header { font-weight: 700; display: flex; justify-content: space-between; color: var(--accent); margin-bottom: 3px; }
.potential div:before { content: '▪'; color: var(--accent); margin-right: 7px; }
`;
