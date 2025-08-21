import type { JobApplication } from "./job";

export interface ApplicationRepository {
  list(): Promise<JobApplication[]>;
  get(id: string): Promise<JobApplication | null>;
  create(data: Omit<JobApplication, "id">): Promise<JobApplication>;
  update(data: JobApplication): Promise<JobApplication>;
  remove(id: string): Promise<void>;
  clear(): Promise<void>;
}
