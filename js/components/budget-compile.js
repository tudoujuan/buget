const BudgetCompile = {
    template: `
        <div>
            <el-card class="card-container">
                <template #header>
                    <div class="action-bar">
                        <span>预算编制</span>
                        <el-button type="primary" @click="openDialog">
                            <el-icon><Plus /></el-icon>
                            新增预算
                        </el-button>
                    </div>
                </template>

                <div class="search-bar">
                    <el-form :inline="true" :model="searchForm">
                        <el-form-item label="年度">
                            <el-select v-model="searchForm.year" placeholder="请选择年度" clearable>
                                <el-option v-for="year in availableYears" :key="year" :label="year" :value="year" />
                            </el-select>
                        </el-form-item>
                        <el-form-item label="类型">
                            <el-select v-model="searchForm.type" placeholder="请选择类型" clearable>
                                <el-option label="年度预算" value="yearly" />
                                <el-option label="月度预算" value="monthly" />
                            </el-select>
                        </el-form-item>
                        <el-form-item>
                            <el-button type="primary" @click="loadData">搜索</el-button>
                            <el-button @click="resetSearch">重置</el-button>
                        </el-form-item>
                    </el-form>
                </div>

                <el-table :data="tableData" style="width: 100%" v-loading="loading">
                    <el-table-column prop="year" label="年度" width="100" />
                    <el-table-column prop="month" label="月份" width="100">
                        <template #default="{ row }">
                            {{ row.month ? row.month + '月' : '全年' }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="type" label="类型" width="100">
                        <template #default="{ row }">
                            <el-tag :type="row.type === 'yearly' ? 'primary' : 'success'">
                                {{ row.type === 'yearly' ? '年度' : '月度' }}
                            </el-tag>
                        </template>
                    </el-table-column>
                    <el-table-column prop="totalBudget" label="总预算" width="150">
                        <template #default="{ row }">
                            {{ Utils.formatMoney(calculateTotalBudget(row)) }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="status" label="状态" width="100">
                        <template #default="{ row }">
                            <el-tag :type="Utils.getStatusBadge(row.status).type">
                                {{ Utils.getStatusBadge(row.status).text }}
                            </el-tag>
                        </template>
                    </el-table-column>
                    <el-table-column prop="createdAt" label="创建时间" width="180">
                        <template #default="{ row }">
                            {{ Utils.formatDateTime(row.createdAt) }}
                        </template>
                    </el-table-column>
                    <el-table-column label="操作" fixed="right" width="200">
                        <template #default="{ row }">
                            <el-button type="primary" link @click="viewDetail(row)">查看</el-button>
                            <el-button type="warning" link @click="editBudget(row)" v-if="row.status === 'draft'">编辑</el-button>
                            <el-button type="success" link @click="submitBudget(row)" v-if="row.status === 'draft'">提交</el-button>
                            <el-button type="danger" link @click="deleteBudget(row)" v-if="row.status === 'draft'">删除</el-button>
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

            <el-dialog v-model="dialogVisible" :title="dialogTitle" width="800px">
                <el-form :model="form" :rules="rules" ref="formRef" label-width="100px" class="dialog-form">
                    <el-row :gutter="20">
                        <el-col :span="12">
                            <el-form-item label="年度" prop="year">
                                <el-select v-model="form.year" placeholder="请选择年度" style="width: 100%">
                                    <el-option v-for="year in availableYears" :key="year" :label="year" :value="year" />
                                </el-select>
                            </el-form-item>
                        </el-col>
                        <el-col :span="12">
                            <el-form-item label="类型" prop="type">
                                <el-radio-group v-model="form.type" @change="onTypeChange">
                                    <el-radio value="yearly">年度预算</el-radio>
                                    <el-radio value="monthly">月度预算</el-radio>
                                </el-radio-group>
                            </el-form-item>
                        </el-col>
                    </el-row>
                    <el-row :gutter="20" v-if="form.type === 'monthly'">
                        <el-col :span="12">
                            <el-form-item label="月份" prop="month">
                                <el-select v-model="form.month" placeholder="请选择月份" style="width: 100%">
                                    <el-option v-for="m in 12" :key="m" :label="m + '月'" :value="m" />
                                </el-select>
                            </el-form-item>
                        </el-col>
                    </el-row>
                    <el-form-item label="预算说明">
                        <el-input v-model="form.description" type="textarea" :rows="2" placeholder="请输入预算说明" />
                    </el-form-item>
                    
                    <el-divider content-position="left">预算明细</el-divider>
                    
                    <el-table :data="form.items" style="width: 100%">
                        <el-table-column prop="departmentId" label="部门">
                            <template #default="{ row, $index }">
                                <el-select v-model="row.departmentId" placeholder="请选择部门" style="width: 100%">
                                    <el-option v-for="dept in departments" :key="dept.id" :label="dept.name" :value="dept.id" />
                                </el-select>
                            </template>
                        </el-table-column>
                        <el-table-column prop="categoryType" label="费用类别">
                            <template #default="{ row, $index }">
                                <el-select v-model="row.categoryType" placeholder="请选择类别" style="width: 100%">
                                    <el-option v-for="cat in categories" :key="cat.type" :label="cat.name" :value="cat.type" />
                                </el-select>
                            </template>
                        </el-table-column>
                        <el-table-column prop="budget" label="预算金额" width="150">
                            <template #default="{ row, $index }">
                                <el-input-number v-model="row.budget" :min="0" :precision="2" style="width: 100%" />
                            </template>
                        </el-table-column>
                        <el-table-column label="操作" width="80">
                            <template #default="{ $index }">
                                <el-button type="danger" link @click="removeItem($index)">删除</el-button>
                            </template>
                        </el-table-column>
                    </el-table>
                    
                    <el-form-item style="margin-top: 20px;">
                        <el-button type="primary" @click="addItem">
                            <el-icon><Plus /></el-icon>
                            添加预算项
                        </el-button>
                    </el-form-item>

                    <el-divider />
                    <el-form-item>
                        <span style="font-weight: bold;">合计预算金额：</span>
                        <span style="color: #409eff; font-size: 18px; font-weight: bold;">
                            {{ Utils.formatMoney(calculateTotalBudget(form)) }}
                        </span>
                    </el-form-item>
                </el-form>
                <template #footer>
                    <el-button @click="dialogVisible = false">取消</el-button>
                    <el-button type="primary" @click="saveBudget" :loading="saving">保存</el-button>
                </template>
            </el-dialog>

            <el-dialog v-model="detailVisible" title="预算详情" width="700px">
                <el-descriptions :column="2" border>
                    <el-descriptions-item label="年度">{{ currentDetail.year }}</el-descriptions-item>
                    <el-descriptions-item label="类型">
                        <el-tag :type="currentDetail.type === 'yearly' ? 'primary' : 'success'">
                            {{ currentDetail.type === 'yearly' ? '年度' : '月度' }}
                        </el-tag>
                    </el-descriptions-item>
                    <el-descriptions-item label="月份" v-if="currentDetail.type === 'monthly'">
                        {{ currentDetail.month }}月
                    </el-descriptions-item>
                    <el-descriptions-item label="状态">
                        <el-tag :type="Utils.getStatusBadge(currentDetail.status).type">
                            {{ Utils.getStatusBadge(currentDetail.status).text }}
                        </el-tag>
                    </el-descriptions-item>
                    <el-descriptions-item label="说明" :span="2">
                        {{ currentDetail.description || '暂无说明' }}
                    </el-descriptions-item>
                </el-descriptions>

                <el-divider content-position="left">预算明细</el-divider>
                <el-table :data="currentDetail.items" style="width: 100%" max-height="300">
                    <el-table-column prop="departmentId" label="部门">
                        <template #default="{ row }">
                            {{ Utils.getDepartmentName(row.departmentId) }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="categoryType" label="费用类别">
                        <template #default="{ row }">
                            {{ Utils.getCategoryNameByType(row.categoryType) }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="budget" label="预算金额">
                        <template #default="{ row }">
                            {{ Utils.formatMoney(row.budget) }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="used" label="已使用">
                        <template #default="{ row }">
                            {{ Utils.formatMoney(row.used || 0) }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="remaining" label="剩余">
                        <template #default="{ row }">
                            <span :class="row.remaining < 0 ? 'amount-negative' : 'amount-positive'">
                                {{ Utils.formatMoney(row.remaining || (row.budget - (row.used || 0))) }}
                            </span>
                        </template>
                    </el-table-column>
                </el-table>
            </el-dialog>
        </div>
    `,
    setup() {
        const loading = ref(false);
        const saving = ref(false);
        const dialogVisible = ref(false);
        const detailVisible = ref(false);
        const isEdit = ref(false);
        
        const currentPage = ref(1);
        const pageSize = ref(10);
        const total = ref(0);
        const tableData = ref([]);
        const currentDetail = ref({});
        
        const searchForm = reactive({
            year: null,
            type: null
        });

        const form = reactive({
            year: Utils.getCurrentYear(),
            month: null,
            type: 'yearly',
            description: '',
            status: 'draft',
            items: []
        });

        const rules = {
            year: [{ required: true, message: '请选择年度', trigger: 'change' }],
            type: [{ required: true, message: '请选择类型', trigger: 'change' }]
        };

        const formRef = ref(null);
        const departments = ref([]);
        const categories = ref([]);

        const availableYears = computed(() => {
            const current = Utils.getCurrentYear();
            const years = [];
            for (let i = current - 5; i <= current + 5; i++) {
                years.push(i);
            }
            return years;
        });

        const dialogTitle = computed(() => isEdit.value ? '编辑预算' : '新增预算');

        const loadDepartments = () => {
            departments.value = Storage.get(Storage.KEYS.DEPARTMENTS);
        };

        const loadCategories = () => {
            categories.value = Storage.get(Storage.KEYS.CATEGORIES);
        };

        const loadData = () => {
            loading.value = true;
            setTimeout(() => {
                let data = Storage.get(Storage.KEYS.BUDGET_COMPILES);
                
                if (searchForm.year) {
                    data = data.filter(d => d.year === searchForm.year);
                }
                if (searchForm.type) {
                    data = data.filter(d => d.type === searchForm.type);
                }

                data = data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                
                total.value = data.length;
                const start = (currentPage.value - 1) * pageSize.value;
                tableData.value = data.slice(start, start + pageSize.value);
                loading.value = false;
            }, 300);
        };

        const resetSearch = () => {
            searchForm.year = null;
            searchForm.type = null;
            currentPage.value = 1;
            loadData();
        };

        const openDialog = () => {
            isEdit.value = false;
            Object.assign(form, {
                year: Utils.getCurrentYear(),
                month: null,
                type: 'yearly',
                description: '',
                status: 'draft',
                items: []
            });
            dialogVisible.value = true;
        };

        const onTypeChange = () => {
            form.month = null;
        };

        const addItem = () => {
            form.items.push({
                departmentId: null,
                categoryType: null,
                budget: 0,
                used: 0,
                remaining: 0
            });
        };

        const removeItem = (index) => {
            form.items.splice(index, 1);
        };

        const calculateTotalBudget = (row) => {
            if (!row.items) return 0;
            return row.items.reduce((sum, item) => sum + (item.budget || 0), 0);
        };

        const saveBudget = async () => {
            if (!formRef.value) return;
            
            await formRef.value.validate((valid) => {
                if (valid) {
                    saving.value = true;
                    
                    if (form.items.length === 0) {
                        ElementPlus.ElMessage.warning('请至少添加一条预算项');
                        saving.value = false;
                        return;
                    }

                    const compiles = Storage.get(Storage.KEYS.BUDGET_COMPILES);
                    
                    if (isEdit.value) {
                        const index = compiles.findIndex(c => c.id === form.id);
                        if (index !== -1) {
                            form.updatedAt = new Date().toISOString();
                            compiles[index] = { ...form };
                        }
                    } else {
                        const newBudget = {
                            ...form,
                            id: Storage.generateId(),
                            createdAt: new Date().toISOString(),
                            updatedAt: new Date().toISOString()
                        };
                        compiles.push(newBudget);
                    }
                    
                    Storage.set(Storage.KEYS.BUDGET_COMPILES, compiles);
                    
                    ElementPlus.ElMessage.success(isEdit.value ? '保存成功' : '创建成功');
                    dialogVisible.value = false;
                    saving.value = false;
                    loadData();
                }
            });
        };

        const editBudget = (row) => {
            isEdit.value = true;
            Object.assign(form, JSON.parse(JSON.stringify(row)));
            dialogVisible.value = true;
        };

        const viewDetail = (row) => {
            currentDetail.value = row;
            detailVisible.value = true;
        };

        const submitBudget = (row) => {
            ElementPlus.ElMessageBox.confirm('确定要提交该预算吗？提交后将等待审批。', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(() => {
                const compiles = Storage.get(Storage.KEYS.BUDGET_COMPILES);
                const index = compiles.findIndex(c => c.id === row.id);
                if (index !== -1) {
                    compiles[index].status = 'pending';
                    compiles[index].updatedAt = new Date().toISOString();
                    Storage.set(Storage.KEYS.BUDGET_COMPILES, compiles);
                    
                    const archiveItems = compiles[index].items.map(item => ({
                        ...item,
                        remaining: item.budget - (item.used || 0)
                    }));
                    
                    const archives = Storage.get(Storage.KEYS.BUDGET_ARCHIVES);
                    const existingArchive = archives.find(a => 
                        a.year === compiles[index].year && 
                        a.month === compiles[index].month &&
                        a.type === compiles[index].type
                    );

                    if (existingArchive) {
                        existingArchive.items = archiveItems;
                        existingArchive.updatedAt = new Date().toISOString();
                        existingArchive.compileId = compiles[index].id;
                    } else {
                        archives.push({
                            id: Storage.generateId(),
                            year: compiles[index].year,
                            month: compiles[index].month,
                            type: compiles[index].type,
                            description: compiles[index].description,
                            items: archiveItems,
                            compileId: compiles[index].id,
                            status: 'active',
                            createdAt: new Date().toISOString(),
                            updatedAt: new Date().toISOString()
                        });
                    }
                    Storage.set(Storage.KEYS.BUDGET_ARCHIVES, archives);
                    
                    ElementPlus.ElMessage.success('提交成功，已同步到预算档案');
                    loadData();
                }
            }).catch(() => {});
        };

        const deleteBudget = (row) => {
            ElementPlus.ElMessageBox.confirm('确定要删除该预算吗？', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(() => {
                Storage.deleteItem(Storage.KEYS.BUDGET_COMPILES, row.id);
                ElementPlus.ElMessage.success('删除成功');
                loadData();
            }).catch(() => {});
        };

        onMounted(() => {
            loadDepartments();
            loadCategories();
            loadData();
        });

        return {
            loading,
            saving,
            dialogVisible,
            detailVisible,
            isEdit,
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
            categories,
            availableYears,
            dialogTitle,
            loadData,
            resetSearch,
            openDialog,
            onTypeChange,
            addItem,
            removeItem,
            calculateTotalBudget,
            saveBudget,
            editBudget,
            viewDetail,
            submitBudget,
            deleteBudget,
            Utils
        };
    }
};

app.component('BudgetCompile', BudgetCompile);
