import * as React from 'react';
import * as ReactDom from 'react-dom';
import { Version } from '@microsoft/sp-core-library';
import {
  type IPropertyPaneConfiguration,PropertyPaneTextField
} from '@microsoft/sp-property-pane';
import { BaseClientSideWebPart } from '@microsoft/sp-webpart-base';

import * as strings from 'HomePageCompanyProceduresWebPartStrings';
import HomePageCompanyProcedures from './components/HomePageCompanyProcedures';
import { IHomePageCompanyProceduresProps } from './components/IHomePageCompanyProceduresProps';
import { PropertyFieldListPicker, PropertyFieldListPickerOrderBy } from "@pnp/spfx-property-controls";

export default class HomePageCompanyProceduresWebPart extends BaseClientSideWebPart<IHomePageCompanyProceduresProps> {

  public render(): void {
    const element: React.ReactElement<IHomePageCompanyProceduresProps> = React.createElement(
      HomePageCompanyProcedures,
      {
        HomePageCompanyProceduresList: this.properties.HomePageCompanyProceduresList,
        WepartTitle:this.properties.WepartTitle,
        context: this.context
      }
    );

    ReactDom.render(element, this.domElement);
  }

  protected onInit(): Promise<void> {
    return Promise.resolve();
  }

  protected onDispose(): void {
    ReactDom.unmountComponentAtNode(this.domElement);
  }

  protected get dataVersion(): Version {
    return Version.parse('1.0');
  }

  protected getPropertyPaneConfiguration(): IPropertyPaneConfiguration {
    return {
      pages: [
        {
          header: {
            description: strings.PropertyPaneDescription
          },
          groups: [
            {
              groupName: strings.BasicGroupName,
              groupFields: [
                PropertyFieldListPicker("HomePageCompanyProceduresList", {
                  label: "Select Company Procedures List",
                  selectedList: this.properties.HomePageCompanyProceduresList,
                  includeHidden: false,
                  orderBy: PropertyFieldListPickerOrderBy.Title,
                  disabled: false,
                  onPropertyChange: this.onPropertyPaneFieldChanged.bind(this),
                  properties: this.properties,
                  context: this.context as any,
                  deferredValidationTime: 0,
                  key: "HomePageCompanyProceduresList",
                })
              ]
            },
            {
              groupName: "Webpart Configuration",
              groupFields: [
                PropertyPaneTextField('WepartTitle', {
                  label: "Please Enter Webpart Title",
                }),
              ]
            }
          ]
        }
      ]
    };
  }
}
