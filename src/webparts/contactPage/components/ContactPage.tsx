import * as React from 'react';
import styles from './ContactPage.module.scss';
import { IContactPageProps } from './IContactPageProps';
import '../../../common/font.module.scss';
import { readContactsCacheThenRefresh } from '../Utility/utils';
import { CONTACT_LABELS } from '../../../common/translations';
import { detectLanguageFromUrlAndHomePageUrl } from '../../../utilities/utils';

const displayName = (field: string): string => field.replace(/_/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2');
const groupValueKey = (value: string | undefined | null): string => (value || '').trim().replace(/\s+/g, ' ').toLocaleLowerCase();
const fieldValue = (contact: any, field: string): string => {
  if (!contact || !field) return '';
  let value = contact[field];
  if (value === undefined || value === null || value === '') {
    if (field.toLowerCase() === 'name' && contact.Title !== undefined) value = contact.Title;
    else if (field.toLowerCase() === 'title' && contact.Name !== undefined) value = contact.Name;
    else {
      const matchKey = Object.keys(contact).find(k => k.toLowerCase() === field.toLowerCase());
      if (matchKey && contact[matchKey] !== undefined) {
        value = contact[matchKey];
      }
    }
  }
  if (value === undefined || value === null || value === '') return '';
  if (Array.isArray(value)) return value.map(item => {
    if (item === undefined || item === null) return '';
    if (typeof item === 'object') return item.Title || item.Name || item.Label || String(item);
    return String(item);
  }).filter(Boolean).join(', ');
  if (typeof value === 'object') return value.Title || value.Name || value.Label || String(value);
  return String(value);
};

const ContactPage: React.FC<IContactPageProps> = (props) => {
  const [search, setSearch] = React.useState('');
  const [contacts, setContacts] = React.useState<any[]>([]);
  const [advancedSearchOpen, setAdvancedSearchOpen] = React.useState(false);
  const [filters, setFilters] = React.useState<{ [field: string]: string }>({});
  const [groupingField, setGroupingField] = React.useState(props.defaultGroupingField || '');
  const [groupingOptionValue, setGroupingOptionValue] = React.useState(props.defaultGroupingField || '');
  const [collapsedGroups, setCollapsedGroups] = React.useState<{ [group: string]: boolean }>({});

  React.useEffect(() => {
    const defaultGroupingField = props.defaultGroupingField || '';
    setGroupingField(defaultGroupingField);
    setGroupingOptionValue(defaultGroupingField);
  }, [props.defaultGroupingField]);
  React.useEffect(() => setFilters({}), [props.advancedSearchFields]);

  const clearFilters = (): void => {
    setSearch('');
    setFilters({});
  };

  React.useEffect(() => {
    const fetchContactsData = async (): Promise<void> => {
      try {
        if (!props.listId) {
          setContacts([]);
          return;
        }
        const result = await readContactsCacheThenRefresh(props.context, props.listId, (delta: any) => {
          if (delta?.nextEnv?.value) setContacts(delta.nextEnv.value);
        });
        setContacts(result.env?.value || []);
      } catch (error) {
        console.error('Error fetching contact data:', error);
      }
    };
    void fetchContactsData();
  }, [props.context, props.listId]);

  const groupingOptions = React.useMemo(() => {
    const seen = new Set<string>();
    return props.availableFields
      .map(field => String(field.key))
      .filter(field => {
        const key = groupValueKey(field);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
  }, [props.availableFields]);
  const getFieldLabel = (field: string): string => {
    const configuredField = props.advancedSearchFieldConfigurations.filter(item => item.field === field)[0];
    if (configuredField?.displayName) return configuredField.displayName;
    const option = props.availableFields.filter(item => String(item.key) === field)[0];
    return option ? option.text : displayName(field);
  };
  const filterOptions = React.useMemo(() => {
    const options: { [field: string]: string[] } = {};
    props.advancedSearchFields.forEach(field => {
      options[field] = Array.from(new Set(contacts.map(contact => fieldValue(contact, field)).filter(Boolean))).sort((a, b) => a.localeCompare(b));
    });
    return options;
  }, [contacts, props.advancedSearchFields]);

  const filtered = React.useMemo(() => contacts.filter((contact: any) => {
    const term = search.trim().toLowerCase();
    const matchesText = !term || Object.keys(contact || {}).some(key => fieldValue(contact, key).toLowerCase().includes(term));
    const matchesFilters = props.advancedSearchFields.every(field => !filters[field] || fieldValue(contact, field) === filters[field]);
    return matchesText && matchesFilters;
  }), [contacts, search, filters, props.advancedSearchFields]);

  const groups = React.useMemo(() => {
    const result: { key: string; comparisonKey: string; isEmpty: boolean; contacts: any[] }[] = [];
    if (!groupingField) return [{ key: '', comparisonKey: '', isEmpty: false, contacts: filtered }];
    filtered.forEach(contact => {
      const rawValue = fieldValue(contact, groupingField);
      const normalizedValue = groupValueKey(rawValue);
      const isEmpty = !normalizedValue || normalizedValue === '-';
      const key = isEmpty ? '-' : rawValue.trim();
      const comparisonKey = isEmpty ? '__empty_group__' : normalizedValue;
      let group = result.filter(item => item.comparisonKey === comparisonKey)[0];
      if (!group) {
        group = { key, comparisonKey, isEmpty, contacts: [] };
        result.push(group);
      }
      group.contacts.push(contact);
    });

    const sortingConfiguration = (props.groupSortingConfigurations || []).filter(configuration =>
      groupValueKey(configuration.field) === groupValueKey(groupingField)
    )[0];
    const sortDirection = props.groupSortDirection
      || sortingConfiguration?.direction
      || 'asc';

    const manualOrderConfiguration = (props.groupManualOrderConfigurations || []).filter(configuration =>
      groupValueKey(configuration.field) === groupValueKey(groupingField)
    )[0];
    const manualOrder = new Map<string, number>();
    if (manualOrderConfiguration?.manualOrder) {
      manualOrderConfiguration.manualOrder.split(',').forEach((value, index) => {
        const comparisonKey = groupValueKey(value);
        if (comparisonKey && !manualOrder.has(comparisonKey)) manualOrder.set(comparisonKey, index);
      });
    }

    const sortField = props.groupSortField && props.groupSortField.trim() ? props.groupSortField.trim() : '';
    const isSortingByGroupingField = !sortField || groupValueKey(sortField) === groupValueKey(groupingField);

    const getGroupSortValue = (group: { contacts: any[]; key: string }): { num?: number; str: string } => {
      if (isSortingByGroupingField) {
        return { str: group.key };
      }

      let minNum: number | undefined = undefined;
      let firstStr = '';

      for (const contact of group.contacts) {
        const raw = contact[sortField];
        if (raw !== undefined && raw !== null && raw !== '') {
          const num = Number(raw);
          if (!isNaN(num) && typeof raw !== 'boolean') {
            if (minNum === undefined || num < minNum) {
              minNum = num;
            }
          }
          if (!firstStr) {
            firstStr = fieldValue(contact, sortField);
          }
        }
      }

      if (minNum !== undefined) {
        return { num: minNum, str: firstStr || String(minNum) };
      }
      return { str: firstStr };
    };

    const populatedGroups = result.filter(group => !group.isEmpty).sort((a, b) => {
      const aManualOrder = manualOrder.get(a.comparisonKey);
      const bManualOrder = manualOrder.get(b.comparisonKey);
      if (aManualOrder !== undefined || bManualOrder !== undefined) {
        if (aManualOrder === undefined) return 1;
        if (bManualOrder === undefined) return -1;
        return aManualOrder - bManualOrder;
      }

      const aVal = getGroupSortValue(a);
      const bVal = getGroupSortValue(b);

      let comparison = 0;
      if (aVal.num !== undefined && bVal.num !== undefined) {
        comparison = aVal.num - bVal.num;
      } else if (aVal.num !== undefined) {
        comparison = -1;
      } else if (bVal.num !== undefined) {
        comparison = 1;
      } else {
        comparison = (aVal.str || '').localeCompare(bVal.str || '', undefined, { numeric: true, sensitivity: 'base' });
      }

      if (comparison === 0) {
        comparison = a.key.localeCompare(b.key, undefined, { numeric: true, sensitivity: 'base' });
      }

      return sortDirection === 'desc' ? -comparison : comparison;
    });

    const emptyGroups = result.filter(group => group.isEmpty);
    return [...populatedGroups, ...emptyGroups];
  }, [filtered, groupingField, props.groupManualOrderConfigurations, props.groupSortField, props.groupSortDirection, props.groupSortingConfigurations]);

  const language = detectLanguageFromUrlAndHomePageUrl(props.context);
  const labels = CONTACT_LABELS[language];
  const orderedContacts = React.useCallback((items: any[]): any[] => {
    const sortField = props.groupSortField && props.groupSortField.trim() ? props.groupSortField.trim() : '';
    const sortDirection = props.groupSortDirection === 'desc' ? -1 : 1;

    return [...items].sort((a, b) => {
      if (sortField) {
        let aRaw = a[sortField];
        let bRaw = b[sortField];

        if (aRaw === undefined) {
          const aKey = Object.keys(a).find(k => k.toLowerCase() === sortField.toLowerCase());
          if (aKey) aRaw = a[aKey];
          else if (sortField.toLowerCase() === 'name') aRaw = a.Title;
          else if (sortField.toLowerCase() === 'title') aRaw = a.Name;
        }
        if (bRaw === undefined) {
          const bKey = Object.keys(b).find(k => k.toLowerCase() === sortField.toLowerCase());
          if (bKey) bRaw = b[bKey];
          else if (sortField.toLowerCase() === 'name') bRaw = b.Title;
          else if (sortField.toLowerCase() === 'title') bRaw = b.Name;
        }

        const aNum = aRaw !== null && aRaw !== undefined && aRaw !== '' && !isNaN(Number(aRaw)) && typeof aRaw !== 'boolean' ? Number(aRaw) : undefined;
        const bNum = bRaw !== null && bRaw !== undefined && bRaw !== '' && !isNaN(Number(bRaw)) && typeof bRaw !== 'boolean' ? Number(bRaw) : undefined;

        let diff = 0;
        if (aNum !== undefined && bNum !== undefined) {
          diff = aNum - bNum;
        } else if (aNum !== undefined) {
          diff = -1;
        } else if (bNum !== undefined) {
          diff = 1;
        } else {
          const aStr = fieldValue(a, sortField);
          const bStr = fieldValue(b, sortField);
          if (aStr || bStr) {
            if (!aStr) diff = 1;
            else if (!bStr) diff = -1;
            else diff = aStr.localeCompare(bStr, undefined, { numeric: true, sensitivity: 'base' });
          }
        }

        if (diff !== 0) {
          return diff * sortDirection;
        }
      }

      const aOrder = a.Order0 !== null && a.Order0 !== undefined;
      const bOrder = b.Order0 !== null && b.Order0 !== undefined;
      let orderDiff = 0;
      if (aOrder && bOrder) orderDiff = Number(a.Order0) - Number(b.Order0);
      else if (aOrder) orderDiff = -1;
      else if (bOrder) orderDiff = 1;
      else {
        const aName = fieldValue(a, 'Name') || a.Title || '';
        const bName = fieldValue(b, 'Name') || b.Title || '';
        if (aName || bName) {
          orderDiff = aName.localeCompare(bName, undefined, { numeric: true, sensitivity: 'base' });
        } else {
          orderDiff = Number(a.Id || a.ID || 0) - Number(b.Id || b.ID || 0);
        }
      }

      return orderDiff * sortDirection;
    });
  }, [props.groupSortField, props.groupSortDirection]);

  const renderContact = (contact: any, index: number): React.ReactElement => {
    let attachmentLink = '';
    try {
      const photo = contact.Photo ? JSON.parse(contact.Photo) : null;
      const attachment = contact.AttachmentFiles && photo?.fileName && contact.AttachmentFiles.filter((file: any) => file.FileName === photo.fileName)[0];
      attachmentLink = attachment?.ServerRelativeUrl || '';
    } catch (error) { console.error('Photo parse error:', error); }

    return <div key={contact.Id || contact.ID || index} className={styles.contactCard} style={{ animationDelay: `${0.1 + index * 0.05}s` }}>
      <div className={styles.contactAvatar}>{attachmentLink ? <img src={attachmentLink} alt={contact.Name || 'Contact'} /> : <svg viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" /></svg>}</div>
      <div className={styles.contactInfo}>
        <div className={styles.contactName}>{contact.Name || '-'}</div>
        {contact.Email ? <a href={`mailto:${contact.Email}`} className={styles.contactEmail}>{contact.Email}</a> : <div className={styles.contactEmail}>-</div>}
        <div className={styles.contactDetails}>
          {/* <div className={styles.contactDetail}><span className={styles.contactDetailLabel}>{labels?.phoneLabel || 'Phone'} :</span><span className={styles.contactDetailValue}>{contact.Phone ? <a href={`tel:${contact.Phone}`}>{contact.Phone}</a> : '-'}</span></div> */}
          <div className={styles.contactDetail}><span className={styles.contactDetailLabel}>{labels?.Extension || 'Extension'} :</span><span className={styles.contactDetailValue}>{contact.Extension || '-'}</span></div>
          <div className={styles.contactDetail}><span className={styles.contactDetailLabel}>{labels?.companyLabel || 'Company'} :</span><span className={styles.contactDetailValue}>{contact.Company || '-'}</span></div>
          <div className={styles.contactDetail}><span className={styles.contactDetailLabel}>{labels?.departmentLabel || 'Department'} :</span><span className={styles.contactDetailValue}>{contact.Department || '-'}</span></div>
          <div className={styles.contactDetail}><span className={styles.contactDetailLabel}>{labels?.roleLabel || 'Role'} :</span><span className={styles.contactDetailValue}>{contact.Role || '-'}</span></div>
        </div>
      </div>
    </div>;
  };

  return <div className={styles.Contactcontainer} dir={language === 'default' ? 'ltr' : 'rtl'}><div className={styles.contactSection}>
    <div className={styles.Contactheader}>
      <h1 className={styles.ContactTitle}>{props.WebpartTitle || labels?.Heading}</h1>
      <div className={styles.contactsSearchRow}>
        <button type="button" className={styles.advancedSearchButton} onClick={() => setAdvancedSearchOpen(!advancedSearchOpen)} aria-expanded={advancedSearchOpen}>{labels?.advancedSearchLabel || 'Advanced search'} <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7 10l5 5 5-5z" /></svg></button>
        <div className={styles.groupingControl}>
          <select
            id="contactGrouping"
            aria-label={labels?.groupingLabel || 'Group By'}
            value={groupingOptionValue}
            onChange={event => {
              const value = event.target.value;
              setGroupingOptionValue(value);
              setGroupingField(value);
              setCollapsedGroups({});
            }}
          >
            <option value="">{labels?.nogrouping || 'No Grouping'}</option>
            {/* {groupingOptions.map(field => <option key={field} value={field}>{getFieldLabel(field)}</option>)} */}
            {groupingOptions.map(field => <option key={field} value={field}>{field}</option>)}
          </select>
        </div>
        <div className={styles.searchBox}><div><input type="text" placeholder={labels?.searchPlaceholder || 'Search Contacts'} value={search} onChange={event => setSearch(event.target.value)} />{search && <button type="button" className={styles.clearSearchButton} onClick={() => setSearch('')} aria-label={labels?.clearSearch || 'Clear search'}>×</button>}<span className={styles.searchboxicon}><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" strokeWidth="2" /><path d="M21 21l-4.35-4.35" strokeWidth="2" /></svg></span></div></div>
      </div>
    </div>
    {advancedSearchOpen && <div className={styles.advancedSearchPanel}><div className={styles.advancedSearchGrid}>{props.advancedSearchFields.map(field => <div key={field} className={styles.formGroup}><label htmlFor={`filter-${field}`}>{getFieldLabel(field)}</label><select id={`filter-${field}`} value={filters[field] || ''} onChange={event => setFilters({ ...filters, [field]: event.target.value })}><option value="">{labels?.allOption || 'All'}</option>{filterOptions[field].map(value => <option key={value} value={value}>{value}</option>)}</select></div>)}</div><div className={styles.advancedSearchActions}><button type="button" className={styles.clearFiltersButton} onClick={clearFilters}>{labels?.clearFilters || 'Clear filters'}</button></div></div>}
    <div className={styles.resultbody}><div className={styles.resultText}>{labels?.resultsText?.replace('{0}', filtered.length.toString()) || `Showing ${filtered.length} Results`}</div>
      {groups.map(group => <section key={group.key || 'all'} className={styles.contactGroup}>{groupingField && <button type="button" className={styles.groupHeader} onClick={() => setCollapsedGroups({ ...collapsedGroups, [group.key]: !collapsedGroups[group.key] })} aria-expanded={!collapsedGroups[group.key]}><span>{group.key}</span><span>{labels?.groupCountText(group.contacts.length) || `${group.contacts.length} contacts`}</span><svg viewBox="0 0 24 24"><path d="M7 10l5 5 5-5z" /></svg></button>}{!collapsedGroups[group.key] && <div className={`${styles.contactsGrid} ${styles.slideup}`}>{orderedContacts(group.contacts).map(renderContact)}</div>}</section>)}
      {/* {!filtered.length && <div className={styles.noResults}>{labels?.noResultsMessage || 'No contacts found'}</div>} */}
      {/* {!filtered.length && <div className={styles.noResults}>{labels?.noResultsMessage || ''}</div>} */}
    </div>
  </div></div>;
};

export default ContactPage;
