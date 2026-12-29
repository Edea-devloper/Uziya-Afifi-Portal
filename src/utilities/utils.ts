import { WebPartContext } from "@microsoft/sp-webpart-base";


type SupportedLang = 'ar' | 'he' | 'default';

export const detectLanguageFromUrlAndHomePageUrl = (context: WebPartContext): SupportedLang => {
  const url = window.location.href;
  const defaultHomePageUrl = context.pageContext.site.serverRequestPath;

  if (/\/ar\//i.test(url)) {
    return 'ar';
  } else if (/\/he\//i.test(url)) {
    return 'he';
  } else if (/\/en\//i.test(url)) {
    return 'default';
  } else if (/\/he\//i.test(defaultHomePageUrl)) {
    return 'he';
  } else if (/\/ar\//i.test(defaultHomePageUrl)) {
    return 'ar';
  } else if (/\/en\//i.test(defaultHomePageUrl)) {
    return 'default';
  }

  return 'default';
};