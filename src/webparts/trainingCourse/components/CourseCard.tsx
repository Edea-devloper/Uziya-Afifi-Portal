import * as React from 'react';
import styles from './TrainingCourse.module.scss';
import { Training_Course_Card_Text } from '../../../common/translations';
import '../../../common/font.module.scss';
import { detectLanguageFromUrlAndHomePageUrl } from '../../../utilities/utils';
import { WebPartContext } from '@microsoft/sp-webpart-base';

interface ICourseCardProps {
  course: any;
  animationDelay: number;
  index: number;
  onRegisterClick: (courseName: string) => void;
  isTrainingCourseWebpart: boolean;
  context: WebPartContext;
  IsShowRegistrationButton: boolean;
}

const CourseCard: React.FC<ICourseCardProps> = ({
  course,
  animationDelay,
  index,
  onRegisterClick,
  isTrainingCourseWebpart,
  context,
  IsShowRegistrationButton
}) => {

  const isAfterNinth = index >= 9;
  const lang = detectLanguageFromUrlAndHomePageUrl(context);
  const LangaugeLable = Training_Course_Card_Text[lang];

  let imageUrl = "";

  if (course.CourseCardImage) {
    try {
      const parsed = JSON.parse(course.CourseCardImage);
      const imageFileName: string | null = parsed?.fileName || null;

      if (imageFileName && course.AttachmentFiles?.length) {
        const imageIndex = course.AttachmentFiles.findIndex(
          (file: any) => file.FileName === imageFileName
        );
        imageUrl = imageIndex !== -1
          ? course.AttachmentFiles[imageIndex].ServerRelativeUrl
          : "";
      }
    } catch (error) {
      console.error("Course card image parse error:", error);
    }
  }

  const shouldShowRegistrationButton =
    IsShowRegistrationButton && course?.IsShowRegistrationButton;

  // ── Render ──────────────────────────────────────────────
  return (
    <div
      className={styles.courseCard}
      style={{ animationDelay: `${animationDelay}s` }}
    >
      {/* Image */}
      <div className={styles.courseImage}>
        {imageUrl ? (
          <img src={imageUrl} alt={course?.Title} loading="lazy" />
        ) : (
          <p className={styles.imageAltText}>No Image Available</p>
        )}

        {course.Category?.Title && (
          <span className={styles.courseCategory}>
            {course.Category.Title}
          </span>
        )}
      </div>

      {/* Content */}
      <div className={styles.courseContent}>
        <a
          title={course?.Title}
          href={course?.PageURL?.Url}
          style={{ cursor: course?.PageURL?.Url ? 'pointer' : 'default' }}
          data-interception="off"
          target="_blank"
          rel="noopener noreferrer"
          className={`${styles.truncate3} ${styles.courseTitle}`}
        >
          {course?.Title}
        </a>

        {shouldShowRegistrationButton && (
          isTrainingCourseWebpart ? (
            <button
              className={`${styles.truncate3} ${styles.courseRegisterBtn} ${isAfterNinth ? styles.courseRegisterTextAlt : ''}`}
              onClick={() => onRegisterClick(course.Title)}
            >
              {LangaugeLable.courseRegisterBtn}
            </button>
          ) : (
            <a
              href={course?.CourseRegisterURL?.Url}
              data-interception="off"
              target={course?.CourseRegisterURL?.Url ? "_blank" : undefined}
              rel={course?.CourseRegisterURL?.Url ? "noopener noreferrer" : undefined}
              className={`${styles.courseRegisterText} ${isAfterNinth ? styles.courseRegisterTextAlt : ''}`}
            >
              {LangaugeLable.courseRegister}
            </a>
          )
        )}
      </div>
    </div>
  );
};

export default CourseCard;