
import { WebPartContext } from "@microsoft/sp-webpart-base";

export interface IGalleryItem {
  src: string;
  alt: string;
  label: string;
  ImageTitle: string | null;
  URL: {
    Url: string;
    Description?: string;
  };
  FileRef: string;
  FileLeafRef: string;
  Order0?: number;
  IsActive: boolean;
}
export interface IHomePagePhotoGalleryProps {
  WebpartTitle: string;
  photoLibraryId?: string;
  photoLibraryTitle?: string;
  isDarkTheme: boolean;
  environmentMessage: string;
  hasTeamsContext: boolean;
  userDisplayName: string;
  items?: IGalleryItem[];
  HomePagePhotoGalleryLibrary: string;
  context: WebPartContext;
}

