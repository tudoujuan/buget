const { createApp, ref, reactive, computed, watch, onMounted, nextTick } = Vue;

const app = createApp({
    setup() {
        const currentPage = ref('dashboard');
        
        const currentComponent = computed(() => {
            const components = {
                'dashboard': 'Dashboard',
                'budget-compile': 'BudgetCompile',
                'budget-adjust': 'BudgetAdjust',
                'budget-archive': 'BudgetArchive',
                'expense-travel': 'ExpenseTravel',
                'expense-entertainment': 'ExpenseEntertainment',
                'expense-office': 'ExpenseOffice',
                'expense-other': 'ExpenseOther',
                'system': 'System'
            };
            return components[currentPage.value] || 'Dashboard';
        });

        onMounted(() => {
            if (Storage.get(Storage.KEYS.CATEGORIES).length === 0) {
                Storage.set(Storage.KEYS.CATEGORIES, [
                    { id: 1, name: '差旅费', type: 'travel', description: '出差相关费用' },
                    { id: 2, name: '招待费', type: 'entertainment', description: '业务招待费用' },
                    { id: 3, name: '办公费', type: 'office', description: '办公用品及设备' },
                    { id: 4, name: '通讯费', type: 'communication', description: '电话、网络等费用' },
                    { id: 5, name: '交通费', type: 'transport', description: '市内交通费用' },
                    { id: 6, name: '其他费用', type: 'other', description: '其他杂项费用' }
                ]);
            }

            if (Storage.get(Storage.KEYS.DEPARTMENTS).length === 0) {
                Storage.set(Storage.KEYS.DEPARTMENTS, [
                    { id: 1, name: '总经理办公室', code: 'CEO' },
                    { id: 2, name: '财务部', code: 'FIN' },
                    { id: 3, name: '人事部', code: 'HR' },
                    { id: 4, name: '市场部', code: 'MKT' },
                    { id: 5, name: '销售部', code: 'SAL' },
                    { id: 6, name: '技术部', code: 'TECH' },
                    { id: 7, name: '个人', code: 'PERSONAL' }
                ]);
            }
        });

        return {
            currentPage,
            currentComponent
        };
    }
});

app.use(ElementPlus);

const reservedNames = ['filter', 'link', 'menu', 'picture', 'select', 'switch', 'view'];

for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
    app.component(key, component);
    const kebabKey = key.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
    if (!reservedNames.includes(kebabKey)) {
        app.component(kebabKey, component);
    }
    const lowerKey = key.toLowerCase();
    if (lowerKey !== kebabKey && !reservedNames.includes(lowerKey)) {
        app.component(lowerKey, component);
    }
}
