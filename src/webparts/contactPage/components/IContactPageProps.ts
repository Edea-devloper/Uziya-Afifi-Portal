export interface IContactPageProps {
  description: string;
  listId: string;
  context: any;
  WebpartTitle: string;
  Order0?: number;
  IsActive: boolean;
  advancedSearchFields: string[];
  advancedSearchFieldConfigurations: Array<{
    field: string;
    displayName: string;
    order: number;
  }>;
  defaultGroupingField?: string;
  availableFields: Array<{ key: string | number; text: string }>;
  groupSortField?: string;
  groupSortDirection?: 'asc' | 'desc';
  groupSortingConfigurations?: Array<{
    field: string;
    direction: 'asc' | 'desc';
  }>;
  groupManualOrderConfigurations?: Array<{
    field: string;
    manualOrder: string;
  }>;
}
