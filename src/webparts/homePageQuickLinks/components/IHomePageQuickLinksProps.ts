import { WebPartContext } from "@microsoft/sp-webpart-base";

export interface IQuickLink {
  Title: string;
  href: string;
  Icon: string;
  URL: {
    Url: string;
    Description?: string;
  };
  AttachmentFiles: {
    FileName: string;
    ServerRelativeUrl: string;
  }[];
  ID: number;
  IsActive: boolean;
  Order0?: number;
}
 
export interface IQuickLinksProps {
  title?: string;
  links?: IQuickLink[];
}

export interface IHomePageQuickLinksProps {
  WebpartTitle: string;
  isDarkTheme: boolean;
  environmentMessage: string;
  hasTeamsContext: boolean;
  userDisplayName: string;
  links?: IQuickLink[];
  HomePageQuickLinksList: string,
  context: WebPartContext;
}
