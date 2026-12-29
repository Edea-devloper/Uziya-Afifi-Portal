import * as React from 'react';
import styles from './HomePageQuickLinks.module.scss';
import { IHomePageQuickLinksProps } from './IHomePageQuickLinksProps';
import { escape } from '@microsoft/sp-lodash-subset';
import { IQuickLink } from './IHomePageQuickLinksProps';
import { readHomePageQuickLinksCacheThenRefresh } from '../Utility/utils';
import '../../../common/font.module.scss';
import { Training_Course_Modal_LABELS } from '../../../common/translations';
import { detectLanguageFromUrlAndHomePageUrl } from '../../../utilities/utils';


const LinkIconPath = require('../assets/LinkIcon.png');

// const defaultLinks: IQuickLink[] = [
//   { label: 'הבלוג שלנו',      href: '#', iconClass: 'fa-solid fa-newspaper' },
//   { label: 'ניוזלטר חודשי',   href: '#', iconClass: 'fa-solid fa-envelope-open-text' },
//   { label: 'נהלי הקבוצה',     href: '#', iconClass: 'fa-solid fa-file-lines' },
//   { label: 'גלריית תמונות',   href: '#', iconClass: 'fa-solid fa-images' },
//   { label: 'צור קשר',          href: '#', iconClass: 'fa-solid fa-phone' },  
// ];

const HomePageQuickLinks: React.FC<IHomePageQuickLinksProps> = ({ HomePageQuickLinksList, context, WebpartTitle }) => {

  const [quickLinksListItems, setQuickLinksListItems] = React.useState<IQuickLink[]>([]);

  const lang = detectLanguageFromUrlAndHomePageUrl(context);
  const languageLabel = Training_Course_Modal_LABELS[lang];
  const isRtl = lang === 'ar' || lang === 'he';

  // get bannerlist data from cache and refresh in background
  React.useEffect(() => {
    const fetchbannerListData = async () => {
      try {
        if (HomePageQuickLinksList) {
          const result = await readHomePageQuickLinksCacheThenRefresh(
            context,
            HomePageQuickLinksList,
            (d: any) => {
              if (d?.nextEnv?.value) {
                setQuickLinksListItems(d.nextEnv.value);
              }
            }
          );

          setQuickLinksListItems(result.env?.value ?? []);
        }

      } catch (error) {
        console.error("Error fetching Quick Links Data:", error);
      }
    };

    fetchbannerListData();
  }, [HomePageQuickLinksList]);

  const IsquickLinksListItemsAvailable = quickLinksListItems && quickLinksListItems.length > 0;

  return (
    <div
      className={`${styles.ImportantLink_sidebarCard} ${styles.ImportantLink_slideUp}`}
      dir={isRtl ? 'rtl' : 'ltr'}
      lang={lang === 'default' ? 'en' : lang}
    >
      <div className={styles.ImportantLink_sidebarCardHeader}>
        <span className={styles.ImportantLink_sidebarCardTitle}>{WebpartTitle}</span>
      </div>
      <div className={styles.ImportantLink_sidebarCardBody}>
        {IsquickLinksListItemsAvailable ? (<ul className={styles.ImportantLink_quickLinksList}>
          {quickLinksListItems?.sort((a: IQuickLink, b: IQuickLink) => {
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
          }).map((link: IQuickLink, index: number) => {

            let IconFileName: string | null = null;
            let IconIndex: number = -1;

            if (link.Icon) {
              try {
                const IconImageData = JSON.parse(link.Icon);
                IconFileName = IconImageData?.fileName || null;
              } catch (error) {
                console.error("Icon image parse error:", error);
              }
            }

            if (link.AttachmentFiles?.length && IconFileName) {
              IconIndex = link.AttachmentFiles.findIndex(
                (file: any) => file.FileName === IconFileName
              );
            }

            const IconLink =
              IconIndex !== -1 && link.AttachmentFiles
                ? (link.AttachmentFiles[IconIndex] as { ServerRelativeUrl?: string })
                  .ServerRelativeUrl ?? ""
                : LinkIconPath; // Fallback to default icon if not found

            return (
              <li key={index} className={styles.ImportantLink_quickLinksItem}>
                <a href={link?.URL?.Url} className={styles.ImportantLink_quickLinksAnchor} data-interception="off" target="_blank" rel="noopener noreferrer">
                  {/* <i className={`${link.iconClass} ${styles.ImportantLink_quickLinksIcon}`} /> */}
                  <img
                    src={IconLink || LinkIconPath}
                    alt={link?.Title ?? ''}
                    className={styles.ImportantLink_quickLinksIcon}
                  />
                  {link?.Title}
                </a>
              </li>
            )
          })}
        </ul>) : (
          <p className={styles.ImportantLink_noData}>{languageLabel.noDataAvailable}</p>
        )}

      </div>
    </div>
  );
};

export default HomePageQuickLinks;