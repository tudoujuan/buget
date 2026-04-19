const Utils = {
    formatMoney(amount, currency = '¥') {
        if (amount === null || amount === undefined) return currency + '0.00';
        return currency + Number(amount).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    },

    formatDate(dateStr) {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    },

    formatDateTime(dateStr) {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');
        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    },

    getCurrentYear() {
        return new Date().getFullYear();
    },

    getCurrentMonth() {
        return new Date().getMonth() + 1;
    },

    getMonthDays(year, month) {
        return new Date(year, month, 0).getDate();
    },

    getStatusBadge(status) {
        const statusMap = {
            'draft': { type: 'info', text: '草稿' },
            'pending': { type: 'warning', text: '待审批' },
            'approved': { type: 'success', text: '已通过' },
            'rejected': { type: 'danger', text: '已驳回' },
            'completed': { type: 'success', text: '已完成' },
            'cancelled': { type: 'info', text: '已取消' }
        };
        return statusMap[status] || { type: 'info', text: status };
    },

    getAdjustmentTypeBadge(type) {
        const typeMap = {
            'increase': { type: 'success', text: '追加预算' },
            'decrease': { type: 'danger', text: '追减预算' },
            'transfer': { type: 'warning', text: '预算调拨' }
        };
        return typeMap[type] || { type: 'info', text: type };
    },

    getCategoryNameByType(type) {
        const categories = Storage.get(Storage.KEYS.CATEGORIES);
        const category = categories.find(c => c.type === type);
        return category ? category.name : type;
    },

    getDepartmentName(id) {
        const departments = Storage.get(Storage.KEYS.DEPARTMENTS);
        const dept = departments.find(d => d.id === id);
        return dept ? dept.name : '未知部门';
    },

    getDepartmentIdByName(name) {
        const departments = Storage.get(Storage.KEYS.DEPARTMENTS);
        const dept = departments.find(d => d.name === name);
        return dept ? dept.id : null;
    },

    getCategoryTypeByName(name) {
        const categories = Storage.get(Storage.KEYS.CATEGORIES);
        const category = categories.find(c => c.name === name);
        return category ? category.type : null;
    },

    getDepartmentNames() {
        const departments = Storage.get(Storage.KEYS.DEPARTMENTS);
        return departments.map(d => d.name);
    },

    getCategoryNames() {
        const categories = Storage.get(Storage.KEYS.CATEGORIES);
        return categories.map(c => c.name);
    },

    calculateBudgetProgress(used, budget) {
        if (!budget || budget === 0) return 0;
        const progress = (used / budget) * 100;
        return Math.min(progress, 100);
    },

    downloadJSON(data, filename) {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    },

    readJSONFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    resolve(data);
                } catch (err) {
                    reject(new Error('JSON文件解析失败'));
                }
            };
            reader.onerror = () => reject(new Error('文件读取失败'));
            reader.readAsText(file);
        });
    }
};
