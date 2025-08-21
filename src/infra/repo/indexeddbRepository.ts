import Dexie, { Table } from "dexie";
import { nanoid } from "nanoid";
import type { ApplicationRepository } from "../../domain/ports";
import type { JobApplication } from "../../domain/job";

class JobsDB extends Dexie {
  applications!: Table<JobApplication, string>;
  constructor() {
    super("jobs-db");
    this.version(1).stores({
      applications: "id, empresa, fechaEnvio, estadoActual",
    });
  }
}
const db = new JobsDB();

export class IndexedDBApplicationRepository implements ApplicationRepository {
  async list() { return db.applications.orderBy("fechaEnvio").reverse().toArray(); }
  async get(id: string) { return (await db.applications.get(id)) ?? null; }
  async create(data: Omit<JobApplication,"id">) {
    const entity: JobApplication = { ...data, id: nanoid(8) };
    await db.applications.add(entity); return entity;
  }
  async update(data: JobApplication) { await db.applications.put(data); return data; }
  async remove(id: string) { await db.applications.delete(id); }
  async clear() { await db.applications.clear(); }
}
