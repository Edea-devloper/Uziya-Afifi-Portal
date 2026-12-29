import * as React from 'react';
import * as ReactDom from 'react-dom';
import { Version } from '@microsoft/sp-core-library';
import {
  PropertyPaneTextField,
  type IPropertyPaneConfiguration,
} from '@microsoft/sp-property-pane';
import { BaseClientSideWebPart } from '@microsoft/sp-webpart-base';
import * as strings from 'HomePageFlashNewsWebPartStrings';
import HomePageFlashNews from './components/HomePageFlashNews';
import { IHomePageFlashNewsProps } from './components/IHomePageFlashNewsProps';
import { PropertyFieldListPicker, PropertyFieldListPickerOrderBy } from '@pnp/spfx-property-controls';

export default class HomePageFlashNewsWebPart extends BaseClientSideWebPart<IHomePageFlashNewsProps> {

  public render(): void {
    const element: React.ReactElement<IHomePageFlashNewsProps> = React.createElement(
      HomePageFlashNews,
      {
        HomePageFlashNewsList: this.properties.HomePageFlashNewsList,
        Context: this.context,
        WebpartTitle: this.properties.WebpartTitle,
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
                PropertyPaneTextField('WebpartTitle', {
                                  label: "Please Enter Webpart Title",
                                  value: this.properties.WebpartTitle
                  }),
                PropertyFieldListPicker("HomePageFlashNewsList", {
                  label: "Select Flash News List",
                  selectedList: this.properties.HomePageFlashNewsList,
                  includeHidden: false,
                  orderBy: PropertyFieldListPickerOrderBy.Title,
                  disabled: false,
                  onPropertyChange: this.onPropertyPaneFieldChanged.bind(this),
                  properties: this.properties,
                  context: this.context as any,
                  deferredValidationTime: 0,
                  key: "HomePageFlashNewsList",
                })
              ]
            }
          ]
        }
      ]
    };
  }
}
