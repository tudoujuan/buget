const System = {
    template: `
        <div>
            <el-row :gutter="20">
                <el-col :span="12">
                    <el-card class="card-container">
                        <template #header>
                            <span>基础数据管理</span>
                        </template>

                        <el-tabs v-model="activeTab">
                            <el-tab-pane label="部门管理" name="department">
                                <div class="action-bar">
                                    <el-button type="primary" size="small" @click="openDeptDialog">
                                        <el-icon><Plus /></el-icon>
                                        新增部门
                                    </el-button>
                                </div>
                                <el-table :data="departments" style="width: 100%">
                                    <el-table-column prop="code" label="部门编码" width="150" />
                                    <el-table-column prop="name" label="部门名称" />
                                    <el-table-column label="操作" width="150">
                                        <template #default="{ row }">
                                            <el-button type="primary" link @click="editDept(row)">编辑</el-button>
                                            <el-button type="danger" link @click="deleteDept(row)" :disabled="row.id <= 7">删除</el-button>
                                        </template>
                                    </el-table-column>
                                </el-table>
                            </el-tab-pane>

                            <el-tab-pane label="费用类别" name="category">
                                <div class="action-bar">
                                    <el-button type="primary" size="small" @click="openCategoryDialog">
                                        <el-icon><Plus /></el-icon>
                                        新增类别
                                    </el-button>
                                </div>
                                <el-table :data="categories" style="width: 100%">
                                    <el-table-column prop="type" label="类别标识" width="150" />
                                    <el-table-column prop="name" label="类别名称" />
                                    <el-table-column prop="description" label="说明" />
                                    <el-table-column label="操作" width="150">
                                        <template #default="{ row }">
                                            <el-button type="primary" link @click="editCategory(row)">编辑</el-button>
                                            <el-button type="danger" link @click="deleteCategory(row)" :disabled="row.id <= 6">删除</el-button>
                                        </template>
                                    </el-table-column>
                                </el-table>
                            </el-tab-pane>
                        </el-tabs>
                    </el-card>
                </el-col>

                <el-col :span="12">
                    <el-card class="card-container">
                        <template #header>
                            <span>数据管理</span>
                        </template>

                        <el-alert
                            title="数据导入导出说明"
                            type="info"
                            :closable="false"
                            show-icon
                            style="margin-bottom: 20px;"
                        >
                            导出功能会将所有数据保存为JSON文件，导入功能会覆盖现有数据，请谨慎操作。
                        </el-alert>

                        <div style="margin-bottom: 20px;">
                            <h4 style="margin-bottom: 10px;">导出数据</h4>
                            <el-checkbox-group v-model="exportOptions">
                                <el-checkbox label="budget_archives">预算档案</el-checkbox>
                                <el-checkbox label="budget_compiles">预算编制</el-checkbox>
                                <el-checkbox label="budget_adjustments">预算调整</el-checkbox>
                                <el-checkbox label="expenses">费用报销</el-checkbox>
                                <el-checkbox label="categories">费用类别</el-checkbox>
                                <el-checkbox label="departments">部门数据</el-checkbox>
                            </el-checkbox-group>
                            <div style="margin-top: 15px;">
                                <el-button type="primary" @click="exportData">
                                    <el-icon><Download /></el-icon>
                                    导出选中数据
                                </el-button>
                                <el-button @click="exportAllData">
                                    <el-icon><Download /></el-icon>
                                    导出全部数据
                                </el-button>
                            </div>
                        </div>

                        <el-divider />

                        <div>
                            <h4 style="margin-bottom: 10px;">导入数据</h4>
                            <el-upload
                                class="upload-demo"
                                action="#"
                                :auto-upload="false"
                                :on-change="handleFileChange"
                                :limit="1"
                                accept=".json"
                            >
                                <el-button type="primary">
                                    <el-icon><Upload /></el-icon>
                                    选择文件
                                </el-button>
                                <template #tip>
                                    <div class="el-upload__tip">只能上传JSON文件</div>
                                </template>
                            </el-upload>
                            <div v-if="selectedFile" style="margin-top: 10px;">
                                <el-tag>{{ selectedFile.name }}</el-tag>
                                <el-button type="success" size="small" style="margin-left: 10px;" @click="confirmImport">
                                    确认导入
                                </el-button>
                            </div>
                        </div>

                        <el-divider />

                        <div>
                            <h4 style="margin-bottom: 10px; color: #f56c6c;">危险操作</h4>
                            <el-alert
                                title="此操作会清除所有数据，不可恢复！"
                                type="error"
                                :closable="false"
                                show-icon
                                style="margin-bottom: 15px;"
                            />
                            <el-button type="danger" @click="confirmClearAll">
                                <el-icon><Delete /></el-icon>
                                清除所有数据
                            </el-button>
                        </div>
                    </el-card>
                </el-col>
            </el-row>

            <el-row :gutter="20" style="margin-top: 20px;">
                <el-col :span="24">
                    <el-card>
                        <template #header>
                            <span>报销审批管理</span>
                        </template>

                        <div class="search-bar">
                            <el-form :inline="true">
                                <el-form-item label="审批状态">
                                    <el-select v-model="approvalStatus" placeholder="请选择状态" clearable style="width: 150px;">
                                        <el-option label="待审批" value="pending" />
                                        <el-option label="已通过" value="approved" />
                                        <el-option label="已驳回" value="rejected" />
                                    </el-select>
                                </el-form-item>
                                <el-form-item>
                                    <el-button type="primary" @click="loadPendingExpenses">查询</el-button>
                                </el-form-item>
                            </el-form>
                        </div>

                        <el-table :data="pendingExpenses" style="width: 100%">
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
                            <el-table-column prop="categoryType" label="费用类型" width="100">
                                <template #default="{ row }">
                                    {{ Utils.getCategoryNameByType(row.categoryType) }}
                                </template>
                            </el-table-column>
                            <el-table-column prop="amount" label="金额" width="120">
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
                            <el-table-column prop="status" label="当前状态" width="100">
                                <template #default="{ row }">
                                    <el-tag :type="Utils.getStatusBadge(row.status).type">
                                        {{ Utils.getStatusBadge(row.status).text }}
                                    </el-tag>
                                </template>
                            </el-table-column>
                            <el-table-column label="操作" fixed="right" width="200">
                                <template #default="{ row }">
                                    <el-button type="success" link @click="approveExpense(row)" v-if="row.status === 'pending'">
                                        通过
                                    </el-button>
                                    <el-button type="danger" link @click="rejectExpense(row)" v-if="row.status === 'pending'">
                                        驳回
                                    </el-button>
                                    <el-button type="primary" link @click="viewExpenseDetail(row)">
                                        查看
                                    </el-button>
                                </template>
                            </el-table-column>
                        </el-table>
                    </el-card>
                </el-col>
            </el-row>

            <el-dialog v-model="deptDialogVisible" :title="deptDialogTitle" width="500px">
                <el-form :model="deptForm" :rules="deptRules" ref="deptFormRef" label-width="80px">
                    <el-form-item label="编码" prop="code">
                        <el-input v-model="deptForm.code" placeholder="请输入部门编码" />
                    </el-form-item>
                    <el-form-item label="名称" prop="name">
                        <el-input v-model="deptForm.name" placeholder="请输入部门名称" />
                    </el-form-item>
                </el-form>
                <template #footer>
                    <el-button @click="deptDialogVisible = false">取消</el-button>
                    <el-button type="primary" @click="saveDept">保存</el-button>
                </template>
            </el-dialog>

            <el-dialog v-model="categoryDialogVisible" :title="categoryDialogTitle" width="500px">
                <el-form :model="categoryForm" :rules="categoryRules" ref="categoryFormRef" label-width="80px">
                    <el-form-item label="标识" prop="type">
                        <el-input v-model="categoryForm.type" placeholder="请输入类别标识(英文)" />
                    </el-form-item>
                    <el-form-item label="名称" prop="name">
                        <el-input v-model="categoryForm.name" placeholder="请输入类别名称" />
                    </el-form-item>
                    <el-form-item label="说明" prop="description">
                        <el-input v-model="categoryForm.description" type="textarea" placeholder="请输入说明" />
                    </el-form-item>
                </el-form>
                <template #footer>
                    <el-button @click="categoryDialogVisible = false">取消</el-button>
                    <el-button type="primary" @click="saveCategory">保存</el-button>
                </template>
            </el-dialog>

            <el-dialog v-model="expenseDetailVisible" title="报销详情" width="600px">
                <el-descriptions :column="2" border>
                    <el-descriptions-item label="报销日期">{{ Utils.formatDate(currentExpense.date) }}</el-descriptions-item>
                    <el-descriptions-item label="报销人">{{ currentExpense.employeeName }}</el-descriptions-item>
                    <el-descriptions-item label="部门">{{ Utils.getDepartmentName(currentExpense.departmentId) }}</el-descriptions-item>
                    <el-descriptions-item label="类型">{{ Utils.getCategoryNameByType(currentExpense.categoryType) }}</el-descriptions-item>
                    <el-descriptions-item label="金额" :span="2">
                        <span style="color: #409eff; font-weight: bold; font-size: 18px;">{{ Utils.formatMoney(currentExpense.amount) }}</span>
                    </el-descriptions-item>
                </el-descriptions>
            </el-dialog>
        </div>
    `,
    setup() {
        const activeTab = ref('department');
        const approvalStatus = ref('pending');
        const departments = ref([]);
        const categories = ref([]);
        const pendingExpenses = ref([]);
        
        const deptDialogVisible = ref(false);
        const categoryDialogVisible = ref(false);
        const expenseDetailVisible = ref(false);
        const isEditDept = ref(false);
        const isEditCategory = ref(false);
        
        const exportOptions = ref([
            'budget_archives',
            'budget_compiles',
            'budget_adjustments',
            'expenses',
            'categories',
            'departments'
        ]);
        const selectedFile = ref(null);
        const currentExpense = ref({});
        
        const deptForm = reactive({
            code: '',
            name: ''
        });

        const categoryForm = reactive({
            type: '',
            name: '',
            description: ''
        });

        const deptRules = {
            code: [{ required: true, message: '请输入部门编码', trigger: 'blur' }],
            name: [{ required: true, message: '请输入部门名称', trigger: 'blur' }]
        };

        const categoryRules = {
            type: [{ required: true, message: '请输入类别标识', trigger: 'blur' }],
            name: [{ required: true, message: '请输入类别名称', trigger: 'blur' }]
        };

        const deptFormRef = ref(null);
        const categoryFormRef = ref(null);

        const deptDialogTitle = computed(() => isEditDept.value ? '编辑部门' : '新增部门');
        const categoryDialogTitle = computed(() => isEditCategory.value ? '编辑类别' : '新增类别');

        const loadDepartments = () => {
            departments.value = Storage.get(Storage.KEYS.DEPARTMENTS);
        };

        const loadCategories = () => {
            categories.value = Storage.get(Storage.KEYS.CATEGORIES);
        };

        const loadPendingExpenses = () => {
            let expenses = Storage.get(Storage.KEYS.EXPENSES);
            if (approvalStatus.value) {
                expenses = expenses.filter(e => e.status === approvalStatus.value);
            }
            pendingExpenses.value = expenses.sort((a, b) => new Date(b.date) - new Date(a.date));
        };

        const openDeptDialog = () => {
            isEditDept.value = false;
            Object.assign(deptForm, { code: '', name: '' });
            deptDialogVisible.value = true;
        };

        const editDept = (row) => {
            isEditDept.value = true;
            Object.assign(deptForm, JSON.parse(JSON.stringify(row)));
            deptDialogVisible.value = true;
        };

        const saveDept = async () => {
            if (!deptFormRef.value) return;
            
            await deptFormRef.value.validate((valid) => {
                if (valid) {
                    const depts = Storage.get(Storage.KEYS.DEPARTMENTS);
                    
                    if (isEditDept.value) {
                        const index = depts.findIndex(d => d.id === deptForm.id);
                        if (index !== -1) {
                            depts[index] = { ...deptForm };
                        }
                    } else {
                        depts.push({
                            id: Date.now(),
                            ...deptForm
                        });
                    }
                    
                    Storage.set(Storage.KEYS.DEPARTMENTS, depts);
                    ElementPlus.ElMessage.success('保存成功');
                    deptDialogVisible.value = false;
                    loadDepartments();
                }
            });
        };

        const deleteDept = (row) => {
            ElementPlus.ElMessageBox.confirm('确定要删除该部门吗？', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(() => {
                const depts = Storage.get(Storage.KEYS.DEPARTMENTS);
                const index = depts.findIndex(d => d.id === row.id);
                if (index !== -1) {
                    depts.splice(index, 1);
                    Storage.set(Storage.KEYS.DEPARTMENTS, depts);
                    ElementPlus.ElMessage.success('删除成功');
                    loadDepartments();
                }
            }).catch(() => {});
        };

        const openCategoryDialog = () => {
            isEditCategory.value = false;
            Object.assign(categoryForm, { type: '', name: '', description: '' });
            categoryDialogVisible.value = true;
        };

        const editCategory = (row) => {
            isEditCategory.value = true;
            Object.assign(categoryForm, JSON.parse(JSON.stringify(row)));
            categoryDialogVisible.value = true;
        };

        const saveCategory = async () => {
            if (!categoryFormRef.value) return;
            
            await categoryFormRef.value.validate((valid) => {
                if (valid) {
                    const cats = Storage.get(Storage.KEYS.CATEGORIES);
                    
                    if (isEditCategory.value) {
                        const index = cats.findIndex(c => c.id === categoryForm.id);
                        if (index !== -1) {
                            cats[index] = { ...categoryForm };
                        }
                    } else {
                        cats.push({
                            id: Date.now(),
                            ...categoryForm
                        });
                    }
                    
                    Storage.set(Storage.KEYS.CATEGORIES, cats);
                    ElementPlus.ElMessage.success('保存成功');
                    categoryDialogVisible.value = false;
                    loadCategories();
                }
            });
        };

        const deleteCategory = (row) => {
            ElementPlus.ElMessageBox.confirm('确定要删除该类别吗？', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(() => {
                const cats = Storage.get(Storage.KEYS.CATEGORIES);
                const index = cats.findIndex(c => c.id === row.id);
                if (index !== -1) {
                    cats.splice(index, 1);
                    Storage.set(Storage.KEYS.CATEGORIES, cats);
                    ElementPlus.ElMessage.success('删除成功');
                    loadCategories();
                }
            }).catch(() => {});
        };

        const exportData = () => {
            if (exportOptions.value.length === 0) {
                ElementPlus.ElMessage.warning('请至少选择一项数据');
                return;
            }

            const exportData = {};
            exportOptions.value.forEach(key => {
                exportData[key] = Storage.get(key);
            });

            Utils.downloadJSON(exportData, `预算数据_${new Date().toISOString().split('T')[0]}.json`);
            ElementPlus.ElMessage.success('导出成功');
        };

        const exportAllData = () => {
            const allData = Storage.exportAll();
            Utils.downloadJSON(allData, `全部数据_${new Date().toISOString().split('T')[0]}.json`);
            ElementPlus.ElMessage.success('导出成功');
        };

        const handleFileChange = (file) => {
            selectedFile.value = file.raw;
        };

        const confirmImport = () => {
            ElementPlus.ElMessageBox.confirm('导入将覆盖现有数据，确定要继续吗？', '警告', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(async () => {
                try {
                    const data = await Utils.readJSONFile(selectedFile.value);
                    Storage.importAll(data);
                    ElementPlus.ElMessage.success('导入成功');
                    selectedFile.value = null;
                    loadDepartments();
                    loadCategories();
                    loadPendingExpenses();
                } catch (err) {
                    ElementPlus.ElMessage.error(err.message);
                }
            }).catch(() => {});
        };

        const confirmClearAll = () => {
            ElementPlus.ElMessageBox.confirm('此操作会清除所有数据，不可恢复！确定要继续吗？', '危险操作', {
                confirmButtonText: '确定清除',
                cancelButtonText: '取消',
                type: 'error'
            }).then(() => {
                Storage.clearAll();
                ElementPlus.ElMessage.success('数据已清除');
                loadDepartments();
                loadCategories();
                loadPendingExpenses();
            }).catch(() => {});
        };

        const approveExpense = (row) => {
            ElementPlus.ElMessageBox.confirm('确定要通过该报销吗？通过后将扣减对应预算。', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(() => {
                const expenses = Storage.get(Storage.KEYS.EXPENSES);
                const index = expenses.findIndex(e => e.id === row.id);
                if (index !== -1) {
                    expenses[index].status = 'approved';
                    expenses[index].updatedAt = new Date().toISOString();
                    Storage.set(Storage.KEYS.EXPENSES, expenses);

                    const date = new Date(expenses[index].date);
                    Storage.updateBudgetUsed(
                        expenses[index].departmentId,
                        expenses[index].categoryType,
                        date.getFullYear(),
                        date.getMonth() + 1,
                        expenses[index].amount
                    );

                    expenses[index].status = 'completed';
                    expenses[index].updatedAt = new Date().toISOString();
                    Storage.set(Storage.KEYS.EXPENSES, expenses);

                    ElementPlus.ElMessage.success('审批通过，预算已更新');
                    loadPendingExpenses();
                }
            }).catch(() => {});
        };

        const rejectExpense = (row) => {
            ElementPlus.ElMessageBox.confirm('确定要驳回该报销吗？', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(() => {
                const expenses = Storage.get(Storage.KEYS.EXPENSES);
                const index = expenses.findIndex(e => e.id === row.id);
                if (index !== -1) {
                    expenses[index].status = 'rejected';
                    expenses[index].updatedAt = new Date().toISOString();
                    Storage.set(Storage.KEYS.EXPENSES, expenses);
                    ElementPlus.ElMessage.success('已驳回');
                    loadPendingExpenses();
                }
            }).catch(() => {});
        };

        const viewExpenseDetail = (row) => {
            currentExpense.value = row;
            expenseDetailVisible.value = true;
        };

        onMounted(() => {
            loadDepartments();
            loadCategories();
            loadPendingExpenses();
        });

        return {
            activeTab,
            approvalStatus,
            departments,
            categories,
            pendingExpenses,
            deptDialogVisible,
            categoryDialogVisible,
            expenseDetailVisible,
            isEditDept,
            isEditCategory,
            exportOptions,
            selectedFile,
            currentExpense,
            deptForm,
            categoryForm,
            deptRules,
            categoryRules,
            deptFormRef,
            categoryFormRef,
            deptDialogTitle,
            categoryDialogTitle,
            loadPendingExpenses,
            openDeptDialog,
            editDept,
            saveDept,
            deleteDept,
            openCategoryDialog,
            editCategory,
            saveCategory,
            deleteCategory,
            exportData,
            exportAllData,
            handleFileChange,
            confirmImport,
            confirmClearAll,
            approveExpense,
            rejectExpense,
            viewExpenseDetail,
            Utils
        };
    }
};

app.component('System', System);
