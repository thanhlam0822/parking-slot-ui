export const formatCurrency = (value: number | string | null | undefined): string => {
  if (value === null || value === undefined || value === '') {
    return '0';
  }

  const amount = Number(value);

  if (isNaN(amount)) {
    return '0';
  }

  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(amount);
};

export const convertDayToVi = (day: string | null | undefined): string => {
  if (!day) return '';

  switch (day.toUpperCase()) {
    case 'MONDAY':
      return 'T2';
    case 'TUESDAY':
      return 'T3';
    case 'WEDNESDAY':
      return 'T4';
    case 'THURSDAY':
      return 'T5';
    case 'FRIDAY':
      return 'T6';
    case 'SATURDAY':
      return 'T7';
    case 'SUNDAY':
      return 'CN';
    default:
      return day;
  }
};
