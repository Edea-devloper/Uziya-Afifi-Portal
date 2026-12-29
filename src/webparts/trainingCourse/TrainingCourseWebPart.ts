import * as React from "react";
import * as ReactDom from "react-dom";
import { Version } from "@microsoft/sp-core-library";
import { BaseClientSideWebPart } from "@microsoft/sp-webpart-base";
import { IReadonlyTheme } from "@microsoft/sp-component-base";
import {
  PropertyFieldListPicker,
  PropertyFieldListPickerOrderBy,
} from "@pnp/spfx-property-controls/lib/PropertyFieldListPicker";
import {
  type IPropertyPaneConfiguration,
  PropertyPaneDropdown,
  IPropertyPaneDropdownOption,
  PropertyPaneToggle
} from "@microsoft/sp-property-pane";

import * as strings from "TrainingCourseWebPartStrings";
import TrainingCourse from "./components/TrainingCourse";
import { ITrainingCourseProps } from "./components/ITrainingCourseProps";
import { fetchWebpartNameChoices } from "./Utility/utils"; // adjust path if needed

export interface ITrainingCourseWebPartProps {
  trainingDetailsList: string;
  heroSectionDetailsList: string;
  context: any;
  currentUserName: string;
  currentUserEmail: string;
  TrainingCourseRegistrationDetailsList: string;
  heroSectionWebpartName: string;
  isTrainingCourseWebpart: boolean;
  IsShowRegistrationButton: boolean;
}

export default class TrainingCourseWebPart extends BaseClientSideWebPart<ITrainingCourseWebPartProps> {
  public render(): void {
    const element: React.ReactElement<ITrainingCourseProps> =
      React.createElement(TrainingCourse, {
        trainingDetailsList: this.properties.trainingDetailsList,
        heroSectionDetailsList: this.properties.heroSectionDetailsList,
        context: this.context,
        currentUserName: this.context.pageContext.user.displayName,
        currentUserEmail: this.context.pageContext.user.email,
        TrainingCourseRegistrationDetailsList: this.properties.TrainingCourseRegistrationDetailsList,
        heroSectionWebpartName: this.properties.heroSectionWebpartName,
        isTrainingCourseWebpart: this.properties.isTrainingCourseWebpart,
        IsShowRegistrationButton: this.properties.IsShowRegistrationButton
      });

    ReactDom.render(element, this.domElement);
  }

  protected onInit(): Promise<void> {
    if (this.properties.isTrainingCourseWebpart === undefined) {
      this.properties.isTrainingCourseWebpart = true;
    }
     if (this.properties.IsShowRegistrationButton === undefined) {
      this.properties.IsShowRegistrationButton = true;
    }
    return this._getEnvironmentMessage().then((message) => { });
  }

  protected async onPropertyPaneConfigurationStart(): Promise<void> {
    await this._loadWebpartNameChoices();
    this.context.propertyPane.refresh();
  }

  protected async onPropertyPaneFieldChanged(
    propertyPath: string,
    oldValue: any,
    newValue: any,
  ): Promise<void> {
    super.onPropertyPaneFieldChanged(propertyPath, oldValue, newValue);

    if (propertyPath === "heroSectionDetailsList" && oldValue !== newValue) {
      this.properties.heroSectionWebpartName = "";
      this._webpartNameOptions = [];

      await this._loadWebpartNameChoices();

      this.context.propertyPane.refresh();
      this.render();
    }

    if (propertyPath === "heroSectionWebpartName" && oldValue !== newValue) {
      this.render();
    }

    if (propertyPath === "isTrainingCourseWebpart" && oldValue !== newValue) {
      this.context.propertyPane.refresh();
      this.render();
    }
  }

  private _webpartNameOptions: IPropertyPaneDropdownOption[] = [];
  private async _loadWebpartNameChoices(): Promise<void> {
    if (!this.properties.heroSectionDetailsList) {
      this._webpartNameOptions = [];
      return;
    }

    const options = await fetchWebpartNameChoices(
      this.context,
      this.properties.heroSectionDetailsList,
    );

    this._webpartNameOptions = options;
  }

