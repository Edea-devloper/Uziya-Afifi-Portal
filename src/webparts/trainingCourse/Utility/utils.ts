import { WebPartContext } from "@microsoft/sp-webpart-base";
import { spfi, SPFx } from '@pnp/sp';
import '@pnp/sp/webs';
import '@pnp/sp/lists';
import '@pnp/sp/fields';
import '@pnp/sp/items';
import "@pnp/sp/site-users/web";
import { IRegistrationForm } from '../components/ITrainingCourseProps';
import {
  readSPListCacheThenRefresh,
} from "../../../utilities/cache/cache-sharepoint";
// import { readAADUsersCacheThenRefresh, IAADUser } from "./cache-graph";
import { CacheEnv, CacheDelta, CacheOptions } from "../../../utilities/cache/cache-core";
export interface ISiteNavigationNode {
  id: number;
  title: string;
  url: string;
  children?: ISiteNavigationNode[];
}

export interface IAADUser {
  manager: any;
  MailNickname: string;
  id: string;
  displayName: string;
  mail: string;
  userPrincipalName: string;
  jobTitle?: string | null;
  department?: string | null;
  officeLocation?: string | null;
  mobilePhone?: string | null;
  companyName?: string | null;
  createdDateTime?: string | null;
  employeeHireDate?: string | null;
}
export interface ICourse {
  id: number;
  title: string;
  category: string;
  imageUrl: string;
}

export async function readTrainingCoursesCacheThenRefresh(
  context: WebPartContext,
  listId: string,
  onDelta?: (delta: CacheDelta<any[]>) => void,
  cacheOptions?: CacheOptions
): Promise<{ env: CacheEnv<any[]> | null; cacheKey: string }> {
  return readSPListCacheThenRefresh<any>(
    context,
    listId,
    onDelta,
    {
      select: [
        "*",
        "Category/Id",
        "Category/Title",
        "Attachments",
        "AttachmentFiles"
      ],
      expand: ["AttachmentFiles", "Category"],
      filter: "IsActive eq 1", // Add filter if needed
      orderBy: "Order0,ID",
      ascending: true,
      top: 5000,
      fetchAll: true
    },
    cacheOptions
  );
}

export async function readCacheheroSectionDetailsThenRefresh(
  context: WebPartContext,
  listId: string,
  webpartName: string,
  onDelta?: (delta: any) => void
): Promise<{ env: any; cacheKey: string }> {

  const sp = spfi().using(SPFx(context));

  const safeWebpartName = (webpartName).replace(/'/g, "''");

  const items = await sp.web.lists
    .getById(listId)
    .items
    .select("*", "AttachmentFiles")
    .expand("AttachmentFiles")
    .filter(`WebpartName eq '${safeWebpartName}'`)
    .top(5000)();

  onDelta?.({
    nextEnv: { value: items }
  });

  return {
    env: { value: items },
    cacheKey: ""
  };
}

export const fetchInterestReasonChoices = async (
  context: WebPartContext,
  listId: string
): Promise<{ value: string; label: string }[]> => {
  try {
    const sp = spfi().using(SPFx(context));
 
    const fields = await sp.web.lists
      .getById(listId)
      .fields
      .filter("InternalName eq 'Reasonforinterest'")
      .select('Choices')();
 
    const choices: string[] = fields?.[0]?.Choices ?? [];
    return choices.map((c: string) => ({ value: c, label: c }));
 
  } catch (error) {
    console.error('fetchInterestReasonChoices error:', error);
    return [];
  }
};
 
// ── Save registration form to SP list ─────────────────────────────────────
export const fetchWebpartNameChoices = async (
  context: WebPartContext,
  listId: string
): Promise<{ key: string; text: string }[]> => {
  try {
    if (!listId) return [];

    const sp = spfi().using(SPFx(context));

    const fields = await sp.web.lists
      .getById(listId)
      .fields
      .filter("InternalName eq 'WebpartName'")
      .select("Choices")();

    const choices: string[] = fields?.[0]?.Choices ?? [];

    return choices.map((choice: string) => ({
      key: choice,
      text: choice
    }));
  } catch (error) {
    console.error("fetchWebpartNameChoices error:", error);
    return [];
  }
};


export const saveRegistrationToList = async (
  context: WebPartContext,
  listId: string,
  form: IRegistrationForm
): Promise<boolean> => {
  try {
    const sp = spfi().using(SPFx(context));

    // 🔹 Resolve Employee (email → SharePoint user ID)
    let employeeId: number | null = null;

    if (form.employeeEmail) {
      const employee = await sp.web.ensureUser(form.employeeEmail);
      employeeId = employee?.Id;
    }

    // 🔹 Resolve Direct Manager (email → SharePoint user ID)
    let managerId: number | null = null;

    if (form.directManager) {
      const manager = await sp.web.ensureUser(form.directManager);
      managerId = manager?.Id;
    }

    // 🔹 Add item to SharePoint list
    await sp.web.lists.getById(listId).items.add({
      Email: form.employeeEmail,
      Contentoftherequest: form.courseName,
      Role: form.role,
      Department: form.department,
      Company: form.company,
      Telephone: form.phone,
      Reasonforinterest: form.interestReason,


      ...(employeeId ? { EmployeenameId: employeeId } : {}),
      ...(managerId ? { DirectmanagerId: managerId } : {})
    });

    return true;
  } catch (error) {
    console.error("Error saving item:", error);
    return false;
  }
};