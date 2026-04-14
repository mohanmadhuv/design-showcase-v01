export type ProjectImageType = 'mobile' | 'tablet' | 'desktop';

export type ProjectImageDeviceType =
  | 'iphone-16-pro-max'
  | 'iphone-16-pro'
  | 'iphone-16-plus'
  | 'iphone-16'
  | 'iphone-15-pro-max'
  | 'iphone-15-pro'
  | 'iphone-15-plus'
  | 'iphone-15'
  | 'iphone-14-pro-max'
  | 'iphone-14-pro'
  | 'iphone-14-plus'
  | 'iphone-14'
  | 'iphone-13-pro-max'
  | 'iphone-13-pro'
  | 'iphone-13-mini'
  | 'iphone-13'
  | 'iphone-12-pro-max'
  | 'iphone-12-pro'
  | 'iphone-12-mini'
  | 'iphone-12'
  | 'iphone-11-pro-max'
  | 'iphone-11-pro'
  | 'iphone-11'
  | 'iphone-8-plus'
  | 'iphone-8'
  | 'iphone-7-plus'
  | 'iphone-7'
  | 'iphone-6s'
  | 'iphone-5c'
  | 'iphone-se-3'
  | 'iphone-se-2'
  | 'ipad'
  | 'ipad-pro-13'
  | 'ipad-pro-11'
  | 'ipad-air-13'
  | 'ipad-air-11'
  | 'macbook-pro-16'
  | 'macbook-pro-14'
  | 'macbook-pro-13'
  | 'macbook-air-15'
  | 'macbook-air-14'
  | 'macbook-air-13';

export interface Project {
  projectId: string;
  projectName: string;
  projectYear: string;
  projectRole: string;
  projectType: string;
  projectCompany: string;
  projectSkills: string[];
  projectOverview: string;
  projectOutcomes: string;
  projectVideo: string;
  projectImages: string[];
  projectLinks: string[];
  projectThumbnail: string;
  projectImageAlt: string;
  projectImageType: ProjectImageType;
  projectImageDeviceType?: ProjectImageDeviceType;
  projectOrder: number;
}
