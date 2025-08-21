import type { ApplicationRepository } from "../../domain/ports";
import type { JobApplication } from "../../domain/job";
import { nanoid } from "nanoid";

const KEY = "jobs-applications-v2";

const load = (): JobApplication[] => JSON.parse(localStorage.getItem(KEY) || "[]");
const save = (data: JobApplication[]) => localStorage.setItem(KEY, JSON.stringify(data));

export class LocalStorageApplicationRepository implements ApplicationRepository {
  async list() { return load(); }
  async get(id: string) { return load().find(a => a.id === id) ?? null; }
  async create(data: Omit<JobApplication,"id">) {
    const all = load(); const entity = { ...data, id: nanoid(8) };
    all.push(entity); save(all); return entity;
  }
  async update(data: JobApplication) {
    save(load().map(a => a.id === data.id ? data : a)); return data;
  }
  async remove(id: string) { save(load().filter(a => a.id !== id)); }
  async clear() { save([]); }
}
