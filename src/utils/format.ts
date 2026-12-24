export function formatDateToYMD(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return '未知';

  let date: Date;
  if (typeof dateInput === 'string') {
    // 如果已经是 yyyy-MM-dd，直接返回（避免时区问题）
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateInput)) {
      return dateInput;
    }
    // 否则尝试解析为 Date
    date = new Date(dateInput);
  } else {
    date = dateInput;
  }

  // 检查是否有效日期
  if (isNaN(date.getTime())) {
    return '无效日期';
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0'); // getMonth() 是 0-11
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

//格式化战力单位
export function formatNumber(numStr: string): string {
  let num = parseInt(numStr, 10);
  if (isNaN(num) || num < 0) return numStr;

  const parts: string[] = [];

  if (num >= 100_000_000) {
    const yi = Math.floor(num / 100_000_000);
    parts.push(`${yi}亿`);
    num %= 100_000_000;
  }

  if (num >= 10_000) {
    const wan = Math.floor(num / 10_000);
    parts.push(`${wan}万`);
    num %= 10_000;
  }

  if (num > 0) {
    parts.push(num.toString());
  }

  return parts.length ? parts.join('') : '0';
}
