import { WebPartContext } from "@microsoft/sp-webpart-base";

export interface IQuickAccessItem {
  Icon: string;   // Font Awesome class e.g. "fa-solid fa-graduation-cap"
  Title: string;
  Description: string;
  URL: {
    Url: string;
    Description?: string;
  };
  animationDelay?: number; // in seconds
  AttachmentFiles: {
    FileName: string;
    ServerRelativeUrl: string;
  }[];
  ID: number;
  IsActive: boolean;
  Order0?: number;
}
 
export interface IQuickAccessProps {
  title?: string;
  items?: IQuickAccessItem[];
}

export interface IHomePageQuickAccessProps {
  WebpartTitle: string;
  isDarkTheme: boolean;
  environmentMessage: string;
  hasTeamsContext: boolean;
  userDisplayName: string;
  items?: IQuickAccessItem[];
  HomePageQuickAccessList: string;
  context: WebPartContext;
}

