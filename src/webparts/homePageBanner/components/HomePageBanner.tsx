import * as React from 'react';
import { useState, useEffect, useCallback } from 'react';
import styles from './HomePageBanner.module.scss';
import { IHomePageBannerProps } from './IHomePageBannerProps';
import { readHomePageBannerCacheThenRefresh } from "../Utility/utils"
import { detectLanguageFromUrlAndHomePageUrl } from '../../../utilities/utils';
import '../../../common/font.module.scss';

// ─── Interface ────────────────────────────────────────────────────────────────

interface IBannerItem {
  imageUrl: string;
  imageAlt: string;
  badge: string;
  title: string;
  subtitle: string;
  BannerImage: string | null;
}

const BANNER_LABELS = {
  he: {
    previousSlide: 'השקופית הקודמת',
    nextSlide: 'השקופית הבאה',
    goToSlide: 'עבור לשקופית'
  },
  ar: {
    previousSlide: 'الشريحة السابقة',
    nextSlide: 'الشريحة التالية',
    goToSlide: 'انتقل إلى الشريحة'
  },
  default: {
    previousSlide: 'Previous slide',
    nextSlide: 'Next slide',
    goToSlide: 'Go to slide'
  }
};

// ─── Component ────────────────────────────────────────────────────────────────

const HomePageBanner: React.FC<IHomePageBannerProps> = ({
  // slides = DEFAULT_SLIDES,
  autoPlayInterval = 5000,
  HomePageBannerList,
  context
}) => {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [bannerListItems, setbannerListItems] = React.useState<IBannerItem[]>([]);
  const language = detectLanguageFromUrlAndHomePageUrl(context);
  const labels = BANNER_LABELS[language];

  // get bannerlist data from cache and refresh in background
  React.useEffect(() => {
    const fetchbannerListData = async () => {
      try {
        if (HomePageBannerList) {
          const result = await readHomePageBannerCacheThenRefresh(
            context,
            HomePageBannerList,
            (d: any) => {
              if (d?.nextEnv?.value) {
                setbannerListItems(d.nextEnv.value);
              }
            }
          );

          setbannerListItems(result.env?.value ?? []);
        }

      } catch (error) {
        console.error("Error fetching Banner Data:", error);
      }
    };

    fetchbannerListData();
  }, [HomePageBannerList]);

  const goToSlide = useCallback((index: number): void => {
    setActiveIndex(index);
  }, []);

  const goToPrevSlide = useCallback((): void => {
    setActiveIndex((prev) => (prev - 1 + bannerListItems.length) % bannerListItems.length);
  }, [bannerListItems.length]);

  const goToNextSlide = useCallback((): void => {
    setActiveIndex((prev) => (prev + 1) % bannerListItems.length);
  }, [bannerListItems.length]);

  // Auto-play
  useEffect(() => {
    if (!autoPlayInterval || bannerListItems.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % bannerListItems.length);
    }, autoPlayInterval);
    return () => clearInterval(timer);
  }, [autoPlayInterval, bannerListItems.length]);

  return (
    <section className={styles.Banner_hero} dir={language === 'default' ? 'ltr' : 'rtl'} lang={language === 'default' ? 'en' : language}>
      <div className={styles.Banner_heroSlider}>
        {bannerListItems.map((item: any, index: number) => {

          let imageFileName: string | null = null;
          let imageIndex: number = -1;

          if (item.BannerImage) {
            try {
              const BannerImageData = JSON.parse(item.BannerImage);
              imageFileName = BannerImageData?.fileName || null;
            } catch (error) {
              console.error("Banner image parse error:", error);
            }
          }

          if (item.AttachmentFiles?.length && imageFileName) {
            imageIndex = item.AttachmentFiles.findIndex(
              (file: any) => file.FileName === imageFileName
            );
          }

          const AttachmentLink = imageIndex !== -1 && item.AttachmentFiles ? item.AttachmentFiles[imageIndex].ServerRelativeUrl : "";

          return (
            <div
              key={index}
              className={`${styles.Banner_heroSlide}${index === activeIndex ? ` ${styles.Banner_active}` : ''}`}
            >
              {AttachmentLink ? (
  <img src={AttachmentLink} />
) : (
  <div className={styles.heroBannerAltText}></div>
)}
              <div className={styles.Banner_heroOverlay} />
              <div className={styles.Banner_heroContent}>
                {item?.Link?.Url && (
                  <span className={styles.Banner_heroBadge} onClick={() => {
                  if (item?.Link?.Url) {
                    window.open(item?.Link?.Url, "_blank");
                  }
                }}>
                  {item.Link?.Description}
                </span>
                )}
                <h1 className={styles.Banner_heroTitle}>{item.Title}</h1>
                <p className={styles.Banner_heroSubtitle} title={item.Description}>
                  {item.Description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {bannerListItems.length > 1 && (
        <>
          <button
            className={styles.Banner_navButton + ' ' + styles.Banner_prevButton}
            onClick={goToPrevSlide}
            aria-label={labels.previousSlide}
            type="button"
          >
            &#10094;
          </button>
          <button
            className={styles.Banner_navButton + ' ' + styles.Banner_nextButton}
            onClick={goToNextSlide}
            aria-label={labels.nextSlide}
            type="button"
          >
            &#10095;
          </button>
          <div className={styles.Banner_heroDots}>
            {bannerListItems.map((_: any, index: number) => (
              <button
                key={index}
                className={`${styles.Banner_heroDot}${index === activeIndex ? ` ${styles.Banner_active}` : ''}`}
                onClick={() => goToSlide(index)}
                aria-label={`${labels.goToSlide} ${index + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
};

export default HomePageBanner;