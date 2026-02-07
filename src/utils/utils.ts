export function isValidNumber(str: string) {
    return str.trim() !== "" && !Number.isNaN(Number(str));
}