  private _getEnvironmentMessage(): Promise<string> {
    if (!!this.context.sdks.microsoftTeams) {
      // running in Teams, office.com or Outlook
      return this.context.sdks.microsoftTeams.teamsJs.app
        .getContext()
        .then((context) => {
          let environmentMessage: string = "";
          switch (context.app.host.name) {
            case "Office": // running in Office
              environmentMessage = this.context.isServedFromLocalhost
                ? strings.AppLocalEnvironmentOffice
                : strings.AppOfficeEnvironment;
              break;
            case "Outlook": // running in Outlook
              environmentMessage = this.context.isServedFromLocalhost
                ? strings.AppLocalEnvironmentOutlook
                : strings.AppOutlookEnvironment;
              break;
            case "Teams": // running in Teams
            case "TeamsModern":
              environmentMessage = this.context.isServedFromLocalhost
                ? strings.AppLocalEnvironmentTeams
                : strings.AppTeamsTabEnvironment;
              break;
            default:
              environmentMessage = strings.UnknownEnvironment;
          }

          return environmentMessage;
        });
    }

    return Promise.resolve(
      this.context.isServedFromLocalhost
        ? strings.AppLocalEnvironmentSharePoint
        : strings.AppSharePointEnvironment,
    );
  }

  protected onThemeChanged(currentTheme: IReadonlyTheme | undefined): void {
    if (!currentTheme) {
      return;
    }

    const { semanticColors } = currentTheme;

    if (semanticColors) {
      this.domElement.style.setProperty(
        "--bodyText",
        semanticColors.bodyText || null,
      );
      this.domElement.style.setProperty("--link", semanticColors.link || null);
      this.domElement.style.setProperty(
        "--linkHovered",
        semanticColors.linkHovered || null,
      );
    }
  }

  protected onDispose(): void {
    ReactDom.unmountComponentAtNode(this.domElement);
  }

  protected get dataVersion(): Version {
    return Version.parse("1.0");
  }

  protected getPropertyPaneConfiguration(): IPropertyPaneConfiguration {
    return {
      pages: [
        {
          header: {
            description: strings.PropertyPaneDescription,
          },
          groups: [
            {
              groupName: strings.BasicGroupName,
              groupFields: [
                PropertyFieldListPicker("trainingDetailsList", {
                  label: "Select Training Details List",
                  selectedList: this.properties.trainingDetailsList,
                  includeHidden: false,
                  orderBy: PropertyFieldListPickerOrderBy.Title,
                  disabled: false,
                  onPropertyChange: this.onPropertyPaneFieldChanged.bind(this),
                  properties: this.properties,
                  context: this.context as any,
                  key: "trainingDetailsListPicker",
                }),
                PropertyFieldListPicker("heroSectionDetailsList", {
                  label: "Select Hero section Details List",
                  selectedList: this.properties.heroSectionDetailsList,
                  includeHidden: false,
                  orderBy: PropertyFieldListPickerOrderBy.Title,
                  disabled: false,
                  onPropertyChange: this.onPropertyPaneFieldChanged.bind(this),
                  properties: this.properties,
                  context: this.context as any,
                  key: "heroSectionDetailsListPicker",
                }),
                PropertyPaneDropdown("heroSectionWebpartName", {
                  label: "Select WebpartName",
                  options: this._webpartNameOptions,
                  selectedKey: this.properties.heroSectionWebpartName,
                  disabled: !this.properties.heroSectionDetailsList,
                }),
                PropertyPaneToggle("IsShowRegistrationButton", {
                  label: "Show registration button on course card",
                  onText: "Yes",
                  offText: "No",
                  checked: this.properties.IsShowRegistrationButton !== false
                }),
                PropertyPaneToggle("isTrainingCourseWebpart", {
                  label: "Enable course registration for training courses",
                  onText: "Yes",
                  offText: "No",
                  checked: this.properties.isTrainingCourseWebpart !== false
                }),
                 PropertyFieldListPicker(
                  "TrainingCourseRegistrationDetailsList",
                  {
                    label: "Select List for save registration details",
                    selectedList:
                      this.properties.TrainingCourseRegistrationDetailsList,
                    includeHidden: false,
                    orderBy: PropertyFieldListPickerOrderBy.Title,
                    disabled: this.properties.isTrainingCourseWebpart === false,
                    onPropertyChange:
                      this.onPropertyPaneFieldChanged.bind(this),
                    properties: this.properties,
                    context: this.context as any,
                    key: "TrainingCourseRegistrationDetailsListPicker",
                  },
                ),
              ],
            },
          ],
        },
      ],
    };
  }
}
