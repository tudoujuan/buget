const ExpenseEntertainment = {
    template: `
        <div>
            <el-card class="card-container">
                <template #header>
                    <div class="action-bar">
                        <span>招待费报销</span>
                        <div style="display: flex; gap: 10px;">
                            <el-button type="info" @click="downloadTemplate">
                                <el-icon><Download /></el-icon>
                                下载模板
                            </el-button>
                            <el-upload
                                :auto-upload="false"
                                :show-file-list="false"
                                :on-change="handleImport"
                                accept=".xlsx,.xls"
                            >
                                <el-button type="warning">
                                    <el-icon><Upload /></el-icon>
                                    导入数据
                                </el-button>
                            </el-upload>
                            <el-button type="success" @click="exportData">
                                <el-icon><Download /></el-icon>
                                导出数据
                            </el-button>
                            <el-button type="primary" @click="openDialog">
                                <el-icon><Plus /></el-icon>
                                新增报销
                            </el-button>
                        </div>
                    </div>
                </template>

                <div class="search-bar">
                    <el-form :inline="true" :model="searchForm">
                        <el-form-item label="日期范围">
                            <el-date-picker
                                v-model="searchForm.dateRange"
                                type="daterange"
                                range-separator="至"
                                start-placeholder="开始日期"
                                end-placeholder="结束日期"
                                value-format="YYYY-MM-DD"
                            />
                        </el-form-item>
                        <el-form-item label="部门">
                            <el-select v-model="searchForm.departmentId" placeholder="请选择部门" clearable>
                                <el-option v-for="dept in departments" :key="dept.id" :label="dept.name" :value="dept.id" />
                            </el-select>
                        </el-form-item>
                        <el-form-item label="状态">
                            <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
                                <el-option label="草稿" value="draft" />
                                <el-option label="待审批" value="pending" />
                                <el-option label="已通过" value="approved" />
                                <el-option label="已驳回" value="rejected" />
                                <el-option label="已完成" value="completed" />
                            </el-select>
                        </el-form-item>
                        <el-form-item>
                            <el-button type="primary" @click="loadData">搜索</el-button>
                            <el-button @click="resetSearch">重置</el-button>
                        </el-form-item>
                    </el-form>
                </div>

                <el-table :data="tableData" style="width: 100%" v-loading="loading">
                    <el-table-column prop="date" label="报销日期" width="120">
                        <template #default="{ row }">
                            {{ Utils.formatDate(row.date) }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="employeeName" label="报销人" width="100" />
                    <el-table-column prop="departmentId" label="部门" width="120">
                        <template #default="{ row }">
                            {{ Utils.getDepartmentName(row.departmentId) }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="entertainmentType" label="招待类型" width="120">
                        <template #default="{ row }">
                            {{ getEntertainmentTypeText(row.entertainmentType) }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="guestCount" label="客人人数" width="100" />
                    <el-table-column prop="amount" label="报销金额" width="120">
                        <template #default="{ row }">
                            {{ Utils.formatMoney(row.amount) }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="budgetCheck" label="预算检查" width="100">
                        <template #default="{ row }">
                            <el-tag :type="row.budgetExceeded ? 'danger' : 'success'">
                                {{ row.budgetExceeded ? '超预算' : '正常' }}
                            </el-tag>
                        </template>
                    </el-table-column>
                    <el-table-column prop="status" label="状态" width="100">
                        <template #default="{ row }">
                            <el-tag :type="Utils.getStatusBadge(row.status).type">
                                {{ Utils.getStatusBadge(row.status).text }}
                            </el-tag>
                        </template>
                    </el-table-column>
                    <el-table-column label="操作" fixed="right" width="250">
                        <template #default="{ row }">
                            <el-button type="primary" link @click="viewDetail(row)">查看</el-button>
                            <el-button type="warning" link @click="editExpense(row)" v-if="row.status === 'draft'">编辑</el-button>
                            <el-button type="success" link @click="submitExpense(row)" v-if="row.status === 'draft'">提交</el-button>
                            <el-button type="danger" link @click="deleteExpense(row)" v-if="row.status === 'draft'">删除</el-button>
                        </template>
                    </el-table-column>
                </el-table>

                <div class="pagination-container">
                    <el-pagination
                        v-model:current-page="currentPage"
                        v-model:page-size="pageSize"
                        :page-sizes="[10, 20, 50, 100]"
                        :total="total"
                        layout="total, sizes, prev, pager, next, jumper"
                        @size-change="loadData"
                        @current-change="loadData"
                    />
                </div>
            </el-card>

            <el-dialog v-model="dialogVisible" :title="dialogTitle" width="650px">
                <el-form :model="form" :rules="rules" ref="formRef" label-width="120px" class="dialog-form">
                    <el-row :gutter="20">
                        <el-col :span="12">
                            <el-form-item label="报销日期" prop="date">
                                <el-date-picker
                                    v-model="form.date"
                                    type="date"
                                    placeholder="请选择日期"
                                    value-format="YYYY-MM-DD"
                                    style="width: 100%"
                                />
                            </el-form-item>
                        </el-col>
                        <el-col :span="12">
                            <el-form-item label="报销人" prop="employeeName">
                                <el-input v-model="form.employeeName" placeholder="请输入报销人姓名" />
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-form-item label="部门" prop="departmentId">
                        <el-select v-model="form.departmentId" placeholder="请选择部门" style="width: 100%" @change="checkBudget">
                            <el-option v-for="dept in departments" :key="dept.id" :label="dept.name" :value="dept.id" />
                        </el-select>
                    </el-form-item>

                    <el-divider content-position="left">招待信息</el-divider>

                    <el-row :gutter="20">
                        <el-col :span="12">
                            <el-form-item label="招待类型" prop="entertainmentType">
                                <el-select v-model="form.entertainmentType" placeholder="请选择类型" style="width: 100%">
                                    <el-option label="商务宴请" value="business" />
                                    <el-option label="客户接待" value="reception" />
                                    <el-option label="礼品馈赠" value="gift" />
                                    <el-option label="其他招待" value="other" />
                                </el-select>
                            </el-form-item>
                        </el-col>
                        <el-col :span="12">
                            <el-form-item label="客人人数" prop="guestCount">
                                <el-input-number v-model="form.guestCount" :min="1" style="width: 100%" />
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-form-item label="招待对象" prop="guestNames">
                        <el-input v-model="form.guestNames" placeholder="请输入客人姓名/单位，多个用逗号分隔" />
                    </el-form-item>

                    <el-form-item label="招待地点" prop="location">
                        <el-input v-model="form.location" placeholder="请输入招待地点" />
                    </el-form-item>

                    <el-divider content-position="left">费用信息</el-divider>

                    <el-row :gutter="20">
                        <el-col :span="12">
                            <el-form-item label="餐饮费" prop="foodAmount">
                                <el-input-number v-model="form.foodAmount" :min="0" :precision="2" style="width: 100%" @change="checkBudget" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="12">
                            <el-form-item label="烟酒费" prop="wineAmount">
                                <el-input-number v-model="form.wineAmount" :min="0" :precision="2" style="width: 100%" @change="checkBudget" />
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-row :gutter="20">
                        <el-col :span="12">
                            <el-form-item label="礼品费" prop="giftAmount">
                                <el-input-number v-model="form.giftAmount" :min="0" :precision="2" style="width: 100%" @change="checkBudget" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="12">
                            <el-form-item label="其他费用" prop="otherAmount">
                                <el-input-number v-model="form.otherAmount" :min="0" :precision="2" style="width: 100%" @change="checkBudget" />
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-divider />
                    <el-form-item>
                        <span style="font-weight: bold;">报销金额合计：</span>
                        <span style="color: #409eff; font-size: 18px; font-weight: bold;">
                            {{ Utils.formatMoney(calculateTotalAmount()) }}
                        </span>
                        <el-tag 
                            v-if="form.departmentId" 
                            :type="budgetExceeded ? 'danger' : 'success'" 
                            style="margin-left: 20px;"
                        >
                            {{ budgetExceeded ? '超预算预警' : '预算充足' }}
                        </el-tag>
                    </el-form-item>

                    <el-alert 
                        v-if="form.departmentId" 
                        :title="budgetInfoText" 
                        :type="budgetExceeded ? 'error' : 'success'"
                        :closable="false"
                        show-icon
                    >
                    </el-alert>

                    <el-form-item label="备注" prop="remark">
                        <el-input v-model="form.remark" type="textarea" :rows="2" placeholder="请输入备注" />
                    </el-form-item>
                </el-form>
                <template #footer>
                    <el-button @click="dialogVisible = false">取消</el-button>
                    <el-button @click="saveAsDraft">保存草稿</el-button>
                    <el-button type="primary" @click="submitExpenseForm" :loading="saving">提交审批</el-button>
                </template>
            </el-dialog>

            <el-dialog v-model="detailVisible" title="报销详情" width="650px">
                <el-descriptions :column="2" border>
                    <el-descriptions-item label="报销日期">{{ Utils.formatDate(currentDetail.date) }}</el-descriptions-item>
                    <el-descriptions-item label="报销人">{{ currentDetail.employeeName }}</el-descriptions-item>
                    <el-descriptions-item label="部门">{{ Utils.getDepartmentName(currentDetail.departmentId) }}</el-descriptions-item>
                    <el-descriptions-item label="状态">
                        <el-tag :type="Utils.getStatusBadge(currentDetail.status).type">
                            {{ Utils.getStatusBadge(currentDetail.status).text }}
                        </el-tag>
                    </el-descriptions-item>
                    <el-descriptions-item label="招待类型">{{ getEntertainmentTypeText(currentDetail.entertainmentType) }}</el-descriptions-item>
                    <el-descriptions-item label="客人人数">{{ currentDetail.guestCount }}人</el-descriptions-item>
                    <el-descriptions-item label="招待对象">{{ currentDetail.guestNames || '-' }}</el-descriptions-item>
                    <el-descriptions-item label="招待地点">{{ currentDetail.location || '-' }}</el-descriptions-item>
                </el-descriptions>

                <el-divider content-position="left">费用明细</el-divider>
                <el-row :gutter="20">
                    <el-col :span="6">
                        <el-statistic title="餐饮费" :value="currentDetail.foodAmount || 0" :formatter="formatMoney" />
                    </el-col>
                    <el-col :span="6">
                        <el-statistic title="烟酒费" :value="currentDetail.wineAmount || 0" :formatter="formatMoney" />
                    </el-col>
                    <el-col :span="6">
                        <el-statistic title="礼品费" :value="currentDetail.giftAmount || 0" :formatter="formatMoney" />
                    </el-col>
                    <el-col :span="6">
                        <el-statistic title="其他费用" :value="currentDetail.otherAmount || 0" :formatter="formatMoney" />
                    </el-col>
                </el-row>

                <el-divider />
                <el-statistic title="合计金额" :value="currentDetail.amount || 0" :formatter="formatMoney" value-style="color: #409eff; font-weight: bold;" />
            </el-dialog>
        </div>
    `,
    setup() {
        const loading = ref(false);
        const saving = ref(false);
        const dialogVisible = ref(false);
        const detailVisible = ref(false);
        const isEdit = ref(false);
        const budgetExceeded = ref(false);
        
        const currentPage = ref(1);
        const pageSize = ref(10);
        const total = ref(0);
        const tableData = ref([]);
        const currentDetail = ref({});
        
        const searchForm = reactive({
            dateRange: null,
            departmentId: null,
            status: null
        });

        const form = reactive({
            date: new Date().toISOString().split('T')[0],
            employeeName: '',
            departmentId: null,
            entertainmentType: '',
            guestCount: 1,
            guestNames: '',
            location: '',
            foodAmount: 0,
            wineAmount: 0,
            giftAmount: 0,
            otherAmount: 0,
            amount: 0,
            remark: '',
            status: 'draft',
            budgetExceeded: false,
            categoryType: 'entertainment'
        });

        const rules = {
            date: [{ required: true, message: '请选择报销日期', trigger: 'change' }],
            employeeName: [{ required: true, message: '请输入报销人姓名', trigger: 'blur' }],
            departmentId: [{ required: true, message: '请选择部门', trigger: 'change' }],
            entertainmentType: [{ required: true, message: '请选择招待类型', trigger: 'change' }]
        };

        const formRef = ref(null);
        const departments = ref([]);

        const budgetInfoText = computed(() => {
            if (!form.departmentId) return '';
            const budget = Storage.getBudgetByDepartmentAndCategory(
                form.departmentId,
                'entertainment',
                new Date().getFullYear()
            );
            const totalAmount = calculateTotalAmount();
            const remaining = budget.remaining - totalAmount;
            return `当前预算: ${Utils.formatMoney(budget.budget)}, 已使用: ${Utils.formatMoney(budget.used)}, 剩余: ${Utils.formatMoney(Math.max(remaining, 0))}`;
        });

        const dialogTitle = computed(() => isEdit.value ? '编辑报销' : '新增报销');

        const loadDepartments = () => {
            departments.value = Storage.get(Storage.KEYS.DEPARTMENTS);
        };

        const loadData = () => {
            loading.value = true;
            setTimeout(() => {
                let data = Storage.get(Storage.KEYS.EXPENSES);
                
                data = data.filter(d => d.categoryType === 'entertainment');

                if (searchForm.dateRange && searchForm.dateRange.length === 2) {
                    data = data.filter(d => {
                        return d.date >= searchForm.dateRange[0] && d.date <= searchForm.dateRange[1];
                    });
                }
                if (searchForm.departmentId) {
                    data = data.filter(d => d.departmentId === searchForm.departmentId);
                }
                if (searchForm.status) {
                    data = data.filter(d => d.status === searchForm.status);
                }

                data = data.sort((a, b) => new Date(b.date) - new Date(a.date));
                
                total.value = data.length;
                const start = (currentPage.value - 1) * pageSize.value;
                tableData.value = data.slice(start, start + pageSize.value);
                loading.value = false;
            }, 300);
        };

        const resetSearch = () => {
            searchForm.dateRange = null;
            searchForm.departmentId = null;
            searchForm.status = null;
            currentPage.value = 1;
            loadData();
        };

        const openDialog = () => {
            isEdit.value = false;
            Object.assign(form, {
                date: new Date().toISOString().split('T')[0],
                employeeName: '',
                departmentId: null,
                entertainmentType: '',
                guestCount: 1,
                guestNames: '',
                location: '',
                foodAmount: 0,
                wineAmount: 0,
                giftAmount: 0,
                otherAmount: 0,
                amount: 0,
                remark: '',
                status: 'draft',
                budgetExceeded: false,
                categoryType: 'entertainment'
            });
            budgetExceeded.value = false;
            dialogVisible.value = true;
        };

        const calculateTotalAmount = () => {
            return (form.foodAmount || 0) + (form.wineAmount || 0) + (form.giftAmount || 0) + (form.otherAmount || 0);
        };

        const checkBudget = () => {
            if (!form.departmentId) {
                budgetExceeded.value = false;
                return;
            }

            const budget = Storage.getBudgetByDepartmentAndCategory(
                form.departmentId,
                'entertainment',
                new Date().getFullYear()
            );

            const totalAmount = calculateTotalAmount();
            form.amount = totalAmount;
            
            if (budget.remaining < totalAmount && budget.budget > 0) {
                budgetExceeded.value = true;
                form.budgetExceeded = true;
            } else {
                budgetExceeded.value = false;
                form.budgetExceeded = false;
            }
        };

        const saveAsDraft = async () => {
            if (!formRef.value) return;
            
            await formRef.value.validate((valid) => {
                if (valid) {
                    saving.value = true;
                    
                    const expenses = Storage.get(Storage.KEYS.EXPENSES);
                    
                    if (isEdit.value) {
                        const index = expenses.findIndex(e => e.id === form.id);
                        if (index !== -1) {
                            form.updatedAt = new Date().toISOString();
                            expenses[index] = { ...form };
                        }
                    } else {
                        const newExpense = {
                            ...form,
                            id: Storage.generateId(),
                            createdAt: new Date().toISOString(),
                            updatedAt: new Date().toISOString()
                        };
                        expenses.push(newExpense);
                    }
                    
                    Storage.set(Storage.KEYS.EXPENSES, expenses);
                    
                    ElementPlus.ElMessage.success('保存草稿成功');
                    dialogVisible.value = false;
                    saving.value = false;
                    loadData();
                }
            });
        };

        const submitExpenseForm = async () => {
            if (!formRef.value) return;
            
            await formRef.value.validate((valid) => {
                if (valid) {
                    if (budgetExceeded.value) {
                        ElementPlus.ElMessageBox.confirm('当前报销金额超出预算，是否继续提交？', '预算预警', {
                            confirmButtonText: '继续提交',
                            cancelButtonText: '取消',
                            type: 'warning'
                        }).then(() => {
                            doSubmit();
                        }).catch(() => {});
                    } else {
                        doSubmit();
                    }
                }
            });
        };

        const doSubmit = () => {
            saving.value = true;
            
            const expenses = Storage.get(Storage.KEYS.EXPENSES);
            
            if (isEdit.value) {
                const index = expenses.findIndex(e => e.id === form.id);
                if (index !== -1) {
                    form.status = 'pending';
                    form.updatedAt = new Date().toISOString();
                    expenses[index] = { ...form };
                }
            } else {
                const newExpense = {
                    ...form,
                    id: Storage.generateId(),
                    status: 'pending',
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                };
                expenses.push(newExpense);
            }
            
            Storage.set(Storage.KEYS.EXPENSES, expenses);
            
            ElementPlus.ElMessage.success('提交成功，请等待审批');
            dialogVisible.value = false;
            saving.value = false;
            loadData();
        };

        const editExpense = (row) => {
            isEdit.value = true;
            Object.assign(form, JSON.parse(JSON.stringify(row)));
            checkBudget();
            dialogVisible.value = true;
        };

        const viewDetail = (row) => {
            currentDetail.value = row;
            detailVisible.value = true;
        };

        const submitExpense = (row) => {
            ElementPlus.ElMessageBox.confirm('确定要提交该报销吗？', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(() => {
                const expenses = Storage.get(Storage.KEYS.EXPENSES);
                const index = expenses.findIndex(e => e.id === row.id);
                if (index !== -1) {
                    expenses[index].status = 'pending';
                    expenses[index].updatedAt = new Date().toISOString();
                    Storage.set(Storage.KEYS.EXPENSES, expenses);
                    ElementPlus.ElMessage.success('提交成功');
                    loadData();
                }
            }).catch(() => {});
        };

        const deleteExpense = (row) => {
            ElementPlus.ElMessageBox.confirm('确定要删除该报销吗？', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(() => {
                Storage.deleteItem(Storage.KEYS.EXPENSES, row.id);
                ElementPlus.ElMessage.success('删除成功');
                loadData();
            }).catch(() => {});
        };

        const getEntertainmentTypeText = (type) => {
            const map = {
                'business': '商务宴请',
                'reception': '客户接待',
                'gift': '礼品馈赠',
                'other': '其他招待'
            };
            return map[type] || type;
        };

        const formatMoney = (value) => {
            return Utils.formatMoney(value);
        };

        const downloadTemplate = () => {
            const template = ExcelUtils.getEntertainmentExpenseTemplate();
            ExcelUtils.exportToXLSX(template, `招待费报销导入模板_${new Date().toISOString().split('T')[0]}.xlsx`, '招待费报销');
            ElementPlus.ElMessage.success('模板下载成功');
        };

        const exportData = () => {
            let data = Storage.get(Storage.KEYS.EXPENSES);
            data = data.filter(d => d.categoryType === 'entertainment');
            
            if (data.length === 0) {
                ElementPlus.ElMessage.warning('没有数据可导出');
                return;
            }

            const exportData = data.map(item => ({
                '报销日期': item.date,
                '报销人': item.employeeName,
                '部门ID': item.departmentId,
                '部门名称': Utils.getDepartmentName(item.departmentId),
                '招待类型': getEntertainmentTypeText(item.entertainmentType),
                '客人人数': item.guestCount,
                '招待对象': item.guestNames || '-',
                '招待地点': item.location || '-',
                '餐饮费': item.foodAmount || 0,
                '烟酒费': item.wineAmount || 0,
                '礼品费': item.giftAmount || 0,
                '其他费用': item.otherAmount || 0,
                '报销金额': item.amount,
                '预算检查': item.budgetExceeded ? '超预算' : '正常',
                '状态': Utils.getStatusBadge(item.status).text,
                '备注': item.remark || '',
                '创建时间': Utils.formatDateTime(item.createdAt),
                '更新时间': Utils.formatDateTime(item.updatedAt)
            }));

            ExcelUtils.exportToXLSX(exportData, `招待费报销数据_${new Date().toISOString().split('T')[0]}.xlsx`, '招待费报销');
            ElementPlus.ElMessage.success('导出成功');
        };

        const handleImport = async (file) => {
            try {
                const jsonData = await ExcelUtils.readFromXLSX(file.raw);
                if (jsonData.length === 0) {
                    ElementPlus.ElMessage.warning('文件中没有数据');
                    return;
                }

                const expenses = Storage.get(Storage.KEYS.EXPENSES);
                const newData = jsonData.map(row => {
                    const foodAmount = parseFloat(row['餐饮费']) || 0;
                    const wineAmount = parseFloat(row['烟酒费']) || 0;
                    const giftAmount = parseFloat(row['礼品费']) || 0;
                    const otherAmount = parseFloat(row['其他费用']) || 0;
                    const totalAmount = foodAmount + wineAmount + giftAmount + otherAmount;

                    return {
                        id: Storage.generateId(),
                        date: row['报销日期'] || new Date().toISOString().split('T')[0],
                        employeeName: row['报销人'] || '导入数据',
                        departmentId: row['部门ID'] || 1,
                        categoryType: 'entertainment',
                        entertainmentType: row['招待类型'] === '商务宴请' ? 'business' : 
                                            (row['招待类型'] === '客户接待' ? 'reception' : 
                                            (row['招待类型'] === '礼品馈赠' ? 'gift' : 'other')),
                        guestCount: parseInt(row['客人人数']) || 1,
                        guestNames: row['招待对象'] || '',
                        location: row['招待地点'] || '',
                        foodAmount: foodAmount,
                        wineAmount: wineAmount,
                        giftAmount: giftAmount,
                        otherAmount: otherAmount,
                        amount: totalAmount,
                        remark: row['备注'] || '导入数据',
                        status: 'draft',
                        budgetExceeded: false,
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString()
                    };
                });

                Storage.set(Storage.KEYS.EXPENSES, [...expenses, ...newData]);

                ElementPlus.ElMessage.success(`成功导入 ${newData.length} 条招待费报销记录`);
                loadData();
            } catch (err) {
                ElementPlus.ElMessage.error('导入失败：' + err.message);
            }
        };

        onMounted(() => {
            loadDepartments();
            loadData();
        });

        return {
            loading,
            saving,
            dialogVisible,
            detailVisible,
            isEdit,
            budgetExceeded,
            currentPage,
            pageSize,
            total,
            tableData,
            currentDetail,
            searchForm,
            form,
            rules,
            formRef,
            departments,
            budgetInfoText,
            dialogTitle,
            loadDepartments,
            loadData,
            resetSearch,
            openDialog,
            calculateTotalAmount,
            checkBudget,
            saveAsDraft,
            submitExpenseForm,
            editExpense,
            viewDetail,
            submitExpense,
            deleteExpense,
            getEntertainmentTypeText,
            formatMoney,
            downloadTemplate,
            exportData,
            handleImport,
            Utils
        };
    }
};

app.component('ExpenseEntertainment', ExpenseEntertainment);
