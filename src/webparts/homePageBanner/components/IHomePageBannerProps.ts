import { WebPartContext } from "@microsoft/sp-webpart-base";

export interface ISlide {
  title: string;
  imageUrl: string;
  link?: string;
  description?: string;
}

export interface IHomePageBannerProps {
  description: string;
  isDarkTheme: boolean;
  environmentMessage: string;
  hasTeamsContext: boolean;
  userDisplayName: string;
  slides: ISlide[];
  autoPlayInterval: number;
  HomePageBannerList: string;
  context: WebPartContext;
}

interface IProps {
  context: any;
  ListId: string;
}
