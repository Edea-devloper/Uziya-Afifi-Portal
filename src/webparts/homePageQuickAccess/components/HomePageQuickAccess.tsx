import * as React from 'react';
import styles from './HomePageQuickAccess.module.scss';
import { IHomePageQuickAccessProps } from './IHomePageQuickAccessProps';
import { IQuickAccessItem } from './IHomePageQuickAccessProps';
import { readHomePageQuickAccessCacheThenRefresh } from '../Utility/utils';
import { Training_Course_Modal_LABELS } from '../../../common/translations';
import { detectLanguageFromUrlAndHomePageUrl } from '../../../utilities/utils';

const LinkIconPath = require('../assets/LinkIcon.png');

const HomePageQuickAccess: React.FC<IHomePageQuickAccessProps> = ({
  HomePageQuickAccessList,
  context,
  WebpartTitle
}) => {

  const [QuickAccessData, setQuickAccessDataItems] = React.useState<IQuickAccessItem[]>([]);

  const lang = detectLanguageFromUrlAndHomePageUrl(context);
  const languageLabel = Training_Course_Modal_LABELS[lang];
  const isRtl = lang === 'ar' || lang === 'he';

  // get bannerlist data from cache and refresh in background
  React.useEffect(() => {
    const fetchQuickAccessData = async () => {
      try {
        if (HomePageQuickAccessList) {
          const result = await readHomePageQuickAccessCacheThenRefresh(
            context,
            HomePageQuickAccessList,
            (d: any) => {
              if (d?.nextEnv?.value) {
                setQuickAccessDataItems(d.nextEnv.value);
              }
            }
          );

          setQuickAccessDataItems(result.env?.value ?? []);
        }

      } catch (error) {
        console.error("Error fetching QuickAccess data:", error);
      }
    };

    fetchQuickAccessData();
  }, [HomePageQuickAccessList]);

  const IsQuickAccessDataAvailable = QuickAccessData && QuickAccessData.length > 0;

  return (
    <div className={styles.quickAccess_section} dir={isRtl ? 'rtl' : 'ltr'} lang={lang === 'default' ? 'en' : lang}>
      <h2 className={styles.quickAccess_sectionTitle}>{WebpartTitle}</h2>
      {IsQuickAccessDataAvailable ? (<div className={styles.quickAccess_grid}>
        {[...QuickAccessData].sort((a: IQuickAccessItem, b: IQuickAccessItem) => {
          const aHasOrder = a.Order0 !== null && a.Order0 !== undefined;
          const bHasOrder = b.Order0 !== null && b.Order0 !== undefined;

          // Both have Order0 → sort by Order0
          if (aHasOrder && bHasOrder) {
            return (a.Order0 as number) - (b.Order0 as number);
          }

          // Only one has Order0 → that one comes first
          if (aHasOrder) return -1;
          if (bHasOrder) return 1;

          // Both missing → fallback to ID
          return a.ID - b.ID;
        }).map((item: IQuickAccessItem, index: number) => {

          let IconFileName: string | null = null;
          let IconIndex: number = -1;

          if (item.Icon) {
            try {
              const IconImageData = JSON.parse(item.Icon);
              IconFileName = IconImageData?.fileName || null;
            } catch (error) {
              console.error("Icon image parse error:", error);
            }
          }

          if (item.AttachmentFiles?.length && IconFileName) {
            IconIndex = item.AttachmentFiles.findIndex(
              (file: any) => file.FileName === IconFileName
            );
          }

          const IconLink =
            IconIndex !== -1 && item.AttachmentFiles
              ? (item.AttachmentFiles[IconIndex] as { ServerRelativeUrl?: string })
                .ServerRelativeUrl ?? ""
              : LinkIconPath; // Fallback to default icon if not found

          return (
            <a
              key={index}
              href={item?.URL?.Url}
              target={'_blank'}
              rel={'noopener noreferrer'}
              data-interception="off"
              className={`${styles.quickAccess_card} ${styles.quickAccess_slideUp}`}
              style={{
                animationDelay: `${item.animationDelay ?? index * 0.05}s`,
              }}
            >
              {/* Icon — sits at the top of the column, matching original HTML */}
              <div className={styles.quickAccess_cardIcon}>
                <img
                  src={IconLink || LinkIconPath}
                  alt={item?.Title ?? ''}
                  className={styles.quickAccess_cardImage}
                />
              </div>

              {/* Text content — sits below the icon */}
              <div className={styles.quickAccess_cardContent}>
                <h3 className={styles.quickAccess_cardTitle}>{item?.Title}</h3>
                <p className={styles.quickAccess_cardDesc}>{item?.Description}</p>
              </div>
            </a>
          )
        })}
      </div>) : (<p className={styles.quickAccess_noDataLabel}>{languageLabel.noDataAvailable}</p>)}

    </div>
  );
};

export default HomePageQuickAccess;