import * as React from 'react';
import styles from './HomePageFlashNews.module.scss';
import type { IHomePageFlashNewsProps } from './IHomePageFlashNewsProps';
import { ICompanyFlashNews } from './IHomePageFlashNewsProps';
import { readHomePageFlashingCacheThenRefresh } from '../Utility/utils';
import { HomePageFlashNews_LABELS as LABELS } from '../../../common/translations';
import '../../../common/font.module.scss';
import { detectLanguageFromUrlAndHomePageUrl } from '../../../utilities/utils';

// Language types
// type SupportedLang = 'he' | 'ar' | 'default';

// // Detect language from URL (same as Event webpart)
// const detectLanguageFromUrl = (): SupportedLang => {
//   const url = window.location.href;
//   if (/\/ar\//i.test(url)) return 'ar';
//   if (/\/he\//i.test(url)) return 'he';
//   return 'default';
// };

// Component
const HomePageFlashNews: React.FC<IHomePageFlashNewsProps> = ({
  HomePageFlashNewsList,
  Context,
  WebpartTitle
}) => {

  // State
  const [items, setItems] = React.useState<ICompanyFlashNews[]>([]);
  const [currentSlide, setCurrentSlide] = React.useState(0);
  const intervalRef = React.useRef<ReturnType<typeof setInterval> | null>(null);

  // Language detection
  const currentLanguage = detectLanguageFromUrlAndHomePageUrl(Context);
  const labels = LABELS[currentLanguage];
  const isRtl = currentLanguage === 'he' || currentLanguage === 'ar';

  // const CheckBrowserLang = () => {
  //   const lang = navigator.language
  //   if (lang.startsWith("he")) {
  //     return "he"
  //   }else if (lang.startsWith("ar")) {
  //     return "ar"
  //   }
  //   else if (lang.startsWith("en")){
  //     return "en"
  //   }
  // }

  // Resolve image URL from item
  const resolveImageUrl = (item: any): string => {
    let imageFileName: string | null = null;
    let imageIndex = -1;

    if (item.Image) {
      try {
        const parsed = JSON.parse(item.Image);
        imageFileName = parsed?.fileName ?? null;
      } catch { }
    }

    if (item.AttachmentFiles?.length && imageFileName) {
      imageIndex = item.AttachmentFiles.findIndex(
        (f: any) => f.FileName === imageFileName
      );
    }

    if (imageIndex === -1 && item.AttachmentFiles?.length) {
      imageIndex = 0;
    }

    return imageIndex !== -1
      ? item.AttachmentFiles[imageIndex].ServerRelativeUrl as string
      : '';
  };

  // Map data
  const mapItems = (data: any[]): ICompanyFlashNews[] =>
    data
      .map((item) => ({
        ...item,
        _resolvedImageUrl: resolveImageUrl(item),
      }))
      .filter((item) => item._resolvedImageUrl) // remove items without image
      .sort((a, b) => {
        const aHasOrder = a.Order0 !== null && a.Order0 !== undefined;
        const bHasOrder = b.Order0 !== null && b.Order0 !== undefined;

        // Both have Order0 → sort by Order0
        if (aHasOrder && bHasOrder) {
          return (a.Order0 as number) - (b.Order0 as number);
        }

        // Only one has Order0 → that one comes first
        if (aHasOrder) return -1;
        if (bHasOrder) return 1;

        // Both missing → fallback to Id
        return a.Id - b.Id;
      });

  // Fetch data
  React.useEffect(() => {
    const fetchFlashNewsData = async (): Promise<void> => {
      try {
        if (!HomePageFlashNewsList) return;

        const result = await readHomePageFlashingCacheThenRefresh(
          Context,
          HomePageFlashNewsList,
          (d) => {
            if (d?.nextEnv?.value?.length) {
              setItems(mapItems(d.nextEnv.value));
            }
          }
        );

        if (result?.env?.value?.length) {
          setItems(mapItems(result.env.value));
        }

      } catch (err) {
        console.error('HomePageFlashNews fetch error:', err);
      }
    };

    fetchFlashNewsData().catch(console.error);
  }, [HomePageFlashNewsList, Context]);

  // Auto slide
  React.useEffect(() => {
    if (items.length <= 1) return;

    intervalRef.current = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % items.length);
    }, 3000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [items]);

  // Manual slide
  const goToSlide = (index: number): void => {
    if (intervalRef.current) clearInterval(intervalRef.current);

    setCurrentSlide(index);

    if (items.length > 1) {
      intervalRef.current = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % items.length);
      }, 3000);
    }
  };

  // URL helper
  const getHref = (item: ICompanyFlashNews): string => {
    const url = item.URL as any;
    if (url?.Url) return url.Url;
    if (typeof url === 'string' && url) return url;
    return '#';
  };

  // Render
  return (
    <div
      className={styles.flashingSection}
      dir={isRtl ? 'rtl' : 'ltr'}
      lang={currentLanguage === 'default' ? 'en' : currentLanguage}
    >
      <div className={styles.flashingCard}>

        {/* Header */}
        <div
          className={`${styles.flashingHeader} ${isRtl ? styles.flashingHeader_rtl : styles.flashingHeader_ltr
            }`}
        >
          <span className={styles.flashingTitle}>{WebpartTitle || labels.title}</span>
        </div>

        {/* Body */}
        <div className={styles.flashingBody}>
          {items.length === 0 ? (
            <div className={styles.flashingEmptyState}>{labels.noItems}</div>
          ) : (
            <>
              <div className={styles.flashingpromoCarousel}>
                {items.map((item, index) => {
                  const imageUrl = (item as any)._resolvedImageUrl as string;
                  const href = getHref(item);

                  return (
                    <a
                      key={index}
                      href={href}
                      className={`${styles.flashingpromoSlide} ${index === currentSlide ? styles.active : ''
                        }`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {imageUrl ? (
                        <img src={imageUrl} alt={item.Title || 'slide'} />
                      ) : (
                        <div className={styles.flashingImagePlaceholder} />
                      )}

                      <div
                        className={`${styles.flashingpromoOverlay} ${isRtl ? styles.flashingpromoOverlay_rtl : ''
                          }`}
                      >
                        <div className={styles.flashingpromoTitle}>{item.Title}</div>

                        {item.Description && (
                          <div
                            className={styles.flashingpromoDesc}
                            title={item.Description}
                          >
                            {item.Description}
                          </div>
                        )}
                      </div>
                    </a>
                  );
                })}
              </div>

              {items.length > 1 && (
                <div className={styles.flashingpromoDots}>
                  {items.map((_, index) => (
                    <button
                      key={index}
                      className={`${styles.flashingpromoDot} ${index === currentSlide ? styles.active : ''
                        }`}
                      onClick={() => goToSlide(index)}
                      aria-label={`${labels.goToSlide} ${index + 1}`}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>

      </div>
    </div>
  );
};

export default HomePageFlashNews;