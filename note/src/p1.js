// 때를 짧은 말로(monday · 애플 메모 · 구글 노트북 · 지난 모습이 함께 쓴다)
const mAt = at => { const d = at.slice(0, 10), t = at.slice(11, 16), k = Math.round((dt(TODAY) - dt(d)) / 864e5); return k <= 0 ? '오늘 ' + t : k === 1 ? '어제 ' + t : k < 7 ? k + '일 전' : md(d); };
