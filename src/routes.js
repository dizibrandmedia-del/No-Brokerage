export const isAdminPath = path => /^\/admin(?:\/|$)/i.test(path);
export const websiteUrl = 'https://nobrokerage.live';

export function publicWebsite(value) {
  const url = (value || websiteUrl).trim().replace(/\/$/, '');
  return /^https?:\/\/(www\.)?nobrokerages\.online$/i.test(url) ? websiteUrl : url;
}
