const STORAGE_KEY = 'perseus_data';

class ApiClient {
  constructor() { this.data = this.loadData(); }

  loadData() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : this.getDefaultData();
    } catch { return this.getDefaultData(); }
  }

  getDefaultData() {
    return {
      ActivityLog: [], Checklist: [], Client: [], Contract: [], Document: [],
      Employee: [], FinanceEntry: [], Manual: [], MarketingCampaign: [],
      Order: [], Product: [], StockMovement: [],
      User: [{ id: 1, full_name: 'Administrador PERSEUS', email: 'admin@perseus.com', role: 'administrador', created_date: new Date().toISOString() }]
    };
  }

  saveData() { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data)); }

  async list(entity, sort, limit) {
    let items = [...(this.data[entity] || [])];
    if (sort === '-created_date') items.sort((a, b) => new Date(b.created_date || 0) - new Date(a.created_date || 0));
    if (limit) items = items.slice(0, limit);
    return items;
  }

  async get(entity, id) {
    const items = this.data[entity] || [];
    return items.find(i => i.id === id) || null;
  }

  async create(entity, data) {
    const items = this.data[entity] || [];
    const newItem = { ...data, id: Date.now(), created_date: new Date().toISOString(), updated_date: new Date().toISOString() };
    items.push(newItem);
    this.data[entity] = items;
    this.saveData();
    return newItem;
  }

  async update(entity, id, data) {
    const items = this.data[entity] || [];
    const index = items.findIndex(i => i.id === id);
    if (index === -1) return null;
    items[index] = { ...items[index], ...data, updated_date: new Date().toISOString() };
    this.saveData();
    return items[index];
  }

  async delete(entity, id) {
    const items = this.data[entity] || [];
    this.data[entity] = items.filter(i => i.id !== id);
    this.saveData();
    return true;
  }
}

export const api = new ApiClient();

export const base44 = {
  entities: new Proxy({}, {
    get: (_, entityName) => ({
      list: (sort, limit) => api.list(entityName, sort, limit),
      get: (id) => api.get(entityName, id),
      create: (data) => api.create(entityName, data),
      update: (id, data) => api.update(entityName, id, data),
      delete: (id) => api.delete(entityName, id),
    })
  }),
};