const DemoData = {
    departments: [
        { id: 1, name: '总经理办公室', code: 'CEO' },
        { id: 2, name: '财务部', code: 'FIN' },
        { id: 3, name: '人事部', code: 'HR' },
        { id: 4, name: '市场部', code: 'MKT' },
        { id: 5, name: '销售部', code: 'SAL' },
        { id: 6, name: '技术部', code: 'TECH' },
        { id: 7, name: '个人', code: 'PERSONAL' }
    ],

    categories: [
        { id: 1, name: '差旅费', type: 'travel', description: '出差相关费用' },
        { id: 2, name: '招待费', type: 'entertainment', description: '业务招待费用' },
        { id: 3, name: '办公费', type: 'office', description: '办公用品及设备' },
        { id: 4, name: '通讯费', type: 'communication', description: '电话、网络等费用' },
        { id: 5, name: '交通费', type: 'transport', description: '市内交通费用' },
        { id: 6, name: '其他费用', type: 'other', description: '其他杂项费用' }
    ],

    categoryTypes: ['travel', 'entertainment', 'office', 'communication', 'transport', 'other'],

    currentYear: new Date().getFullYear(),

    random(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    randomFloat(min, max, decimals = 2) {
        return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
    },

    randomDate(start, end) {
        const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
        return date.toISOString().split('T')[0];
    },

    randomItem(array) {
        return array[Math.floor(Math.random() * array.length)];
    },

    generateId() {
        return Date.now() + Math.random().toString(36).substr(2, 9);
    },

    generateDemoData() {
        const departments = this.departments.filter(d => d.id !== 7);
        const currentYear = this.currentYear;

        const budgetCompiles = [];
        const budgetArchives = [];
        const budgetAdjustments = [];
        const expenses = [];

        const departmentBudgetConfig = {
            1: { base: 500000, name: '总经理办公室' },
            2: { base: 300000, name: '财务部' },
            3: { base: 200000, name: '人事部' },
            4: { base: 800000, name: '市场部' },
            5: { base: 1200000, name: '销售部' },
            6: { base: 600000, name: '技术部' }
        };

        const categoryBudgetRatio = {
            'travel': 0.25,
            'entertainment': 0.20,
            'office': 0.15,
            'communication': 0.10,
            'transport': 0.10,
            'other': 0.20
        };

        const yearlyCompile = {
            id: this.generateId(),
            year: currentYear,
            month: null,
            type: 'yearly',
            description: `[演示数据] ${currentYear}年度全面预算编制`,
            status: 'approved',
            items: [],
            createdAt: new Date(currentYear - 1, 11, 15).toISOString(),
            updatedAt: new Date(currentYear - 1, 11, 20).toISOString()
        };

        departments.forEach(dept => {
            const config = departmentBudgetConfig[dept.id];
            Object.entries(categoryBudgetRatio).forEach(([catType, ratio]) => {
                const budgetAmount = Math.round(config.base * ratio * (0.8 + Math.random() * 0.4));
                yearlyCompile.items.push({
                    departmentId: dept.id,
                    categoryType: catType,
                    budget: budgetAmount,
                    used: 0,
                    remaining: budgetAmount
                });
            });
        });
        budgetCompiles.push(yearlyCompile);

        const yearlyArchive = {
            id: this.generateId(),
            year: currentYear,
            month: null,
            type: 'yearly',
            description: `[演示数据] ${currentYear}年度预算档案`,
            status: 'active',
            items: JSON.parse(JSON.stringify(yearlyCompile.items)),
            compileId: yearlyCompile.id,
            createdAt: new Date(currentYear - 1, 11, 20).toISOString(),
            updatedAt: new Date(currentYear - 1, 11, 20).toISOString()
        };
        budgetArchives.push(yearlyArchive);

        for (let month = 1; month <= 3; month++) {
            const monthlyCompile = {
                id: this.generateId(),
                year: currentYear,
                month: month,
                type: 'monthly',
                description: `[演示数据] ${currentYear}年${month}月度预算`,
                status: month === 3 ? 'pending' : 'approved',
                items: [],
                createdAt: new Date(currentYear, month - 1, 1).toISOString(),
                updatedAt: new Date(currentYear, month - 1, 2).toISOString()
            };

            departments.forEach(dept => {
                const config = departmentBudgetConfig[dept.id];
                Object.entries(categoryBudgetRatio).forEach(([catType, ratio]) => {
                    const budgetAmount = Math.round(config.base * ratio / 12 * (0.8 + Math.random() * 0.4));
                    monthlyCompile.items.push({
                        departmentId: dept.id,
                        categoryType: catType,
                        budget: budgetAmount,
                        used: 0,
                        remaining: budgetAmount
                    });
                });
            });
            budgetCompiles.push(monthlyCompile);

            if (month !== 3) {
                const monthlyArchive = {
                    id: this.generateId(),
                    year: currentYear,
                    month: month,
                    type: 'monthly',
                    description: `[演示数据] ${currentYear}年${month}月度预算档案`,
                    status: 'active',
                    items: JSON.parse(JSON.stringify(monthlyCompile.items)),
                    compileId: monthlyCompile.id,
                    createdAt: new Date(currentYear, month - 1, 2).toISOString(),
                    updatedAt: new Date(currentYear, month - 1, 2).toISOString()
                };
                budgetArchives.push(monthlyArchive);
            }
        }

        const draftCompile = {
            id: this.generateId(),
            year: currentYear,
            month: 4,
            type: 'monthly',
            description: `[演示数据] ${currentYear}年4月度预算（草稿）`,
            status: 'draft',
            items: [],
            createdAt: new Date(currentYear, 2, 15).toISOString(),
            updatedAt: new Date(currentYear, 2, 15).toISOString()
        };

        departments.slice(0, 3).forEach(dept => {
            const config = departmentBudgetConfig[dept.id];
            ['travel', 'office', 'entertainment'].forEach(catType => {
                const budgetAmount = Math.round(config.base * categoryBudgetRatio[catType] / 12);
                draftCompile.items.push({
                    departmentId: dept.id,
                    categoryType: catType,
                    budget: budgetAmount,
                    used: 0,
                    remaining: budgetAmount
                });
            });
        });
        budgetCompiles.push(draftCompile);

        const employeeNames = [
            '张三', '李四', '王五', '赵六', '钱七', '孙八', '周九', '吴十',
            '陈小红', '刘德华', '王小明', '张丽华', '李建国', '刘伟', '王芳'
        ];

        const travelExpenses = this.generateTravelExpenses(employeeNames, departments, currentYear);
        expenses.push(...travelExpenses);

        const entertainmentExpenses = this.generateEntertainmentExpenses(employeeNames, departments, currentYear);
        expenses.push(...entertainmentExpenses);

        const officeExpenses = this.generateOfficeExpenses(employeeNames, departments, currentYear);
        expenses.push(...officeExpenses);

        const otherExpenses = this.generateOtherExpenses(employeeNames, departments, currentYear);
        expenses.push(...otherExpenses);

        this.updateArchiveFromExpenses(budgetArchives, expenses);

        const adjustments = this.generateAdjustments(departments, currentYear);
        budgetAdjustments.push(...adjustments);

        return {
            [Storage.KEYS.DEPARTMENTS]: this.departments,
            [Storage.KEYS.CATEGORIES]: this.categories,
            [Storage.KEYS.BUDGET_COMPILES]: budgetCompiles,
            [Storage.KEYS.BUDGET_ARCHIVES]: budgetArchives,
            [Storage.KEYS.BUDGET_ADJUSTMENTS]: budgetAdjustments,
            [Storage.KEYS.EXPENSES]: expenses
        };
    },

    generateTravelExpenses(employeeNames, departments, year) {
        const expenses = [];
        const travelLocations = [
            { from: '北京', to: '上海' },
            { from: '北京', to: '广州' },
            { from: '北京', to: '深圳' },
            { from: '北京', to: '杭州' },
            { from: '北京', to: '成都' },
            { from: '上海', to: '北京' },
            { from: '上海', to: '深圳' }
        ];

        const transportations = ['airplane', 'high-speed', 'train', 'driving'];

        for (let i = 0; i < 15; i++) {
            const dept = this.randomItem(departments);
            const emp = this.randomItem(employeeNames);
            const location = this.randomItem(travelLocations);
            const month = this.random(1, 3);
            const day = this.random(1, 28);
            const days = this.random(2, 7);
            const date = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const startDate = date;
            const endDate = this.randomFloat(0, 1) > 0.5 
                ? `${year}-${String(month).padStart(2, '0')}-${String(Math.min(day + days, 28)).padStart(2, '0')}`
                : `${year}-${String(Math.min(month + 1, 12)).padStart(2, '0')}-${String(days).padStart(2, '0')}`;

            const transportCost = this.random(500, 3000);
            const hotelCost = this.random(300, 800) * days;
            const foodCost = this.random(100, 300) * days;
            const allowance = this.random(50, 200) * days;
            const totalAmount = transportCost + hotelCost + foodCost + allowance;

            const status = i < 12 ? 'completed' : (i < 14 ? 'pending' : 'draft');
            const budgetExceeded = totalAmount > 20000;

            expenses.push({
                id: this.generateId(),
                date: date,
                employeeName: emp,
                departmentId: dept.id,
                categoryType: 'travel',
                travelFrom: location.from,
                travelTo: location.to,
                travelStartDate: startDate,
                travelEndDate: endDate,
                transportation: this.randomItem(transportations),
                details: [
                    { type: 'transport', description: `${location.from}→${location.to}交通费`, amount: transportCost },
                    { type: 'hotel', description: `住宿费(${days}天)`, amount: hotelCost },
                    { type: 'food', description: '餐饮费', amount: foodCost },
                    { type: 'allowance', description: '出差补贴', amount: allowance }
                ],
                amount: totalAmount,
                itemCount: 4,
                status: status,
                budgetExceeded: budgetExceeded,
                createdAt: new Date(date).toISOString(),
                updatedAt: new Date(date).toISOString()
            });
        }

        return expenses;
    },

    generateEntertainmentExpenses(employeeNames, departments, year) {
        const expenses = [];
        const entertainmentTypes = ['business', 'reception', 'gift'];
        const guestLists = [
            ['北京科技有限公司王总', '李经理'],
            ['上海贸易股份公司张董', '刘副总'],
            ['广州集团客户部', '陈总监', '周经理'],
            ['供应商代表'],
            ['重要客户团队']
        ];

        for (let i = 0; i < 10; i++) {
            const dept = this.randomItem(departments);
            const emp = this.randomItem(employeeNames);
            const month = this.random(1, 3);
            const day = this.random(1, 28);
            const date = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

            const entType = this.randomItem(entertainmentTypes);
            const guests = this.randomItem(guestLists);
            const guestCount = guests.length + this.random(1, 4);

            let foodCost = 0, wineCost = 0, giftCost = 0, otherCost = 0;
            
            if (entType === 'business' || entType === 'reception') {
                foodCost = this.random(1000, 5000);
                wineCost = this.random(500, 3000);
                otherCost = this.random(200, 1000);
            } else if (entType === 'gift') {
                giftCost = this.random(2000, 10000);
                otherCost = this.random(100, 500);
            }

            const totalAmount = foodCost + wineCost + giftCost + otherCost;
            const status = i < 8 ? 'completed' : (i < 9 ? 'pending' : 'draft');
            const budgetExceeded = totalAmount > 15000;

            expenses.push({
                id: this.generateId(),
                date: date,
                employeeName: emp,
                departmentId: dept.id,
                categoryType: 'entertainment',
                entertainmentType: entType,
                guestCount: guestCount,
                guestNames: guests.join('、'),
                location: ['国贸大酒店', '北京饭店', '王府半岛酒店', '全聚德', '海底捞'][this.random(0, 4)],
                foodAmount: foodCost,
                wineAmount: wineCost,
                giftAmount: giftCost,
                otherAmount: otherCost,
                amount: totalAmount,
                status: status,
                budgetExceeded: budgetExceeded,
                description: entType === 'gift' ? '节日礼品采购' : '客户招待',
                remark: '招待客户',
                createdAt: new Date(date).toISOString(),
                updatedAt: new Date(date).toISOString()
            });
        }

        return expenses;
    },

    generateOfficeExpenses(employeeNames, departments, year) {
        const expenses = [];
        const purchaseTypes = ['supplies', 'equipment', 'consumables'];
        const suppliers = ['京东商城', '天猫超市', '苏宁易购', '线下供应商', '迪卡侬', '得力文具'];

        const officeItems = [
            { name: 'A4打印纸', spec: '500张/包', unit: '包', price: 25 },
            { name: '圆珠笔', spec: '黑色0.5mm', unit: '支', price: 2 },
            { name: '文件夹', spec: 'A4蓝色', unit: '个', price: 8 },
            { name: '笔记本电脑', spec: 'ThinkPad X1', unit: '台', price: 8999 },
            { name: '打印机', spec: 'HP激光', unit: '台', price: 2500 },
            { name: '键盘', spec: '机械键盘', unit: '个', price: 500 },
            { name: '鼠标', spec: '无线静音', unit: '个', price: 120 },
            { name: '显示器', spec: '27寸4K', unit: '台', price: 3500 },
            { name: '墨盒', spec: 'HP原装', unit: '个', price: 350 },
            { name: '订书机', spec: '重型', unit: '个', price: 45 }
        ];

        for (let i = 0; i < 12; i++) {
            const dept = this.randomItem(departments);
            const emp = this.randomItem(employeeNames);
            const month = this.random(1, 3);
            const day = this.random(1, 28);
            const date = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

            const purType = this.randomItem(purchaseTypes);
            const itemCount = purType === 'equipment' ? this.random(1, 2) : this.random(3, 8);
            const items = [];
            let totalAmount = 0;

            for (let j = 0; j < itemCount; j++) {
                const item = this.randomItem(officeItems);
                const quantity = purType === 'equipment' ? 1 : this.random(1, 10);
                const amount = item.price * quantity;
                totalAmount += amount;
                items.push({
                    name: item.name,
                    spec: item.spec,
                    unit: item.unit,
                    quantity: quantity,
                    unitPrice: item.price
                });
            }

            const status = i < 10 ? 'completed' : (i < 11 ? 'pending' : 'draft');
            const budgetExceeded = totalAmount > 20000;

            expenses.push({
                id: this.generateId(),
                date: date,
                employeeName: emp,
                departmentId: dept.id,
                categoryType: 'office',
                purchaseType: purType,
                supplier: this.randomItem(suppliers),
                items: items,
                amount: totalAmount,
                itemCount: itemCount,
                status: status,
                budgetExceeded: budgetExceeded,
                createdAt: new Date(date).toISOString(),
                updatedAt: new Date(date).toISOString()
            });
        }

        return expenses;
    },

    generateOtherExpenses(employeeNames, departments, year) {
        const expenses = [];
        const otherTypes = [
            'communication', 'transport', 'rental', 'property', 
            'utility', 'advertising', 'training', 'meeting', 
            'consulting', 'audit', 'tax', 'other'
        ];

        const typeDescriptions = {
            'communication': '电话费/网络费',
            'transport': '市内交通费',
            'rental': '租赁费',
            'property': '物业费',
            'utility': '水电费',
            'advertising': '广告费',
            'training': '培训费',
            'meeting': '会议费',
            'consulting': '咨询费',
            'audit': '审计费',
            'tax': '税费',
            'other': '其他'
        };

        for (let i = 0; i < 8; i++) {
            const dept = this.randomItem(departments);
            const emp = this.randomItem(employeeNames);
            const month = this.random(1, 3);
            const day = this.random(1, 28);
            const date = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

            const expType = this.randomItem(otherTypes);
            let amount = 0;

            if (['advertising', 'consulting', 'audit'].includes(expType)) {
                amount = this.random(10000, 50000);
            } else if (['training', 'meeting'].includes(expType)) {
                amount = this.random(5000, 20000);
            } else if (['rental', 'property', 'tax'].includes(expType)) {
                amount = this.random(8000, 30000);
            } else {
                amount = this.random(500, 5000);
            }

            const status = i < 6 ? 'completed' : (i < 7 ? 'pending' : 'draft');
            const budgetExceeded = amount > 15000;

            expenses.push({
                id: this.generateId(),
                date: date,
                employeeName: emp,
                departmentId: dept.id,
                categoryType: 'other',
                expenseType: expType,
                title: typeDescriptions[expType],
                amount: amount,
                description: `${typeDescriptions[expType]}报销`,
                remark: '',
                status: status,
                budgetExceeded: budgetExceeded,
                createdAt: new Date(date).toISOString(),
                updatedAt: new Date(date).toISOString()
            });
        }

        return expenses;
    },

    updateArchiveFromExpenses(archives, expenses) {
        const completedExpenses = expenses.filter(e => e.status === 'completed');
        
        completedExpenses.forEach(expense => {
            const date = new Date(expense.date);
            const year = date.getFullYear();
            const month = date.getMonth() + 1;

            let archive = archives.find(a => a.year === year && !a.month);
            if (archive) {
                this.updateArchiveItem(archive, expense);
            }

            archive = archives.find(a => a.year === year && a.month === month);
            if (archive) {
                this.updateArchiveItem(archive, expense);
            }
        });
    },

    updateArchiveItem(archive, expense) {
        if (!archive.items) return;
        
        const item = archive.items.find(i => 
            i.departmentId === expense.departmentId && 
            i.categoryType === expense.categoryType
        );

        if (item) {
            item.used = (item.used || 0) + expense.amount;
            item.remaining = (item.budget || 0) - item.used;
            archive.updatedAt = new Date().toISOString();
        }
    },

    generateAdjustments(departments, year) {
        const adjustments = [];

        adjustments.push({
            id: this.generateId(),
            type: 'increase',
            year: year,
            departmentId: 5,
            categoryType: 'travel',
            amount: 50000,
            reason: '[演示数据] 销售部一季度出差频繁，追加差旅预算',
            status: 'approved',
            createdAt: new Date(year, 1, 15).toISOString(),
            updatedAt: new Date(year, 1, 16).toISOString()
        });

        adjustments.push({
            id: this.generateId(),
            type: 'decrease',
            year: year,
            departmentId: 3,
            categoryType: 'entertainment',
            amount: 10000,
            reason: '[演示数据] 人事部招待费预算过剩，追减预算',
            status: 'approved',
            createdAt: new Date(year, 1, 20).toISOString(),
            updatedAt: new Date(year, 1, 21).toISOString()
        });

        adjustments.push({
            id: this.generateId(),
            type: 'transfer',
            year: year,
            fromDepartmentId: 3,
            departmentId: 4,
            categoryType: 'office',
            amount: 20000,
            reason: '[演示数据] 人事部办公费预算调拨给市场部用于物料采购',
            status: 'approved',
            createdAt: new Date(year, 2, 5).toISOString(),
            updatedAt: new Date(year, 2, 6).toISOString()
        });

        adjustments.push({
            id: this.generateId(),
            type: 'increase',
            year: year,
            departmentId: 6,
            categoryType: 'office',
            amount: 30000,
            reason: '[演示数据] 技术部需要采购新设备，追加预算',
            status: 'pending',
            createdAt: new Date(year, 2, 10).toISOString(),
            updatedAt: new Date(year, 2, 10).toISOString()
        });

        adjustments.push({
            id: this.generateId(),
            type: 'increase',
            year: year,
            departmentId: 4,
            categoryType: 'other',
            amount: 15000,
            reason: '[演示数据] 市场部广告宣传费用追加申请',
            status: 'draft',
            createdAt: new Date(year, 2, 15).toISOString(),
            updatedAt: new Date(year, 2, 15).toISOString()
        });

        return adjustments;
    },

    applyDemoAdjustmentsToArchives(archives, adjustments) {
        const approvedAdjustments = adjustments.filter(a => a.status === 'approved');
        
        approvedAdjustments.forEach(adj => {
            let archive = archives.find(a => a.year === adj.year && !a.month);
            if (!archive) return;

            if (adj.type === 'increase') {
                let item = archive.items?.find(i => 
                    i.departmentId === adj.departmentId && 
                    i.categoryType === adj.categoryType
                );
                if (item) {
                    item.budget = (item.budget || 0) + adj.amount;
                    item.remaining = (item.remaining || 0) + adj.amount;
                }
            } else if (adj.type === 'decrease') {
                let item = archive.items?.find(i => 
                    i.departmentId === adj.departmentId && 
                    i.categoryType === adj.categoryType
                );
                if (item) {
                    item.budget = (item.budget || 0) - adj.amount;
                    item.remaining = (item.remaining || 0) - adj.amount;
                }
            } else if (adj.type === 'transfer') {
                let fromItem = archive.items?.find(i => 
                    i.departmentId === adj.fromDepartmentId && 
                    i.categoryType === adj.categoryType
                );
                if (fromItem) {
                    fromItem.budget = (fromItem.budget || 0) - adj.amount;
                    fromItem.remaining = (fromItem.remaining || 0) - adj.amount;
                }
                
                let toItem = archive.items?.find(i => 
                    i.departmentId === adj.departmentId && 
                    i.categoryType === adj.categoryType
                );
                if (toItem) {
                    toItem.budget = (toItem.budget || 0) + adj.amount;
                    toItem.remaining = (toItem.remaining || 0) + adj.amount;
                }
            }

            archive.updatedAt = new Date().toISOString();
        });
    },

    createAndSaveDemoData() {
        const demoData = this.generateDemoData();
        
        this.applyDemoAdjustmentsToArchives(
            demoData[Storage.KEYS.BUDGET_ARCHIVES],
            demoData[Storage.KEYS.BUDGET_ADJUSTMENTS]
        );

        Object.keys(demoData).forEach(key => {
            Storage.set(key, demoData[key]);
        });

        return demoData;
    }
};

const ExcelUtils = {
    exportToXLSX(data, filename, sheetName = 'Sheet1') {
        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
        XLSX.writeFile(workbook, filename);
    },

    exportMultiSheetToXLSX(sheets, filename) {
        const workbook = XLSX.utils.book_new();
        sheets.forEach(sheet => {
            const worksheet = XLSX.utils.json_to_sheet(sheet.data);
            XLSX.utils.book_append_sheet(workbook, worksheet, sheet.name);
        });
        XLSX.writeFile(workbook, filename);
    },

    async readFromXLSX(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = new Uint8Array(e.target.result);
                    const workbook = XLSX.read(data, { type: 'array' });
                    const firstSheetName = workbook.SheetNames[0];
                    const worksheet = workbook.Sheets[firstSheetName];
                    const jsonData = XLSX.utils.sheet_to_json(worksheet);
                    resolve(jsonData);
                } catch (err) {
                    reject(err);
                }
            };
            reader.onerror = () => reject(new Error('文件读取失败'));
            reader.readAsArrayBuffer(file);
        });
    },

    getBudgetCompileTemplate() {
        return [
            {
                '年度': 2026,
                '月份': '',
                '类型': 'yearly/monthly',
                '部门ID': 2,
                '费用类别类型': 'travel',
                '预算金额': 50000,
                '说明': '差旅费预算'
            },
            {
                '年度': 2026,
                '月份': '',
                '类型': 'yearly/monthly',
                '部门ID': 2,
                '费用类别类型': 'office',
                '预算金额': 30000,
                '说明': '办公费预算'
            }
        ];
    },

    getBudgetAdjustTemplate() {
        return [
            {
                '年度': 2026,
                '调整类型': 'increase/decrease/transfer',
                '源部门ID': '',
                '目标部门ID': 5,
                '费用类别类型': 'travel',
                '调整金额': 10000,
                '调整原因': '追加差旅预算'
            }
        ];
    },

    getTravelExpenseTemplate() {
        return [
            {
                '报销日期': '2026-04-01',
                '报销人': '张三',
                '部门ID': 5,
                '出发地': '北京',
                '目的地': '上海',
                '开始日期': '2026-04-01',
                '结束日期': '2026-04-03',
                '交通工具': 'airplane/high-speed/train/driving',
                '交通费用': 1500,
                '住宿费用': 1200,
                '餐饮费用': 600,
                '补贴': 300,
                '备注': '客户拜访'
            }
        ];
    },

    getEntertainmentExpenseTemplate() {
        return [
            {
                '报销日期': '2026-04-05',
                '报销人': '李四',
                '部门ID': 5,
                '招待类型': 'business/reception/gift',
                '客人人数': 4,
                '招待对象': '重要客户',
                '招待地点': '国贸大酒店',
                '餐饮费用': 3000,
                '烟酒费用': 1500,
                '礼品费用': 0,
                '其他费用': 200,
                '备注': '商务宴请'
            }
        ];
    },

    getOfficeExpenseTemplate() {
        return [
            {
                '报销日期': '2026-04-10',
                '报销人': '王五',
                '部门ID': 6,
                '采购类型': 'supplies/equipment/consumables',
                '供应商': '京东商城',
                '物品名称': 'A4打印纸',
                '规格型号': '500张/包',
                '单位': '包',
                '数量': 10,
                '单价': 25,
                '备注': '办公用品采购'
            }
        ];
    },

    getOtherExpenseTemplate() {
        return [
            {
                '报销日期': '2026-04-15',
                '报销人': '赵六',
                '部门ID': 2,
                '费用类型': 'communication/transport/rental/property/utility/advertising/training/meeting/consulting/audit/tax/other',
                '费用标题': '电话费',
                '金额': 500,
                '费用说明': '月度电话费',
                '备注': ''
            }
        ];
    }
};
