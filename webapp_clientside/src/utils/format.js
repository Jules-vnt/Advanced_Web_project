// Display helpers shared by the views

// 1234.5 -> "1,234.5 kg"
export function formatKg(kg) {
  return kg.toLocaleString('en-GB', { maximumFractionDigits: 1 }) + ' kg'
}
