import { WebPartContext } from "@microsoft/sp-webpart-base";

export interface IHomePageFlashNewsProps {
  HomePageFlashNewsList: string;
  Context: WebPartContext;
  WebpartTitle: string;
}

export interface ICompanyFlashNews {
  ImageUrl: any;
  Title: string;
  Description: string;
  URL: string;
  Image: string;
  AttachmentFiles: {
    FileName: string;
    ServerRelativeUrl: string;
  }[];
  IsActive: boolean;
  Order0?: number;
}