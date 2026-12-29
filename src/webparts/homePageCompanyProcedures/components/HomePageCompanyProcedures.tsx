import * as React from 'react';
import styles from './HomePageCompanyProcedures.module.scss';
import type { IHomePageCompanyProceduresProps } from './IHomePageCompanyProceduresProps';
import { ICompanyProceduresItem } from './IHomePageCompanyProceduresProps';
import { readHomePageCompanyProceduresCacheThenRefresh } from '../Utility/utils';
import "../../../common/font.module.scss"
import { HomePageCompanyProcedures_LABELS } from '../../../common/translations';
import { detectLanguageFromUrlAndHomePageUrl } from '../../../utilities/utils';

const FolderIconPath = require('../assets/folderOpenIcon.png');
const SearchIconPath = require('../assets/searchIcon.png');
const DefaultFileIcon = require('../assets/DefaultFileIcon.png');

const HomePageCompanyProcedures: React.FC<IHomePageCompanyProceduresProps> = ({ HomePageCompanyProceduresList, context, WepartTitle }) => {

  const [items, setItems] = React.useState<ICompanyProceduresItem[]>([]);
  const [searchText, setSearchText] = React.useState("");

  const lang = detectLanguageFromUrlAndHomePageUrl(context);
  const L = HomePageCompanyProcedures_LABELS[lang];
  const isRtl = lang === 'ar' || lang === 'he';

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        if (HomePageCompanyProceduresList) {
          const result = await readHomePageCompanyProceduresCacheThenRefresh(
            context,
            HomePageCompanyProceduresList,
            (d) => {
              if (d?.nextEnv?.value?.length) {
                setItems(d.nextEnv.value);
              }
            }
          );
          if (result?.env?.value?.length) {
            setItems(result.env.value);
          }
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, [HomePageCompanyProceduresList]);

  // Filter + Sort combined
  const processedItems = React.useMemo(() => {
    let data = items;

    // Search filter (unchanged)
    if (searchText.trim()) {
      data = data.filter((item) =>
        item.DocumentTitle?.toLowerCase().includes(searchText.trim().toLowerCase())
      );
    }

    // Order0 sorting
    return [...data].sort((a, b) => {
      const aHasOrder = a.Order0 !== null && a.Order0 !== undefined;
      const bHasOrder = b.Order0 !== null && b.Order0 !== undefined;

      if (aHasOrder && bHasOrder) {
        return (a.Order0 as number) - (b.Order0 as number);
      }

      if (aHasOrder) return -1;
      if (bHasOrder) return 1;

      return a.Id - b.Id;
    });

  }, [items, searchText]);

  return (
    <div
      className={styles.proceduresSection}
      dir={isRtl ? 'rtl' : 'ltr'}
      lang={lang === 'default' ? 'en' : lang}
    >
      <div className={styles.proceduresCard}>

        {/* Header */}
        <div className={styles.proceduresHeader}>
          <div className={styles.proceduresTitle}>
            <div className={styles.proceduresTitleIcon}>
              <img src={FolderIconPath} alt="folderIcon" />
            </div>
            <span>{WepartTitle}</span>
          </div>
        </div>

        {/* Body */}
        <div className={styles.proceduresBody}>

          {/* Search */}
          <div className={styles.proceduresSearch}>
            <input
              type="text"
              placeholder={L?.searchText}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
            <span className={styles.proceduresSearchIcon}>
              <img src={SearchIconPath} alt="searchIcon" />
            </span>
          </div>

          {/* List */}
          <div className={styles.proceduresList}>
            {processedItems.length === 0 ? (
              <div className={styles.noDataMessage}>
                {L.noItemsText}
              </div>
            ) : (
              processedItems.map((item) => {
                let iconUrl = DefaultFileIcon;

                // Link field (new behavior)
                const linkUrl =
                  typeof item.Link === "string"
                    ? item.Link
                    : item.Link?.Url;

                // Attachment logic for icon (restored)
                try {
                  if (item.Icon && item.AttachmentFiles?.length) {
                    const iconData = JSON.parse(item.Icon);
                    const fileName = iconData?.fileName;

                    const matchedIcon = item.AttachmentFiles.find(
                      (a) => a.FileName === fileName
                    );

                    if (matchedIcon?.ServerRelativeUrl) {
                      iconUrl = matchedIcon.ServerRelativeUrl;
                    }
                  }
                } catch (error) {
                  console.warn("Icon parsing failed", error);
                }

                return (
                  <a
                    key={item.Id}
                    href={linkUrl ? linkUrl : undefined}
                    onClick={(e) => {
                      if (!linkUrl) e.preventDefault();
                    }}
                    className={styles.procedureItem}
                    target="_blank"
                    data-interception="off"
                    rel="noopener noreferrer"
                  >
                    <span className={styles.procedureIcon}>
                      <img src={iconUrl} alt="itemIcon" />
                    </span>

                    <span className={styles.procedureText}>
                      {item.DocumentTitle}
                    </span>
                  </a>
                );
              })
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default HomePageCompanyProcedures;