export const getHighlights = (item: { readonly matches: readonly number[] }): readonly number[] => {
  const { matches } = item
  return matches.slice(1)
}
