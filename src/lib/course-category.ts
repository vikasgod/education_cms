export function normalizeCategoryName(name: string) {
  return name.trim().replace(/\s+/g, " ");
}

export function getCategoryKey(name: string) {
  return normalizeCategoryName(name).toLowerCase();
}
