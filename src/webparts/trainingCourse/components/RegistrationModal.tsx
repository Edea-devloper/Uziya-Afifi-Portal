import * as React from 'react';
import { WebPartContext } from '@microsoft/sp-webpart-base';
import { IRegistrationForm } from './ITrainingCourseProps';
import styles from './TrainingCourse.module.scss';
// import { detectLanguageFromUrl } from '../Utility/utils';
import { Training_Course_Modal_LABELS } from '../../../common/translations';
import { PeoplePicker, PrincipalType } from "@pnp/spfx-controls-react/lib/PeoplePicker";
import '../../../common/font.module.scss';
import {
  fetchInterestReasonChoices,
  saveRegistrationToList,
} from '../Utility/utils';
import { detectLanguageFromUrlAndHomePageUrl } from '../../../utilities/utils';

// ── Props ──────────────────────────────────────────────────
interface IRegistrationModalProps {
  courseName: string;
  employeeName: string;
  employeeEmail: string;
  context: WebPartContext;
  listId: string;
  onClose: () => void;
  onSubmit: () => void;
}


// ── Component ──────────────────────────────────────────────
const RegistrationModal: React.FC<IRegistrationModalProps> = ({
  courseName,
  employeeName,
  employeeEmail,
  context,
  listId,
  onClose,
  onSubmit,
}) => {
  const lang = detectLanguageFromUrlAndHomePageUrl(context);
  const LangaugeLable = Training_Course_Modal_LABELS[lang];
  const isRtl = lang === 'ar' || lang === 'he';

  const [form, setForm] = React.useState<IRegistrationForm>({
    employeeName,
    employeeEmail,
    courseName,
    company: '',
    department: '',
    role: '',
    directManager: '',
    phone: '',
    interestReason: '',
  });

  const [errors, setErrors] = React.useState<Partial<Record<keyof IRegistrationForm, string>>>({});
  const [interestChoices, setInterestChoices] = React.useState<{ value: string; label: string }[]>([]);
  const [isSubmitting, setIsSubmitting] = React.useState<boolean>(false);
  const [submitStatus, setSubmitStatus] = React.useState<'idle' | 'success' | 'error'>('idle');

  // ── Load choice column values from SP list ─────────────
  React.useEffect(() => {
    if (!listId) return;
    fetchInterestReasonChoices(context, listId)
      .then((choices: { value: string; label: string }[]) => setInterestChoices(choices))
      .catch((err: any) => console.error('Failed to load interest reason choices:', err));
  }, [listId]);

  // ── Sync auto-filled props ─────────────────────────────
  React.useEffect(() => {
    setForm(prev => ({ ...prev, courseName, employeeName, employeeEmail }));
  }, [courseName, employeeName, employeeEmail]);

  // ── Escape key ─────────────────────────────────────────
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // ── Handlers ───────────────────────────────────────────
  const handleChange = (field: keyof IRegistrationForm) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>): void => {
      setForm(prev => ({ ...prev, [field]: e.target.value }));
      if (errors[field]) setErrors(prev => ({ ...prev, [field]: undefined }));
    };

  const validate = (): boolean => {
    const requiredFields: (keyof IRegistrationForm)[] = [
      'company', 'department', 'role', 'directManager', 'phone', 'interestReason',
    ];
    const newErrors: Partial<Record<keyof IRegistrationForm, string>> = {};
    requiredFields.forEach(field => {
      if (!form[field]?.trim()) newErrors[field] = LangaugeLable.requiredField;
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (): Promise<void> => {
    if (!validate()) return;

    setIsSubmitting(true);
    setSubmitStatus('idle');

    const success = await saveRegistrationToList(
      context,
      listId,
      form
    );

    setIsSubmitting(false);

    if (success) {
      setSubmitStatus('success');
      setTimeout(() => {
        onSubmit();
        onClose();
      }, 1500);
    } else {
      setSubmitStatus('error');
    }
  };

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>): void => {
    if (e.target === e.currentTarget) onClose();
  };

  // ── Render ─────────────────────────────────────────────
  return (
    <div
      className={styles.modalOverlay}
      onClick={handleOverlayClick}
      role="dialog"
      aria-modal="true"
      dir={isRtl ? 'rtl' : 'ltr'}
      lang={lang === 'default' ? 'en' : lang}
    >
      <div className={styles.modal}>

        {/* ── Header ── */}
        <div className={styles.modalHeader}>
          <h2>{LangaugeLable.modalTitle}</h2>
          <button className={styles.modalClose} onClick={onClose} aria-label={LangaugeLable.closeLabel}>
            <svg viewBox="0 0 24 24">
              <path d="M18 6L6 18M6 6l12 12" strokeWidth="2" />
            </svg>
          </button>
        </div>

        {/* ── Body ── */}
        <div className={styles.modalBody}>

          {/* Status banners */}
          {submitStatus === 'success' && (
            <div style={{ background: '#d4edda', color: '#155724', padding: '10px 16px', borderRadius: 6, marginBottom: 12 }}>
              {LangaugeLable.successMessage}
            </div>
          )}
          {submitStatus === 'error' && (
            <div style={{ background: '#f8d7da', color: '#721c24', padding: '10px 16px', borderRadius: 6, marginBottom: 12 }}>
              {LangaugeLable.errorMessage}
            </div>
          )}

          {/* ── Auto-filled section ── */}
          <div className={styles.formSection}>
            <div className={styles.formSectionTitle}>
              <svg viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z" />
              </svg>
              {LangaugeLable.autoSection}
            </div>
            <p className={styles.autoFillNote}>{LangaugeLable.autoFillNote}</p>

            <div className={styles.formRow}>
              {/* Employeename */}
              <div className={styles.formGroup}>
                <label>{LangaugeLable.employeeName}</label>
                <input type="text" value={form.employeeName} readOnly className={styles.autoFilled} />
              </div>
              {/* Email */}
              <div className={styles.formGroup}>
                <label>{LangaugeLable.email}</label>
                <input type="email" value={form.employeeEmail} readOnly className={styles.autoFilled} />
              </div>
            </div>

            <div className={`${styles.formRow} ${styles.formRowSingle}`}>
              {/* Contentoftherequest */}
              <div className={styles.formGroup}>
                <label>{LangaugeLable.requestContent}</label>
                <input
                  type="text"
                  value={LangaugeLable.requestContentValue(form.courseName)}
                  readOnly
                  className={styles.autoFilled}
                />
              </div>
            </div>
          </div>

          {/* ── User-input section ── */}
          <div className={styles.formSection}>
            <div className={styles.formSectionTitle}>
              <svg viewBox="0 0 24 24">
                <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
              </svg>
              {LangaugeLable.manualSection}
            </div>

            <div className={`${styles.formRow} ${styles.formRowTriple}`}>
              {/* Company */}
              <div className={styles.formGroup}>
                <label><span className={styles.required}>*</span> {LangaugeLable.company}</label>
                <input
                  type="text"
                  value={form.company}
                  onChange={handleChange('company')}
                  placeholder={errors.company ? LangaugeLable.requiredField : LangaugeLable.companyPlaceholder}
                  style={errors.company ? { borderColor: '#e74c3c' } : {}}
                />
              </div>
              {/* Department */}
              <div className={styles.formGroup}>
                <label><span className={styles.required}>*</span> {LangaugeLable.department}</label>
                <input
                  type="text"
                  value={form.department}
                  onChange={handleChange('department')}
                  placeholder={errors.department ? LangaugeLable.requiredField : LangaugeLable.departmentPlaceholder}
                  style={errors.department ? { borderColor: '#e74c3c' } : {}}
                />
              </div>
              {/* Role */}
              <div className={styles.formGroup}>
                <label><span className={styles.required}>*</span> {LangaugeLable.role}</label>
                <input
                  type="text"
                  value={form.role}
                  onChange={handleChange('role')}
                  placeholder={errors.role ? LangaugeLable.requiredField : LangaugeLable.rolePlaceholder}
                  style={errors.role ? { borderColor: '#e74c3c' } : {}}
                />
              </div>
            </div>

            <div className={`${styles.formRow} ${styles.formRowTriple}`}>
              {/* Directmanager */}
              <div className={styles.formGroup}>
                <label>
                  <span className={styles.required}>*</span> {LangaugeLable.directManager}
                </label>
                <div className={styles.peoplePickerWrapper}>
                  <PeoplePicker
                    placeholder={LangaugeLable.PeoplePickerPlaceholder}
                    context={context as any}
                    webAbsoluteUrl={context.pageContext.web.absoluteUrl}
                    personSelectionLimit={1}
                    showtooltip={true}
                    required={true}
                    disabled={false}
                    ensureUser={true}
                    principalTypes={[PrincipalType.User]}
                    resolveDelay={300}
                    onChange={(items: any[]) => {
                      if (items.length > 0) {
                        setForm(prev => ({
                          ...prev,
                          directManager: items[0].secondaryText
                        }));
                      } else {
                        setForm(prev => ({ ...prev, directManager: '' }));
                      }
                    }}
                  />
                </div>
              </div>
              {/* Telephone */}
              <div className={styles.formGroup}>
                <label><span className={styles.required}>*</span> {LangaugeLable.phone}</label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={handleChange('phone')}
                  placeholder={errors.phone ? LangaugeLable.requiredField : LangaugeLable.phonePlaceholder}
                  style={errors.phone ? { borderColor: '#e74c3c' } : {}}
                />
              </div>
              {/* Reasonforinterest — Choice column loaded from SP list */}
              <div className={styles.formGroup}>
                <label><span className={styles.required}>*</span> {LangaugeLable.interestReason}</label>
                <select
                  value={form.interestReason}
                  onChange={handleChange('interestReason')}
                  style={errors.interestReason ? { borderColor: '#e74c3c' } : {}}
                >
                  <option value="">{errors.interestReason ? LangaugeLable.requiredField : LangaugeLable.selectPlaceholder}</option>
                  {interestChoices.map((r) => (
                    <option key={r.value} value={r.value}>{r.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* ── Footer ── */}
        <div className={styles.modalFooter}>
          <button
            className={styles.btnSubmit}
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            <svg viewBox="0 0 24 24">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
            {isSubmitting ? LangaugeLable.submitting : LangaugeLable.submit}
          </button>
          <button className={styles.btnCancel} onClick={onClose} disabled={isSubmitting}>
            {LangaugeLable.cancel}
          </button>
        </div>

      </div>
    </div>
  );
};

export default RegistrationModal;
