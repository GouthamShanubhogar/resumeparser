export function cleanText(text) {
    if (!text) return "";
    return text
        .replace(/\r/g, "")
        .replace(/\t/g, " ")
        .replace(/Page \d+ of \d+/gi, "")
        .replace(/[-–—]{2,}/g, "")
        .replace(/\s+/g, " ")
        .trim();
}
