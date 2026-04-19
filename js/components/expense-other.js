const ExpenseOther = {
    template: `
        <div>
            <el-card class="card-container">
                <template #header>
                    <div class="action-bar">
                        <span>其他费用报销</span>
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
                        <el-form-item label="费用类型">
                            <el-select v-model="searchForm.expenseType" placeholder="请选择类型" clearable>
                                <el-option v-for="type in expenseTypes" :key="type.value" :label="type.label" :value="type.value" />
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
                    <el-table-column prop="expenseType" label="费用类型" width="120">
                        <template #default="{ row }">
                            {{ getExpenseTypeText(row.expenseType) }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="title" label="费用说明" show-overflow-tooltip />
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

            <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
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

                    <el-divider content-position="left">费用信息</el-divider>

                    <el-form-item label="费用类型" prop="expenseType">
                        <el-select v-model="form.expenseType" placeholder="请选择费用类型" style="width: 100%">
                            <el-option v-for="type in expenseTypes" :key="type.value" :label="type.label" :value="type.value" />
                        </el-select>
                    </el-form-item>

                    <el-form-item label="费用标题" prop="title">
                        <el-input v-model="form.title" placeholder="请输入费用标题" />
                    </el-form-item>

                    <el-form-item label="报销金额" prop="amount">
                        <el-input-number v-model="form.amount" :min="0" :precision="2" style="width: 100%" @change="checkBudget" />
                    </el-form-item>

                    <el-form-item label="费用说明" prop="description">
                        <el-input v-model="form.description" type="textarea" :rows="3" placeholder="请详细说明费用情况" />
                    </el-form-item>

                    <el-divider />
                    <el-form-item>
                        <span style="font-weight: bold;">报销金额：</span>
                        <span style="color: #409eff; font-size: 18px; font-weight: bold;">
                            {{ Utils.formatMoney(form.amount || 0) }}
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

            <el-dialog v-model="detailVisible" title="报销详情" width="600px">
                <el-descriptions :column="2" border>
                    <el-descriptions-item label="报销日期">{{ Utils.formatDate(currentDetail.date) }}</el-descriptions-item>
                    <el-descriptions-item label="报销人">{{ currentDetail.employeeName }}</el-descriptions-item>
                    <el-descriptions-item label="部门">{{ Utils.getDepartmentName(currentDetail.departmentId) }}</el-descriptions-item>
                    <el-descriptions-item label="状态">
                        <el-tag :type="Utils.getStatusBadge(currentDetail.status).type">
                            {{ Utils.getStatusBadge(currentDetail.status).text }}
                        </el-tag>
                    </el-descriptions-item>
                    <el-descriptions-item label="费用类型">{{ getExpenseTypeText(currentDetail.expenseType) }}</el-descriptions-item>
                    <el-descriptions-item label="费用标题">{{ currentDetail.title }}</el-descriptions-item>
                </el-descriptions>

                <el-divider content-position="left">费用详情</el-divider>
                <el-descriptions :column="1" border>
                    <el-descriptions-item label="费用说明">
                        {{ currentDetail.description || '暂无说明' }}
                    </el-descriptions-item>
                </el-descriptions>

                <el-divider />
                <el-statistic title="报销金额" :value="currentDetail.amount || 0" :formatter="formatMoney" value-style="color: #409eff; font-weight: bold; font-size: 24px;" />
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
            expenseType: null,
            status: null
        });

        const form = reactive({
            date: new Date().toISOString().split('T')[0],
            employeeName: '',
            departmentId: null,
            expenseType: '',
            title: '',
            amount: 0,
            description: '',
            remark: '',
            status: 'draft',
            budgetExceeded: false,
            categoryType: 'other'
        });

        const expenseTypes = [
            { label: '通讯费', value: 'communication' },
            { label: '交通费', value: 'transport' },
            { label: '租赁费', value: 'rental' },
            { label: '物业费', value: 'property' },
            { label: '水电费', value: 'utility' },
            { label: '广告费', value: 'advertising' },
            { label: '培训费', value: 'training' },
            { label: '会议费', value: 'meeting' },
            { label: '咨询费', value: 'consulting' },
            { label: '审计费', value: 'audit' },
            { label: '税费', value: 'tax' },
            { label: '其他', value: 'other' }
        ];

        const rules = {
            date: [{ required: true, message: '请选择报销日期', trigger: 'change' }],
            employeeName: [{ required: true, message: '请输入报销人姓名', trigger: 'blur' }],
            departmentId: [{ required: true, message: '请选择部门', trigger: 'change' }],
            expenseType: [{ required: true, message: '请选择费用类型', trigger: 'change' }],
            title: [{ required: true, message: '请输入费用标题', trigger: 'blur' }],
            amount: [{ required: true, message: '请输入报销金额', trigger: 'blur' }]
        };

        const formRef = ref(null);
        const departments = ref([]);

        const budgetInfoText = computed(() => {
            if (!form.departmentId) return '';
            const budget = Storage.getBudgetByDepartmentAndCategory(
                form.departmentId,
                'other',
                new Date().getFullYear()
            );
            const remaining = budget.remaining - (form.amount || 0);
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
                
                data = data.filter(d => d.categoryType === 'other');

                if (searchForm.dateRange && searchForm.dateRange.length === 2) {
                    data = data.filter(d => {
                        return d.date >= searchForm.dateRange[0] && d.date <= searchForm.dateRange[1];
                    });
                }
                if (searchForm.departmentId) {
                    data = data.filter(d => d.departmentId === searchForm.departmentId);
                }
                if (searchForm.expenseType) {
                    data = data.filter(d => d.expenseType === searchForm.expenseType);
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
            searchForm.expenseType = null;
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
                expenseType: '',
                title: '',
                amount: 0,
                description: '',
                remark: '',
                status: 'draft',
                budgetExceeded: false,
                categoryType: 'other'
            });
            budgetExceeded.value = false;
            dialogVisible.value = true;
        };

        const checkBudget = () => {
            if (!form.departmentId) {
                budgetExceeded.value = false;
                return;
            }

            const budget = Storage.getBudgetByDepartmentAndCategory(
                form.departmentId,
                'other',
                new Date().getFullYear()
            );

            if (budget.remaining < form.amount && budget.budget > 0) {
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

        const getExpenseTypeText = (type) => {
            const found = expenseTypes.find(t => t.value === type);
            return found ? found.label : type;
        };

        const formatMoney = (value) => {
            return Utils.formatMoney(value);
        };

        const downloadTemplate = () => {
            const template = ExcelUtils.getOtherExpenseTemplate();
            ExcelUtils.exportToXLSX(template, `其他费用报销导入模板_${new Date().toISOString().split('T')[0]}.xlsx`, '其他费用报销');
            ElementPlus.ElMessage.success('模板下载成功');
        };

        const exportData = () => {
            let data = Storage.get(Storage.KEYS.EXPENSES);
            data = data.filter(d => d.categoryType === 'other');
            
            if (data.length === 0) {
                ElementPlus.ElMessage.warning('没有数据可导出');
                return;
            }

            const exportData = data.map(item => ({
                '报销日期': item.date,
                '报销人': item.employeeName,
                '部门ID': item.departmentId,
                '部门名称': Utils.getDepartmentName(item.departmentId),
                '费用类型': getExpenseTypeText(item.expenseType),
                '费用标题': item.title,
                '报销金额': item.amount,
                '预算检查': item.budgetExceeded ? '超预算' : '正常',
                '状态': Utils.getStatusBadge(item.status).text,
                '备注': item.remark || '',
                '创建时间': Utils.formatDateTime(item.createdAt),
                '更新时间': Utils.formatDateTime(item.updatedAt)
            }));

            ExcelUtils.exportToXLSX(exportData, `其他费用报销数据_${new Date().toISOString().split('T')[0]}.xlsx`, '其他费用报销');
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
                    const expenseTypeMap = {
                        '通讯费': 'communication',
                        '交通费': 'transport',
                        '租赁费': 'rental',
                        '物业费': 'property',
                        '水电费': 'utility',
                        '广告费': 'advertising',
                        '培训费': 'training',
                        '会议费': 'meeting',
                        '咨询费': 'consulting',
                        '审计费': 'audit',
                        '税费': 'tax',
                        '其他': 'other'
                    };

                    const expenseType = expenseTypeMap[row['费用类型']] || 'other';

                    return {
                        id: Storage.generateId(),
                        date: row['报销日期'] || new Date().toISOString().split('T')[0],
                        employeeName: row['报销人'] || '导入数据',
                        departmentId: row['部门ID'] || 1,
                        categoryType: 'other',
                        expenseType: expenseType,
                        title: row['费用标题'] || '其他费用',
                        amount: parseFloat(row['金额']) || parseFloat(row['报销金额']) || 0,
                        description: row['费用说明'] || '',
                        remark: row['备注'] || '导入数据',
                        status: 'draft',
                        budgetExceeded: false,
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString()
                    };
                });

                Storage.set(Storage.KEYS.EXPENSES, [...expenses, ...newData]);

                ElementPlus.ElMessage.success(`成功导入 ${newData.length} 条其他费用报销记录`);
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
            expenseTypes,
            budgetInfoText,
            dialogTitle,
            loadDepartments,
            loadData,
            resetSearch,
            openDialog,
            checkBudget,
            saveAsDraft,
            submitExpenseForm,
            editExpense,
            viewDetail,
            submitExpense,
            deleteExpense,
            getExpenseTypeText,
            formatMoney,
            downloadTemplate,
            exportData,
            handleImport,
            Utils
        };
    }
};

app.component('ExpenseOther', ExpenseOther);
