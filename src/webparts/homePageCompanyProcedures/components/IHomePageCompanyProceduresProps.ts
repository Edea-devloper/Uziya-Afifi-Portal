
import { WebPartContext } from "@microsoft/sp-webpart-base";

export interface IHomePageCompanyProceduresProps {
  HomePageCompanyProceduresList: string;
  WepartTitle: string;
  context: WebPartContext;
}
export interface ICompanyProceduresItem {
  Icon: string;   // Font Awesome class e.g. "fa-solid fa-graduation-cap"
  Title: string;
  Id: number;
  AttachmentFiles: {
    FileName: string;
    ServerRelativeUrl: string;
  }[];
  DocumentTitle: string;
  Order0?: number;
  IsActive: boolean;
  Link: string | { Url: string; Description?: string };
}