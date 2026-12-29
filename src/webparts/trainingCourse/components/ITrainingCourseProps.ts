import { WebPartContext } from "@microsoft/sp-webpart-base";

export interface ITrainingCourseProps {
   trainingDetailsList: string;
   heroSectionDetailsList: string;
   context:WebPartContext;
   currentUserName: string;
   currentUserEmail: string;
   IsShowRegistrationButton: boolean;
   TrainingCourseRegistrationDetailsList: string;
   heroSectionWebpartName: string;
   isTrainingCourseWebpart: boolean; 
}

export interface ICourse {
  id: number;
  title: string;
  category: string;
  imageUrl: string;
}

export interface IRegistrationForm {
  employeeName: string;
  employeeEmail: string;
  courseName: string;
  company: string;
  department: string;
  role: string;
  directManager: string;
  phone: string;
  interestReason: string;
}