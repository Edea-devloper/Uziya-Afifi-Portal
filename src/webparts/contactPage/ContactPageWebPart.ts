import * as React from 'react';
import * as ReactDom from 'react-dom';
import { Version } from '@microsoft/sp-core-library';
import {
  type IPropertyPaneConfiguration,
  PropertyPaneTextField,
  PropertyPaneDropdown,
  IPropertyPaneDropdownOption
} from '@microsoft/sp-property-pane';
import { BaseClientSideWebPart } from '@microsoft/sp-webpart-base';
import { spfi, SPFx } from '@pnp/sp';
import '@pnp/sp/fields';

import * as strings from 'ContactPageWebPartStrings';
import ContactPage from './components/ContactPage';
import { IContactPageProps } from './components/IContactPageProps';
import { PropertyFieldListPicker, PropertyFieldListPickerOrderBy } from '@pnp/spfx-property-controls/lib/PropertyFieldListPicker';
import { PropertyFieldCollectionData, CustomCollectionFieldType } from '@pnp/spfx-property-controls/lib/PropertyFieldCollectionData';

export interface IAdvancedSearchField {
  field: string;
  displayName: string;
  order: number;
}

export interface IGroupManualOrderConfiguration {
  field: string;
  manualOrder: string;
}

export interface IGroupSortingConfiguration {
  field: string;
  direction: 'asc' | 'desc';
}

export interface IContactPageWebPartProps {
  description: string;
  listId: string;
  context: any;
  WebpartTitle: string;
  Order0?: number;
  IsActive: boolean;
  advancedSearchFields?: string[];
  advancedSearchFieldConfigurations?: IAdvancedSearchField[];
  defaultGroupingField?: string;
  groupOrderField?: string;
  groupManualOrder?: string;
  groupManualOrderConfigurations?: IGroupManualOrderConfiguration[];
  groupSortField?: string;
  groupSortDirection?: 'asc' | 'desc';
  groupSortingConfigurations?: IGroupSortingConfiguration[];
}

export default class ContactPageWebPart extends BaseClientSideWebPart<IContactPageWebPartProps> {
  private _listFieldOptions: IPropertyPaneDropdownOption[] = [];

  public render(): void {
    const element: React.ReactElement<IContactPageProps> = React.createElement(ContactPage, {
      description: this.properties.description,
      listId: this.properties.listId,
      context: this.context,
      WebpartTitle: this.properties.WebpartTitle,
      Order0: this.properties.Order0,
      IsActive: this.properties.IsActive,
      advancedSearchFields: this._advancedSearchFields.map(config => config.field).sort((a, b) => {
        const aOrder = this._advancedSearchFields.filter(config => config.field === a)[0].order;
        const bOrder = this._advancedSearchFields.filter(config => config.field === b)[0].order;
        return Number(aOrder) - Number(bOrder);
      }),
      advancedSearchFieldConfigurations: this._advancedSearchFields,
      defaultGroupingField: this.properties.defaultGroupingField || '',
      groupSortField: this.properties.groupSortField || '',
      groupSortDirection: this.properties.groupSortDirection || 'asc',
      groupManualOrderConfigurations: this._groupManualOrderConfigurations,
      groupSortingConfigurations: this._groupSortingConfigurations,
      availableFields: this._listFieldOptions.map(option => ({ key: option.key, text: option.text }))
    });

    ReactDom.render(element, this.domElement);
  }

  protected async onInit(): Promise<void> {
    await super.onInit();
    await this._loadListFields();
  }

  protected onDispose(): void {
    ReactDom.unmountComponentAtNode(this.domElement);
  }

  protected get dataVersion(): Version {
    return Version.parse('1.0');
  }

  protected async onPropertyPaneConfigurationStart(): Promise<void> {
    await this._loadListFields();
    this.context.propertyPane.refresh();
  }

  protected async onPropertyPaneFieldChanged(propertyPath: string, oldValue: any, newValue: any): Promise<void> {
    super.onPropertyPaneFieldChanged(propertyPath, oldValue, newValue);

    (this.properties as any)[propertyPath] = newValue;

    if (propertyPath === 'listId' && oldValue !== newValue) {
      this._listFieldOptions = [];
      this.properties.advancedSearchFields = [];
      this.properties.advancedSearchFieldConfigurations = [];
      this.properties.defaultGroupingField = '';
      this.properties.groupOrderField = '';
      this.properties.groupManualOrder = '';
      this.properties.groupManualOrderConfigurations = [];
      this.properties.groupSortField = '';
      this.properties.groupSortDirection = 'asc';
      this.properties.groupSortingConfigurations = [];
      await this._loadListFields();
      this.context.propertyPane.refresh();
      this.render();
      return;
    }

    if (
      propertyPath === 'groupSortField' ||
      propertyPath === 'groupSortDirection' ||
      propertyPath === 'defaultGroupingField' ||
      propertyPath === 'groupManualOrderConfigurations' ||
      propertyPath === 'groupSortingConfigurations'
    ) {
      this.context.propertyPane.refresh();
      this.render();
    }
  }

  /** Supports existing configurations created before labels and ordering were available. */
  private get _advancedSearchFields(): IAdvancedSearchField[] {
    const configuredFields = this.properties.advancedSearchFieldConfigurations || [];
    if (configuredFields.length) return configuredFields;

    return (this.properties.advancedSearchFields || []).map((field, index) => ({
      field,
      displayName: this._listFieldOptions.filter(option => String(option.key) === field)[0]?.text || field,
      order: index + 1
    }));
  }

