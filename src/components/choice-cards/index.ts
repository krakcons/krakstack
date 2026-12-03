export const toggleChoice = (
  values: readonly string[],
  value: string,
  checked: boolean,
) => (checked ? [...values, value] : values.filter((item) => item !== value));
