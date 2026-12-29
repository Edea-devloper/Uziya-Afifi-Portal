import * as React from 'react';
import styles from './HomePagePhotoGallery.module.scss';
import { IHomePagePhotoGalleryProps, IGalleryItem } from './IHomePagePhotoGalleryProps';
import { escape } from '@microsoft/sp-lodash-subset';
import { useRef } from 'react';
import { readHomePagePhotoGalleryCacheThenRefresh } from '../Utility/utils';
import { detectLanguageFromUrlAndHomePageUrl } from '../../../utilities/utils';
import '../../../common/font.module.scss';
import { HomePagePhotoGallery_LABELS, Training_Course_Modal_LABELS } from '../../../common/translations';

const chevronRightIcon = require('../assets/chevronRight.png');
const chevronLeftIcon = require('../assets/chevronLeft.png');
const imageIcon = require('../assets/imagesSolid.png');


const HomePagePhotoGallery: React.FC<IHomePagePhotoGalleryProps> = ({
  HomePagePhotoGalleryLibrary,
  context,
  WebpartTitle
}) => {

  const [photoGalleryItems, setPhotoGalleryItems] = React.useState<any[]>([]);

  // const lang = detectLanguageFromUrl();
  const lang = detectLanguageFromUrlAndHomePageUrl(context);
  const languageLabel = Training_Course_Modal_LABELS[lang];
  const galleryLabels = HomePagePhotoGallery_LABELS[lang];
  const isRtl = lang === 'ar' || lang === 'he';

  // if (lang === 'ar' || lang === 'he') {
  //   languageLabel = Training_Course_Modal_LABELS[lang];
  // } else {
  //   const defaultHomePageUrl = context.pageContext.site.serverRequestPath;

  //   if (/\/he\//i.test(defaultHomePageUrl)) {
  //     languageLabel = Training_Course_Modal_LABELS['he'];
  //   } else if (/\/ar\//i.test(defaultHomePageUrl)) {
  //     languageLabel = Training_Course_Modal_LABELS['ar'];
  //   } else {
  //     languageLabel = Training_Course_Modal_LABELS['default'];
  //   }
  // }

  // get bannerlist data from cache and refresh in background
  React.useEffect(() => {
    const fetchPhotoGalleryData = async () => {
      try {
        if (HomePagePhotoGalleryLibrary) {
          const result = await readHomePagePhotoGalleryCacheThenRefresh(
            context,
            HomePagePhotoGalleryLibrary,
            (d: any) => {
              if (d?.nextEnv?.value) {
                setPhotoGalleryItems(d.nextEnv.value);
              }
            }
          );

          setPhotoGalleryItems(result.env?.value ?? []);
        }

      } catch (error) {
        console.error("Error fetching Banner Data:", error);
      }
    };

    fetchPhotoGalleryData();
  }, [HomePagePhotoGalleryLibrary]);

  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollGallery = (direction: number): void => {
    if (scrollRef.current) {
      const scrollAmount = 220;
      scrollRef.current.scrollBy({
        left: direction * scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  const openLink = (url: string): void => {
    window.open(url, '_blank');
  }

  const isImageFile = (fileName: string): boolean => {
    const imageExtensions = ['png', 'jpg', 'jpeg', 'gif', 'webp'];
    const extension = fileName.split('.').pop()?.toLowerCase();
    return extension ? imageExtensions.includes(extension) : false;
  };

  const filteredPhotoGalleryItems = photoGalleryItems.filter((item: IGalleryItem) => {
    const fileName = item.FileLeafRef ? item.FileLeafRef : '';
    return isImageFile(fileName);
  });

  const IsphotoGalleryItemsAvailable = filteredPhotoGalleryItems && filteredPhotoGalleryItems.length > 0;

  return (
    <section
      className={styles.PhotoGallery_section}
      dir={isRtl ? 'rtl' : 'ltr'}
      lang={lang === 'default' ? 'en' : lang}
    >
      <div className={styles.PhotoGallery_header}>
        <h2 className={styles.PhotoGallery_title}>
          {/* Font Awesome icon — ensure FA is loaded in your SharePoint master page or web part */}
          {/* <i className="fa-solid fa-images" aria-hidden="true" /> */}
          <img src={imageIcon} alt={galleryLabels.gallery} className={styles.PhotoGallery_navImageIcon} />
          {WebpartTitle}
        </h2>
        <div className={styles.PhotoGallery_nav}>
          <button
            className={styles.PhotoGallery_navBtn}
            onClick={() => scrollGallery(1)}
            aria-label={galleryLabels.scrollRight}
          >
            <img src={chevronRightIcon} alt={galleryLabels.scrollRight} className={styles.PhotoGallery_navImg} />
          </button>
          <button
            className={styles.PhotoGallery_navBtn}
            onClick={() => scrollGallery(-1)}
            aria-label={galleryLabels.scrollLeft}
          >
            <img src={chevronLeftIcon} alt={galleryLabels.scrollLeft} className={styles.PhotoGallery_navImg} />
          </button>
        </div>
      </div>

      {IsphotoGalleryItemsAvailable ? (
        <div
          className={styles.PhotoGallery_scroll}
          ref={scrollRef}
          role="list"
          aria-label={galleryLabels.gallery}
        >
          {[...filteredPhotoGalleryItems]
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
            })
            .map((item: IGalleryItem, index: number) => {

              const ImageIrl = item?.FileRef ? `${window.location.origin}${item.FileRef}` : ""
              const ImageName = item?.FileLeafRef ? item.FileLeafRef : ""

              return (
                <div
                  key={index}
                  className={styles.PhotoGallery_item}
                  role="listitem"
                  onClick={() => openLink(item?.URL?.Url)}
                >
                  <img
                    src={ImageIrl}
                    alt={ImageName}
                    loading="lazy"
                  />
                  <div className={styles.PhotoGallery_itemOverlay} title={item?.ImageTitle ?? undefined}>
                    {item?.ImageTitle}
                  </div>
                </div>
              )
            })}
        </div>) : (
        <p className={styles.PhotoGallery_noDataLabel}>{languageLabel.noDataAvailable}</p>
      )
      }
    </section>
  );
};

export default HomePagePhotoGallery;