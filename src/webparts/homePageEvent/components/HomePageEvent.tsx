import * as React from 'react';
import styles from './HomePageEvent.module.scss';
import type { IHomePageEventProps } from './IHomePageEventProps';
import { useEffect, useState } from 'react';
import { readHomePageEventCacheThenRefresh, IEventItem } from '../Utility/utils';
import { Event_LABELS } from '../../../common/translations';
import '../../../common/font.module.scss';
import { detectLanguageFromUrlAndHomePageUrl } from '../../../utilities/utils';
const Xmark = require('../assets/xmark.png');

const HomePageEvent: React.FC<IHomePageEventProps> = ({ context, listId, WebpartTitle }) => {
  const [events, setEvents] = useState<IEventItem[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<IEventItem | null>(null); // ← ADDED

  const currentLanguage = detectLanguageFromUrlAndHomePageUrl(context);
  const labels_event = Event_LABELS[currentLanguage] ?? Event_LABELS.default;
  const isRtl = currentLanguage === 'ar' || currentLanguage === 'he';
  const locale_Event =
    currentLanguage === 'he' ? 'he-IL' :
      currentLanguage === 'ar' ? 'ar-SA' :
        'en-US';

  useEffect(() => {
    const fetchEventData = async (): Promise<void> => {
      if (!listId) return;

      const result = await readHomePageEventCacheThenRefresh(
        context,
        listId,
        (delta) => {
          if (delta?.nextEnv?.value) {
            const freshData = delta.nextEnv.value.map(item => ({ ...item }));

            const sortedData = [...freshData].sort((a, b) => {
              const aHasOrder = a.Order0 !== null && a.Order0 !== undefined;
              const bHasOrder = b.Order0 !== null && b.Order0 !== undefined;

              if (aHasOrder && bHasOrder) return (a.Order0 as number) - (b.Order0 as number);
              if (aHasOrder) return -1;
              if (bHasOrder) return 1;
              return a.Id - b.Id;
            });

            setEvents(sortedData);
          }
        }
      );

      if (result?.env?.value) {
        const freshData = result.env.value.map(item => ({ ...item }));

        const sortedData = [...freshData].sort((a, b) => {
          const aHasOrder = a.Order0 !== null && a.Order0 !== undefined;
          const bHasOrder = b.Order0 !== null && b.Order0 !== undefined;

          if (aHasOrder && bHasOrder) {
            return (a.Order0 as number) - (b.Order0 as number);
          }

          if (aHasOrder) return -1;
          if (bHasOrder) return 1;

          return a.Id - b.Id;
        });

        setEvents(sortedData);
      }
    };

    fetchEventData();
  }, [listId]);

  // ← ADDED: moved outside map so modal can reuse it
  const parseTime = (dateStr: string, timeStr: string): Date | null => {
    if (!dateStr || !timeStr) return null;

    // Normalize: "12" → "12:00", "9" → "09:00", "12:30" stays "12:30"
    const normalize = (t: string): string => {
      const trimmed = t.trim();
      // If it's a plain number (1–24), treat it as hours only
      if (/^\d{1,2}$/.test(trimmed)) {
        const hours = parseInt(trimmed, 10);
        if (hours < 1 || hours > 24) return ''; // invalid range
        const h = hours === 24 ? 0 : hours; // 24:00 → 00:00 next day edge case
        return `${String(h).padStart(2, '0')}:00`;
      }
      // Already HH:MM or H:MM — validate hours 0–24
      if (/^\d{1,2}:\d{2}$/.test(trimmed)) {
        const hours = parseInt(trimmed.split(':')[0], 10);
        if (hours < 0 || hours > 24) return ''; // invalid
        return trimmed.padStart(5, '0'); // "9:00" → "09:00"
      }
      return ''; // unrecognized format
    };

    const normalized = normalize(timeStr);
    if (!normalized) return null; // signals invalid time — NOT invalid date

    try {
      return new Date(`${dateStr.split('T')[0]}T${normalized}:00`);
    } catch {
      return null;
    }
  };

  const bodyClass = [
    styles.HomePageEvent_body,
    isRtl ? styles.HomePageEvent_body_rtl : '',
  ].filter(Boolean).join(' ');

  const listClass = [
    styles.HomePageEvent_list,
    isRtl ? styles.HomePageEvent_list_rtl : styles.HomePageEvent_list_ltr,
  ].join(' ');

  return (
    <div className={styles.HomePageEvent_container} dir={isRtl ? 'rtl' : 'ltr'} lang={locale_Event}>

      {/* ── HEADER ── */}
      <div className={styles.HomePageEvent_header}>
        <span className={styles.HomePageEvent_headerTitle}>
          {WebpartTitle || labels_event.events}
        </span>
        <span className={styles.HomePageEvent_headerDate}>
          {new Date().toLocaleDateString(locale_Event, {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </span>
      </div>

      {/* ── BODY ── */}
      <div className={bodyClass}>
        <div className={listClass}>

          {events.length === 0 && (
            <p className={styles.HomePageEvent_empty}>
              {labels_event.noEventsMessage ?? 'No upcoming events.'}
            </p>
          )}

          {events.map((item, index) => {
            const eventDate = item.Date ? new Date(item.Date) : null;

            // parseTime is now defined above, removed from here

            const startTime = parseTime(item.Date, item.StartTime);
            const endTime = parseTime(item.Date, item.EndTime);

            return (
              <div key={index} className={styles.HomePageEvent_card} onClick={() => setSelectedEvent(item)}> {/* ← ADDED onClick */}

                {/* Date badge — same format as before */}
                <div className={styles.HomePageEvent_dateBlock}>
                  <div className={styles.HomePageEvent_day}>
                    {eventDate ? eventDate.getDate() : '-'}
                  </div>
                  <div className={styles.HomePageEvent_month}>
                    {eventDate
                      ? eventDate.toLocaleString(locale_Event, { month: 'short' })
                      : '-'}
                  </div>
                </div>

                {/* Info */}
                <div className={styles.HomePageEvent_content}>
                  <div className={styles.HomePageEvent_title}>{item.Title}</div>
                  <div className={styles.HomePageEvent_time}>
                    {startTime && endTime ? (
                      <>
                        <span>{startTime.toLocaleTimeString(locale_Event, { hour: '2-digit', minute: '2-digit', hour12: false })}</span>
                        <span>-</span>
                        <span>{endTime.toLocaleTimeString(locale_Event, { hour: '2-digit', minute: '2-digit', hour12: false })}</span>
                      </>
                    ) : item.StartTime && item.EndTime ? (
                      <span className={styles.HomePageEvent_timeInvalid}>
                        {labels_event.invalidTime ?? 'Invalid time'}
                      </span>
                    ) : '-'}
                  </div>
                </div>

              </div>
            );
          })}

        </div>
      </div>

      {selectedEvent && (
        <div className={styles.HomePageEvent_overlay} onClick={() => setSelectedEvent(null)}>
          <div className={styles.HomePageEvent_modal} onClick={e => e.stopPropagation()}>

            <div className={styles.HomePageEvent_modalHeader}>
              <div className={styles.HomePageEvent_modalHeaderLeft}>
                <div className={styles.HomePageEvent_modalDateBadge}>
                  <div className={styles.HomePageEvent_modalDay}>
                    {selectedEvent.Date ? new Date(selectedEvent.Date).getDate() : '-'}
                  </div>
                  <div className={styles.HomePageEvent_modalMonth}>
                    {selectedEvent.Date
                      ? new Date(selectedEvent.Date).toLocaleString(locale_Event, { month: 'short' })
                      : '-'}
                  </div>
                </div>
                <div className={styles.HomePageEvent_modalTitleWrap}>
                  <div className={styles.HomePageEvent_modalLabel}>{labels_event.events}</div>
                  <div className={styles.HomePageEvent_modalName} title={selectedEvent.Title}>
                    {selectedEvent.Title}
                  </div>
                </div>
              </div>
              <button className={styles.HomePageEvent_modalClose} onClick={() => setSelectedEvent(null)}>
                <img className={styles.HomePageEvent_modalCloseIcon} src={Xmark} alt={labels_event.closeLabel} />
              </button>
            </div>

            <div className={styles.HomePageEvent_modalBody}>
              <div className={styles.HomePageEvent_modalField}>
                <span className={styles.HomePageEvent_modalFieldLabel}>{labels_event.title}</span>
                <span className={styles.HomePageEvent_modalFieldValue}>{selectedEvent.Title}</span>
              </div>
              <div className={styles.HomePageEvent_modalField}>
                <span className={styles.HomePageEvent_modalFieldLabel}>{labels_event.date}</span>
                <span className={styles.HomePageEvent_modalFieldValue}>
                  {selectedEvent.Date
                    ? new Date(selectedEvent.Date).toLocaleDateString(locale_Event, {
                      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                    })
                    : '-'}
                </span>
              </div>
              <div className={styles.HomePageEvent_modalField}>
                <span className={styles.HomePageEvent_modalFieldLabel}>{labels_event.time}</span>
                <span className={styles.HomePageEvent_modalFieldValue}>
                  {(() => {
                    const s = parseTime(selectedEvent.Date, selectedEvent.StartTime);
                    const e = parseTime(selectedEvent.Date, selectedEvent.EndTime);
                    if (s && e) {
                      return `${s.toLocaleTimeString(locale_Event, { hour: '2-digit', minute: '2-digit', hour12: false })} - ${e.toLocaleTimeString(locale_Event, { hour: '2-digit', minute: '2-digit', hour12: false })}`;
                    }
                    if (selectedEvent.StartTime && selectedEvent.EndTime) {
                      return labels_event.invalidTime ?? 'Invalid time';
                    }
                    return '-';
                  })()}
                </span>
              </div>
            </div>

          </div>
        </div>
      )}
      {/* ── END POPUP MODAL ── */}

    </div>
  );
};

export default HomePageEvent;