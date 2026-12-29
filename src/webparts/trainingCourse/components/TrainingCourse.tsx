import * as React from 'react';
import { ICourse } from './ITrainingCourseProps';
import {
  Dropdown,
  IDropdownOption,
  IDropdownStyles,
} from '@fluentui/react';
import '../../../common/font.module.scss';
import CourseCard from './CourseCard';
import RegistrationModal from './RegistrationModal';
import styles from './TrainingCourse.module.scss';
import { ITrainingCourseProps } from './ITrainingCourseProps';
import { Training_Course_Card_Text, Training_Course_LABELS } from '../../../common/translations';
import { readCacheheroSectionDetailsThenRefresh, readTrainingCoursesCacheThenRefresh } from '../Utility/utils';
import { detectLanguageFromUrlAndHomePageUrl } from '../../../utilities/utils';

// ── Constants ──────────────────────────────────────────────
const PAGE_SIZE = 9;

// ── Component ──────────────────────────────────────────────
const TrainingCourse: React.FC<ITrainingCourseProps> = ({
  trainingDetailsList,
  heroSectionDetailsList,
  heroSectionWebpartName,
  context,
  currentUserName,
  currentUserEmail,
  TrainingCourseRegistrationDetailsList,
  isTrainingCourseWebpart,
  IsShowRegistrationButton
}) => {
  // ── State ────────────────────────────────────────────────
  const [searchQuery, setSearchQuery] = React.useState<string>('');
  const [selectedCategories, setSelectedCategories] = React.useState<string[]>([]);
  const [visibleCount, setVisibleCount] = React.useState<number>(PAGE_SIZE);
  const [activeCourse, setActiveCourse] = React.useState<string | null>(null);
  const [courses, setCourses] = React.useState<ICourse[]>([]);
  const [heroSection, setHeroSection] = React.useState<any[]>([]);
  const [isLoadingMore, setIsLoadingMore] = React.useState<boolean>(false);

  const lang = detectLanguageFromUrlAndHomePageUrl(context);
  const LangaugeLable = Training_Course_LABELS[lang];
  const isRtl = lang === 'ar' || lang === 'he';


  // ── Responsive dropdown width ─────────────────────────────
const getDropdownWidth = (): number | undefined => {
  const w = window.innerWidth;
  if (w <= 768) return undefined;          
  if (w >= 769 && w <= 1024) return 200;  
  return 220;                             
};

const [dropdownWidth, setDropdownWidth] = React.useState<number | undefined>(getDropdownWidth());

  React.useEffect(() => {
    const handleResize = (): void => setDropdownWidth(getDropdownWidth());
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const CategorydropdownStyles: Partial<IDropdownStyles> = {
     dropdown: {
      minWidth: "150px",
      maxWidth: dropdownWidth,
      width: dropdownWidth,
  },
    title: {
      fontSize: "15.2px",
      height: 50,
      maxHeight: 50,
      lineHeight: '50px',
      display: 'flex',
      alignItems: 'center',
      overflow: 'hidden',
      whiteSpace: 'nowrap',
      border: '1px solid #e0e0e0',
      borderRadius: 8,
      paddingRight: isRtl ? '12px' : '32px',
      paddingLeft: isRtl ? '32px' : '12px',
      selectors: {
        ':hover': { border: '1px solid #e0e0e0' },
        ':focus': { border: '1px solid #e0e0e0', outline: 'none' },
        ':active': { border: '1px solid #e0e0e0' },
      },
    },
    caretDownWrapper: {
      height: 50,
      display: 'flex',
      alignItems: 'center',
      position: 'absolute',
      left: isRtl ? 14 : 'auto',
      right: isRtl ? 'auto' : 14,
    },
    callout: {
      width: '220px !important',
      maxWidth: '220px !important',
    },
    dropdownItem: {
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      direction:"ltr"
    },
    dropdownItemSelected: {
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      direction:"ltr"
    },
  };

  const handleLoadMore = async (): Promise<void> => {
    setIsLoadingMore(true);
    setVisibleCount(prev => prev + PAGE_SIZE);
    //  wait for browser to actually paint the new cards
    await new Promise<void>(resolve => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setTimeout(resolve, 150); // small buffer after paint
        });
      });
    });
    setIsLoadingMore(false);
  };

  const CategorydropdownOptions: IDropdownOption[] = React.useMemo(() => {
    const set = new Set<string>();
    courses.forEach((c: any) => {
      if (c.Category?.Title) set.add(c.Category.Title);
    });
    return Array.from(set).map(cat => ({ key: cat, text: cat }));
  }, [courses]);


  // Add this helper function inside the component (before return)
  const renderDropdownTitle = (): JSX.Element => {
    const selectedOptions = CategorydropdownOptions.filter(o =>
      selectedCategories.includes(o.key as string)
    );

    if (selectedOptions.length === 0) {
      return <span style={{ color: '#605e5c' }}>{LangaugeLable.categoryPlaceholder}</span>;
    }

    if (selectedOptions.length === 1) {
      return (
        <span style={{
          overflow: 'hidden',
          whiteSpace: 'nowrap',
          textOverflow: 'ellipsis',
          display: 'block',
          maxWidth: '170px'   //   clamp single name
        }}>
          {selectedOptions[0].text}
        </span>
      );
    }

    //   More than 1: show first name truncated + "+N more"
    const remaining = selectedOptions.length - 1;
    return (
      <span style={{
        display: 'flex',
        alignItems: 'center',
        gap: 4,
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        maxWidth: '170px'
      }}>
        <span style={{
          overflow: 'hidden',
          whiteSpace: 'nowrap',
          textOverflow: 'ellipsis',
          flexShrink: 1,
          minWidth: 0,        //   critical for ellipsis inside flex
        }}>
          {selectedOptions[0].text}
        </span>
        <span style={{ flexShrink: 0, fontWeight: 600, color: '#0078d4' }}>
          +{remaining}
        </span>
      </span>
    );
  };

  // ── Derived: filtered courses ────────────────────────────

  const filteredCourses: any[] = React.useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const staticRegisterText =
      Training_Course_Card_Text[lang].courseRegisterBtn.toLowerCase() || Training_Course_Card_Text[lang].courseRegister.toLowerCase();

    return courses.filter((course: any) => {
      const category = course.Category?.Title ?? "";
      const title = course.Title?.toLowerCase() ?? "";

      const matchesCategory =
        selectedCategories.length === 0 ||
        selectedCategories.includes(category);

      const matchesSearch =
        !q ||
        title.includes(q) ||
        staticRegisterText.includes(q);

      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, selectedCategories, courses, lang]);

  const visibleCourses = filteredCourses.slice(0, visibleCount);
  const hasMore = visibleCount < filteredCourses.length;



  const sortByOrderThenId = (items: any[]) => {
    return [...items].sort((a, b) => {
      const aHasOrder =
        a.Order0 !== null &&
        a.Order0 !== undefined &&
        a.Order0 !== "";

      const bHasOrder =
        b.Order0 !== null &&
        b.Order0 !== undefined &&
        b.Order0 !== "";

      // both have Order0
      if (aHasOrder && bHasOrder) {
        const aOrder = Number(a.Order0);
        const bOrder = Number(b.Order0);

        if (aOrder !== bOrder) {
          return aOrder - bOrder;
        }

        return (a.ID || 0) - (b.ID || 0);
      }

      // only a has Order0
      if (aHasOrder && !bHasOrder) {
        return -1;
      }

      // only b has Order0
      if (!aHasOrder && bHasOrder) {
        return 1;
      }

      // both missing Order0
      return (a.ID || 0) - (b.ID || 0);
    });
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setSearchQuery(e.target.value);
    setVisibleCount(PAGE_SIZE); // Reset pagination on new search
  };

  React.useEffect(() => {
    const fetchCourseData = async () => {
      try {
        if (trainingDetailsList) {
          const result = await readTrainingCoursesCacheThenRefresh(
            context,
            trainingDetailsList,
            (d: any) => {
              if (d?.nextEnv?.value) {
                setCourses(sortByOrderThenId(d.nextEnv.value));
              }
            }
          );
          setCourses(sortByOrderThenId(result.env?.value ?? []));
        } else {
          setCourses([]);
        }

        if (heroSectionDetailsList) {
          setHeroSection([]);
          const heroResult = await readCacheheroSectionDetailsThenRefresh(
            context,
            heroSectionDetailsList,
            heroSectionWebpartName,
            (d: any) => {
              if (d?.nextEnv?.value) {
                setHeroSection(d.nextEnv.value);
              }
            }
          );
          setHeroSection(heroResult.env?.value ?? []);
        } else {
          setHeroSection([]);
        }
      } catch (error) {
        console.error("Error fetching SkillOnNetResources:", error);
      }
    };

    fetchCourseData();
  }, [context, trainingDetailsList, heroSectionDetailsList, heroSectionWebpartName]);

  const handleOpenModal = (courseName: string): void => setActiveCourse(courseName);
  const handleCloseModal = (): void => setActiveCourse(null);
  const handleClearFilters = (): void => {
    setSearchQuery('');
    setSelectedCategories([]);
    setVisibleCount(PAGE_SIZE);
  };
  const handleRegistrationSubmit = (): void => {
    handleCloseModal();
  };
  const handleCategoryDropdownChange = (
    _event: React.FormEvent<HTMLDivElement>,
    option?: IDropdownOption
  ): void => {
    if (!option) return;
    const key = option.key as string;
    setSelectedCategories(prev =>
      option.selected ? [...prev, key] : prev.filter(k => k !== key)
    );
    setVisibleCount(PAGE_SIZE);
  };

  const onRenderOption = (option?: IDropdownOption): JSX.Element => {
    if (!option) return <></>;
    return (
      <span
        title={option.text}   //   native tooltip on hover
        style={{
          display: 'block',
          overflow: 'hidden',
          whiteSpace: 'nowrap',
          textOverflow: 'ellipsis',
          width: '100%',
        }}
      >
        {option.text}
      </span>
    );
  };

  // ── Render ───────────────────────────────────────────────
  return (
    <div
      className={lang === 'default' ? styles.englishLayout : undefined}
      dir={isRtl ? 'rtl' : 'ltr'}
      lang={lang === 'default' ? 'en' : lang}
    >

      {/* ── Hero Banner ── */}
      <section
        className={styles.heroBanner }
        style={{
          backgroundImage: (() => {
            const item = heroSection?.[0];
            let imageUrl = "";

            if (item) {
              let imageFileName: string | null = null;
              let imageIndex: number = -1;

              if (item.HeroSectionImage) {
                try {
                  const parsed = JSON.parse(item.HeroSectionImage);
                  imageFileName = parsed?.fileName || null;
                } catch (error) {
                  console.error("Hero image parse error:", error);
                }
              }

              if (item.AttachmentFiles?.length && imageFileName) {
                imageIndex = item.AttachmentFiles.findIndex(
                  (file: any) => file.FileName === imageFileName
                );
              }

              imageUrl =
                imageIndex !== -1 && item.AttachmentFiles
                  ? item.AttachmentFiles[imageIndex].ServerRelativeUrl
                  : "";
            }

              if (imageUrl) {
        return `linear-gradient(rgba(0,0,0,0.55), rgba(0,0,0,0.55)), url(${imageUrl})`;
      } else {
        return `linear-gradient(0deg, rgba(0,0,0,.75) 0%, rgba(0,0,0,.4) 30%, rgba(0,0,0,.15) 100%)`;
      }
          })()
        }}
      >
           {(() => {
          const item = heroSection?.[0];
          const hasImage = (() => {
            if (!item?.HeroSectionImage) return false;
            try {
              const parsed = JSON.parse(item.HeroSectionImage);
              const fileName = parsed?.fileName;
              return !!(fileName && item.AttachmentFiles?.some((f: any) => f.FileName === fileName));
            } catch { return false; }
          })();

          return (
            <>
            {!hasImage && (
                <p className={styles.heroBannerAltText}></p>
              )}
              <h1 title={item?.Title} className={styles.truncate3}>{item?.Title}</h1>
              <p title={item?.Description} className={styles.truncate3}>{item?.Description}</p>
            </>
          );
        })()}
      </section>

      {/* ── Page Content ── */}
      <main className={styles.pageContainer}>

        {/* Search & Filter */}

        <div className={styles.searchFilterSection}>

          <div className={styles.leftControls}>
            <button
              className={styles.clearFilterBtn}
              onClick={handleClearFilters}
            >
              {LangaugeLable.clearFilters}
            </button>

            <Dropdown
              placeholder={LangaugeLable.categoryPlaceholder}
              ariaLabel={LangaugeLable.categoryPlaceholder}
              multiSelect
              options={CategorydropdownOptions}
              selectedKeys={selectedCategories}
              onChange={handleCategoryDropdownChange}
              styles={CategorydropdownStyles}
              onRenderTitle={renderDropdownTitle}
              onRenderOption={onRenderOption}
            />
          </div>

          <div className={styles.searchBox}>
            <input
              type="text"
              placeholder={LangaugeLable.searchPlaceholder}
              value={searchQuery}
              onChange={handleSearchChange}
              aria-label={LangaugeLable.searchPlaceholder}
            />
            <span className={styles.searchIcon} aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8" strokeWidth="2" />
                <path d="M21 21l-4.35-4.35" strokeWidth="2" />
              </svg>
            </span>
          </div>

        </div>

        {/* Courses Grid */}
        <div className={styles.coursesGrid}>
          {visibleCourses.length === 0 ? (
            <p className={styles.noResults}>{LangaugeLable.noResults}</p>
          ) : (
            visibleCourses.map((course, index) => (
              <CourseCard
                key={course.Id}
                course={course}
                index={index}
                animationDelay={0.1 + index * 0.05}
                onRegisterClick={handleOpenModal}
                isTrainingCourseWebpart={isTrainingCourseWebpart}
                context={context}
                IsShowRegistrationButton={IsShowRegistrationButton}
              />
            ))
          )}
        </div>



        {/* Load More */}
        {hasMore && (
          <div className={styles.loadMoreSection}>
            <button className={styles.btnLoadMore} onClick={handleLoadMore}>
              {LangaugeLable.loadMore}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M7 10l5 5 5-5z" />
              </svg>
            </button>
          </div>
        )}

      </main>

      {/* ── Registration Modal ── */}
      {activeCourse && (
        <RegistrationModal
          courseName={activeCourse}
          employeeName={currentUserName}
          employeeEmail={currentUserEmail}
          context={context}
          listId={TrainingCourseRegistrationDetailsList}
          onClose={handleCloseModal}
          onSubmit={handleRegistrationSubmit}
        />
      )}
    </div>
  );
};

export default TrainingCourse;