  /** Keeps configurations created with the original single-column fields working. */
  private get _groupManualOrderConfigurations(): IGroupManualOrderConfiguration[] {
    const configurations = this.properties.groupManualOrderConfigurations || [];
    if (configurations.length) return configurations;
    if (!this.properties.groupOrderField) return [];
    return [{ field: this.properties.groupOrderField, manualOrder: this.properties.groupManualOrder || '' }];
  }

  /** Keeps the original single-column sorting settings working. */
  private get _groupSortingConfigurations(): IGroupSortingConfiguration[] {
    if (this.properties.groupSortField) {
      return [{ field: this.properties.groupSortField, direction: this.properties.groupSortDirection || 'asc' }];
    }
    const configurations = this.properties.groupSortingConfigurations || [];
    if (configurations.length) return configurations;
    return [];
  }

  private async _loadListFields(): Promise<void> {
    if (!this.properties.listId) {
      this._listFieldOptions = [];
      return;
    }

    try {
      const sp = spfi().using(SPFx(this.context));
      const fields = await sp.web.lists.getById(this.properties.listId).fields
        .select('InternalName', 'Title', 'Hidden', 'ReadOnlyField')();

      this._listFieldOptions = fields
        .filter((field: any) => !field.Hidden && !field.ReadOnlyField && field.InternalName !== 'ContentType')
        .map((field: any) => ({ key: field.InternalName, text: field.Title }))
        .sort((a, b) => a.text.localeCompare(b.text));
    } catch (error) {
      console.error('Unable to load contact list fields.', error);
      this._listFieldOptions = [];
    }
  }

  protected getPropertyPaneConfiguration(): IPropertyPaneConfiguration {
    return {
      pages: [{
        header: { description: strings.PropertyPaneDescription },
        groups: [{
          groupName: strings.BasicGroupName,
          groupFields: [
            PropertyPaneTextField('WebpartTitle', {
              label: 'Please Enter Webpart Title',
              value: this.properties.WebpartTitle
            }),
            PropertyFieldListPicker('listId', {
              label: 'Select SharePoint List',
              selectedList: this.properties.listId,
              includeHidden: false,
              orderBy: PropertyFieldListPickerOrderBy.Title,
              disabled: false,
              onPropertyChange: this.onPropertyPaneFieldChanged.bind(this),
              properties: this.properties,
              context: this.context as any,
              key: 'listPickerFieldId'
            }),
            PropertyFieldCollectionData('advancedSearchFieldConfigurations', {
              key: 'advancedSearchFieldsPicker',
              label: 'Manage advanced-search fields',
              panelHeader: 'Advanced-search fields',
              panelDescription: 'Select a list column, label, and display order.',
              manageBtnLabel: 'Manage fields',
              value: this._advancedSearchFields,
              enableSorting: true,
              disabled: !this.properties.listId || !this._listFieldOptions.length,
              fields: [
                { id: 'field', title: 'List column', type: CustomCollectionFieldType.dropdown, required: true, options: this._listFieldOptions.map(option => ({ key: option.key, text: option.text })) },
                { id: 'displayName', title: 'Display name', type: CustomCollectionFieldType.string, required: true },
                { id: 'order', title: 'Display order', type: CustomCollectionFieldType.number, required: true, defaultValue: 1 }
              ]
            }),
            PropertyPaneDropdown('defaultGroupingField', {
              label: 'Default grouping column',
              options: [{ key: '', text: 'No grouping' }, ...this._listFieldOptions],
              selectedKey: this.properties.defaultGroupingField || '',
              disabled: !this.properties.listId || !this._listFieldOptions.length
            })
          ]
        }, {
          groupName: 'Group Value Display Order',
          groupFields: [
            PropertyFieldCollectionData('groupManualOrderConfigurations', {
              key: 'groupManualOrderConfigurations',
              label: 'Manage group sequences',
              panelHeader: 'Manage group sequences',
              panelDescription: 'Configure the display sequence for one or more Group By columns.',
              manageBtnLabel: 'Manage fields',
              value: this._groupManualOrderConfigurations,
              disabled: !this.properties.listId || !this._listFieldOptions.length,
              fields: [
                { id: 'field', title: 'Column', type: CustomCollectionFieldType.dropdown, required: true, options: this._listFieldOptions.map(option => ({ key: option.key, text: option.text })) },
                { id: 'manualOrder', title: 'Manual Order', type: CustomCollectionFieldType.string, required: false }
              ]
            })
          ]
        }, {
          groupName: 'Group Sorting',
          groupFields: [
            PropertyPaneDropdown('groupSortField', {
              label: 'Column',
              options: [{ key: '', text: 'Select a column' }, ...this._listFieldOptions],
              selectedKey: this.properties.groupSortField || '',
              disabled: !this.properties.listId || !this._listFieldOptions.length
            }),
            PropertyPaneDropdown('groupSortDirection', {
              label: 'Sorting type',
              options: [
                { key: 'asc', text: 'Ascending (A–Z)' },
                { key: 'desc', text: 'Descending (Z–A)' }
              ],
              selectedKey: this.properties.groupSortDirection || 'asc',
              disabled: !this.properties.listId || !this._listFieldOptions.length
            })
          ]
        }]
      }]
    };
  }
}
