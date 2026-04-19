const Storage = {
    PREFIX: 'budget_',

    KEYS: {
        BUDGET_ARCHIVES: 'budget_archives',
        BUDGET_COMPILES: 'budget_compiles',
        BUDGET_ADJUSTMENTS: 'budget_adjustments',
        EXPENSES: 'expenses',
        CATEGORIES: 'categories',
        DEPARTMENTS: 'departments',
        SETTINGS: 'settings'
    },

    get(key) {
        const data = localStorage.getItem(this.PREFIX + key);
        return data ? JSON.parse(data) : this.getDefaultData(key);
    },

    set(key, data) {
        localStorage.setItem(this.PREFIX + key, JSON.stringify(data));
    },

    getDefaultData(key) {
        const defaults = {
            [this.KEYS.BUDGET_ARCHIVES]: [],
            [this.KEYS.BUDGET_COMPILES]: [],
            [this.KEYS.BUDGET_ADJUSTMENTS]: [],
            [this.KEYS.EXPENSES]: [],
            [this.KEYS.CATEGORIES]: [
                { id: 1, name: '差旅费', type: 'travel', description: '出差相关费用' },
                { id: 2, name: '招待费', type: 'entertainment', description: '业务招待费用' },
                { id: 3, name: '办公费', type: 'office', description: '办公用品及设备' },
                { id: 4, name: '通讯费', type: 'communication', description: '电话、网络等费用' },
                { id: 5, name: '交通费', type: 'transport', description: '市内交通费用' },
                { id: 6, name: '其他费用', type: 'other', description: '其他杂项费用' }
            ],
            [this.KEYS.DEPARTMENTS]: [
                { id: 1, name: '总经理办公室', code: 'CEO' },
                { id: 2, name: '财务部', code: 'FIN' },
                { id: 3, name: '人事部', code: 'HR' },
                { id: 4, name: '市场部', code: 'MKT' },
                { id: 5, name: '销售部', code: 'SAL' },
                { id: 6, name: '技术部', code: 'TECH' },
                { id: 7, name: '个人', code: 'PERSONAL' }
            ],
            [this.KEYS.SETTINGS]: {
                currency: 'CNY',
                dateFormat: 'YYYY-MM-DD',
                theme: 'light'
            }
        };
        return defaults[key] || [];
    },

    generateId() {
        return Date.now() + Math.random().toString(36).substr(2, 9);
    },

    saveWithId(key, item) {
        const data = this.get(key);
        item.id = this.generateId();
        item.createdAt = new Date().toISOString();
        item.updatedAt = new Date().toISOString();
        data.push(item);
        this.set(key, data);
        return item;
    },

    updateItem(key, id, updatedItem) {
        const data = this.get(key);
        const index = data.findIndex(item => item.id === id);
        if (index !== -1) {
            updatedItem.updatedAt = new Date().toISOString();
            data[index] = { ...data[index], ...updatedItem };
            this.set(key, data);
            return data[index];
        }
        return null;
    },

    deleteItem(key, id) {
        const data = this.get(key);
        const index = data.findIndex(item => item.id === id);
        if (index !== -1) {
            data.splice(index, 1);
            this.set(key, data);
            return true;
        }
        return false;
    },

    exportAll() {
        const exportData = {};
        Object.values(this.KEYS).forEach(key => {
            exportData[key] = this.get(key);
        });
        return exportData;
    },

    importAll(data) {
        Object.keys(data).forEach(key => {
            if (Object.values(this.KEYS).includes(key)) {
                this.set(key, data[key]);
            }
        });
    },

    clearAll() {
        Object.values(this.KEYS).forEach(key => {
            localStorage.removeItem(this.PREFIX + key);
        });
    },

    getBudgetArchiveByPeriod(year, month = null) {
        const archives = this.get(this.KEYS.BUDGET_ARCHIVES);
        return archives.find(archive => {
            if (month) {
                return archive.year === year && archive.month === month;
            }
            return archive.year === year && !archive.month;
        });
    },

    getBudgetByDepartmentAndCategory(departmentId, categoryType, year, month = null) {
        const archives = this.get(this.KEYS.BUDGET_ARCHIVES);
        let archive;
        
        if (month) {
            archive = archives.find(a => a.year === year && a.month === month);
        } else {
            archive = archives.find(a => a.year === year && !a.month);
        }

        if (!archive) return { budget: 0, used: 0, remaining: 0 };

        const item = archive.items?.find(i => 
            i.departmentId === departmentId && i.categoryType === categoryType
        );

        return item || { budget: 0, used: 0, remaining: 0 };
    },

    updateBudgetUsed(departmentId, categoryType, year, month, amount) {
        const archives = this.get(this.KEYS.BUDGET_ARCHIVES);
        let archive = archives.find(a => a.year === year && a.month === month);

        if (!archive) {
            archive = {
                id: this.generateId(),
                year,
                month,
                type: 'monthly',
                items: [],
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            archives.push(archive);
        }

        let item = archive.items?.find(i => 
            i.departmentId === departmentId && i.categoryType === categoryType
        );

        if (!item) {
            item = {
                departmentId,
                categoryType,
                budget: 0,
                used: 0,
                remaining: 0
            };
            if (!archive.items) archive.items = [];
            archive.items.push(item);
        }

        item.used = (item.used || 0) + amount;
        item.remaining = (item.budget || 0) - item.used;
        archive.updatedAt = new Date().toISOString();

        this.set(this.KEYS.BUDGET_ARCHIVES, archives);
    }
};
