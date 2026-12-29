export const isAdminPath = path => /^\/admin(?:\/|$)/i.test(path);
export const websiteUrl = 'https://nobrokerage.live';

export function publicWebsite(value) {
  const url = (value || websiteUrl).trim().replace(/\/$/, '');
  return /^https?:\/\/(www\.)?nobrokerages\.online$/i.test(url) ? websiteUrl : url;
}

export const supportEmail = 'nobrteam@nobrokerage.live';

export function publicSupportEmail(value) {
  const email = value?.trim();
  return !email || /^team@nobrokerage(?:s\.online|\.live)$/i.test(email) ? supportEmail : email;
}
