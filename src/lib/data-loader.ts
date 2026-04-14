import path from 'path';
import { parseCSV, parseArrayField, parseNumberField, transformCsvRow, kebabToCamelCase } from './csv-parser';
import { PersonalDetails } from '@/types/personal';
import { Project, ProjectImageDeviceType } from '@/types/project';

const DATA_DIR = path.join(process.cwd(), 'src', 'data');

/**
 * Load and parse personal details from CSV
 */
export async function getPersonalDetails(): Promise<PersonalDetails> {
  const filePath = path.join(DATA_DIR, 'personal-details.csv');

  const results = await parseCSV<any>(filePath, (row) => {
    const transformed = transformCsvRow(row);
    return {
      name: transformed.name || '',
      email: transformed.email || '',
      linkedin: transformed.linkedin || '',
      xHandle: transformed.xHandle || '',
      resumeLink: transformed.resumeLink || '',
      role: transformed.role || '',
      headline: transformed.headline || '',
      bio: transformed.bio || '',
    };
  });

  if (results.length === 0) {
    throw new Error('No personal details found in CSV');
  }

  return results[0];
}

/**
 * Load and parse all projects from CSV
 */
export async function getAllProjects(): Promise<Project[]> {
  const filePath = path.join(DATA_DIR, 'projects.csv');

  const results = await parseCSV<Project>(filePath, (row) => {
    const transformed = transformCsvRow(row);

    return {
      projectId: transformed.projectId || '',
      projectName: transformed.projectName || '',
      projectYear: transformed.projectYear || '',
      projectRole: transformed.projectRole || '',
      projectType: transformed.projectType || '',
      projectCompany: transformed.projectCompany || '',
      projectSkills: parseArrayField(transformed.projectSkills || ''),
      projectOverview: transformed.projectOverview || '',
      projectOutcomes: transformed.projectOutcomes || '',
      projectVideo: transformed.projectVideo || '',
      projectImages: parseArrayField(transformed.projectImages || ''),
      projectLinks: parseArrayField(transformed.projectLinks || ''),
      projectThumbnail: transformed.projectThumbnail || '',
      projectImageAlt: transformed.projectImageAlt || '',
      projectImageType: (transformed.projectImageType || 'mobile') as any,
      projectImageDeviceType: transformed.projectImageDeviceType
        ? (transformed.projectImageDeviceType as ProjectImageDeviceType)
        : undefined,
      projectOrder: parseNumberField(transformed.projectOrder || 0),
    };
  });

  return results;
}

/**
 * Get a single project by ID
 */
export async function getProjectById(id: string): Promise<Project | null> {
  const projects = await getAllProjects();
  return projects.find((p) => p.projectId === id) || null;
}

/**
 * Get all projects sorted by display order
 */
export async function getProjectsByOrder(): Promise<Project[]> {
  const projects = await getAllProjects();
  return projects.sort((a, b) => a.projectOrder - b.projectOrder);
}
