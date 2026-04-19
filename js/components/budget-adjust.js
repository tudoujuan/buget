const BudgetAdjust = {
    template: `
        <div>
            <el-card class="card-container">
                <template #header>
                    <div class="action-bar">
                        <span>预算调整</span>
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
                                新增调整
                            </el-button>
                        </div>
                    </div>
                </template>

                <div class="search-bar">
                    <el-form :inline="true" :model="searchForm">
                        <el-form-item label="年度">
                            <el-select v-model="searchForm.year" placeholder="请选择年度" clearable>
                                <el-option v-for="year in availableYears" :key="year" :label="year" :value="year" />
                            </el-select>
                        </el-form-item>
                        <el-form-item label="调整类型">
                            <el-select v-model="searchForm.type" placeholder="请选择类型" clearable>
                                <el-option label="追加预算" value="increase" />
                                <el-option label="追减预算" value="decrease" />
                                <el-option label="预算调拨" value="transfer" />
                            </el-select>
                        </el-form-item>
                        <el-form-item label="状态">
                            <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
                                <el-option label="草稿" value="draft" />
                                <el-option label="待审批" value="pending" />
                                <el-option label="已通过" value="approved" />
                                <el-option label="已驳回" value="rejected" />
                            </el-select>
                        </el-form-item>
                        <el-form-item>
                            <el-button type="primary" @click="loadData">搜索</el-button>
                            <el-button @click="resetSearch">重置</el-button>
                        </el-form-item>
                    </el-form>
                </div>

                <el-table :data="tableData" style="width: 100%" v-loading="loading">
                    <el-table-column prop="year" label="年度" width="80" />
                    <el-table-column prop="type" label="调整类型" width="120">
                        <template #default="{ row }">
                            <el-tag :type="Utils.getAdjustmentTypeBadge(row.type).type">
                                {{ Utils.getAdjustmentTypeBadge(row.type).text }}
                            </el-tag>
                        </template>
                    </el-table-column>
                    <el-table-column prop="fromDepartment" label="源部门" width="120">
                        <template #default="{ row }">
                            {{ row.fromDepartmentId ? Utils.getDepartmentName(row.fromDepartmentId) : '-' }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="toDepartment" label="目标部门" width="120">
                        <template #default="{ row }">
                            {{ Utils.getDepartmentName(row.departmentId) }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="category" label="费用类别" width="100">
                        <template #default="{ row }">
                            {{ Utils.getCategoryNameByType(row.categoryType) }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="amount" label="调整金额" width="120">
                        <template #default="{ row }">
                            <span :class="row.type === 'decrease' ? 'amount-negative' : 'amount-positive'">
                                {{ row.type === 'decrease' ? '-' : '+' }}{{ Utils.formatMoney(row.amount) }}
                            </span>
                        </template>
                    </el-table-column>
                    <el-table-column prop="reason" label="调整原因" show-overflow-tooltip />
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
                    <el-table-column label="操作" fixed="right" width="280">
                        <template #default="{ row }">
                            <el-button type="primary" link @click="viewDetail(row)">查看</el-button>
                            <el-button type="warning" link @click="editAdjustment(row)" v-if="row.status === 'draft'">编辑</el-button>
                            <el-button type="success" link @click="submitAdjustmentDirect(row)" v-if="row.status === 'draft'">提交</el-button>
                            <el-button type="success" link @click="approveAdjustment(row)" v-if="row.status === 'pending'">审批</el-button>
                            <el-button type="danger" link @click="rejectAdjustment(row)" v-if="row.status === 'pending'">驳回</el-button>
                            <el-button type="danger" link @click="deleteAdjustment(row)" v-if="row.status === 'draft'">删除</el-button>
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
                    <el-form-item label="调整类型" prop="type">
                        <el-radio-group v-model="form.type" @change="onTypeChange">
                            <el-radio value="increase">追加预算</el-radio>
                            <el-radio value="decrease">追减预算</el-radio>
                            <el-radio value="transfer">预算调拨</el-radio>
                        </el-radio-group>
                    </el-form-item>
                    
                    <el-form-item label="年度" prop="year">
                        <el-select v-model="form.year" placeholder="请选择年度" style="width: 100%">
                            <el-option v-for="year in availableYears" :key="year" :label="year" :value="year" />
                        </el-select>
                    </el-form-item>

                    <template v-if="form.type === 'transfer'">
                        <el-form-item label="源部门" prop="fromDepartmentId">
                            <el-select v-model="form.fromDepartmentId" placeholder="请选择源部门" style="width: 100%">
                                <el-option v-for="dept in departments" :key="dept.id" :label="dept.name" :value="dept.id" />
                            </el-select>
                        </el-form-item>
                    </template>

                    <el-form-item label="目标部门" prop="departmentId">
                        <el-select v-model="form.departmentId" placeholder="请选择目标部门" style="width: 100%">
                            <el-option v-for="dept in departments" :key="dept.id" :label="dept.name" :value="dept.id" />
                        </el-select>
                    </el-form-item>

                    <el-form-item label="费用类别" prop="categoryType">
                        <el-select v-model="form.categoryType" placeholder="请选择费用类别" style="width: 100%">
                            <el-option v-for="cat in categories" :key="cat.type" :label="cat.name" :value="cat.type" />
                        </el-select>
                    </el-form-item>

                    <el-form-item label="调整金额" prop="amount">
                        <el-input-number v-model="form.amount" :min="0" :precision="2" style="width: 100%" />
                    </el-form-item>

                    <el-form-item label="当前预算" v-if="form.departmentId && form.categoryType && form.year">
                        <el-input :model-value="currentBudget" disabled />
                        <div style="margin-top: 5px; color: #909399; font-size: 12px;">
                            可用预算: {{ Utils.formatMoney(availableBudget) }}
                        </div>
                    </el-form-item>

                    <el-form-item label="调整原因" prop="reason">
                        <el-input v-model="form.reason" type="textarea" :rows="3" placeholder="请输入调整原因" />
                    </el-form-item>
                </el-form>
                <template #footer>
                    <el-button @click="dialogVisible = false">取消</el-button>
                    <el-button @click="saveAsDraft">保存草稿</el-button>
                    <el-button type="primary" @click="submitAdjustment" :loading="saving">提交审批</el-button>
                </template>
            </el-dialog>

            <el-dialog v-model="detailVisible" title="调整详情" width="600px">
                <el-descriptions :column="2" border>
                    <el-descriptions-item label="年度">{{ currentDetail.year }}</el-descriptions-item>
                    <el-descriptions-item label="调整类型">
                        <el-tag :type="Utils.getAdjustmentTypeBadge(currentDetail.type).type">
                            {{ Utils.getAdjustmentTypeBadge(currentDetail.type).text }}
                        </el-tag>
                    </el-descriptions-item>
                    <el-descriptions-item label="源部门" v-if="currentDetail.type === 'transfer'">
                        {{ currentDetail.fromDepartmentId ? Utils.getDepartmentName(currentDetail.fromDepartmentId) : '-' }}
                    </el-descriptions-item>
                    <el-descriptions-item label="目标部门">
                        {{ Utils.getDepartmentName(currentDetail.departmentId) }}
                    </el-descriptions-item>
                    <el-descriptions-item label="费用类别">
                        {{ Utils.getCategoryNameByType(currentDetail.categoryType) }}
                    </el-descriptions-item>
                    <el-descriptions-item label="调整金额">
                        <span :class="currentDetail.type === 'decrease' ? 'amount-negative' : 'amount-positive'">
                            {{ currentDetail.type === 'decrease' ? '-' : '+' }}{{ Utils.formatMoney(currentDetail.amount) }}
                        </span>
                    </el-descriptions-item>
                    <el-descriptions-item label="状态">
                        <el-tag :type="Utils.getStatusBadge(currentDetail.status).type">
                            {{ Utils.getStatusBadge(currentDetail.status).text }}
                        </el-tag>
                    </el-descriptions-item>
                    <el-descriptions-item label="调整原因" :span="2">
                        {{ currentDetail.reason }}
                    </el-descriptions-item>
                </el-descriptions>
            </el-dialog>

            <el-dialog v-model="rejectDialogVisible" title="驳回原因" width="400px">
                <el-form :model="rejectForm" label-width="0">
                    <el-form-item>
                        <el-input
                            v-model="rejectForm.reason"
                            type="textarea"
                            :rows="4"
                            placeholder="请输入驳回原因"
                        />
                    </el-form-item>
                </el-form>
                <template #footer>
                    <el-button @click="rejectDialogVisible = false">取消</el-button>
                    <el-button type="danger" @click="confirmReject">确认驳回</el-button>
                </template>
            </el-dialog>
        </div>
    `,
    setup() {
        const loading = ref(false);
        const saving = ref(false);
        const dialogVisible = ref(false);
        const detailVisible = ref(false);
        const rejectDialogVisible = ref(false);
        const isEdit = ref(false);
        
        const currentPage = ref(1);
        const pageSize = ref(10);
        const total = ref(0);
        const tableData = ref([]);
        const currentDetail = ref({});
        const currentRejectItem = ref(null);
        
        const searchForm = reactive({
            year: null,
            type: null,
            status: null
        });

        const form = reactive({
            type: 'increase',
            year: Utils.getCurrentYear(),
            fromDepartmentId: null,
            departmentId: null,
            categoryType: null,
            amount: 0,
            reason: '',
            status: 'draft'
        });

        const rejectForm = reactive({
            reason: ''
        });

        const rules = {
            type: [{ required: true, message: '请选择调整类型', trigger: 'change' }],
            year: [{ required: true, message: '请选择年度', trigger: 'change' }],
            departmentId: [{ required: true, message: '请选择目标部门', trigger: 'change' }],
            categoryType: [{ required: true, message: '请选择费用类别', trigger: 'change' }],
            amount: [{ required: true, message: '请输入调整金额', trigger: 'blur' }],
            reason: [{ required: true, message: '请输入调整原因', trigger: 'blur' }]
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

        const dialogTitle = computed(() => isEdit.value ? '编辑预算调整' : '新增预算调整');

        const currentBudget = computed(() => {
            if (!form.departmentId || !form.categoryType || !form.year) return Utils.formatMoney(0);
            const budget = Storage.getBudgetByDepartmentAndCategory(
                form.departmentId, 
                form.categoryType, 
                form.year
            );
            return Utils.formatMoney(budget.budget);
        });

        const availableBudget = computed(() => {
            if (!form.departmentId || !form.categoryType || !form.year) return 0;
            const budget = Storage.getBudgetByDepartmentAndCategory(
                form.departmentId, 
                form.categoryType, 
                form.year
            );
            return budget.remaining;
        });

        const loadDepartments = () => {
            departments.value = Storage.get(Storage.KEYS.DEPARTMENTS);
        };

        const loadCategories = () => {
            categories.value = Storage.get(Storage.KEYS.CATEGORIES);
        };

        const loadData = () => {
            loading.value = true;
            setTimeout(() => {
                let data = Storage.get(Storage.KEYS.BUDGET_ADJUSTMENTS);
                
                if (searchForm.year) {
                    data = data.filter(d => d.year === searchForm.year);
                }
                if (searchForm.type) {
                    data = data.filter(d => d.type === searchForm.type);
                }
                if (searchForm.status) {
                    data = data.filter(d => d.status === searchForm.status);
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
            searchForm.status = null;
            currentPage.value = 1;
            loadData();
        };

        const openDialog = () => {
            isEdit.value = false;
            Object.assign(form, {
                type: 'increase',
                year: Utils.getCurrentYear(),
                fromDepartmentId: null,
                departmentId: null,
                categoryType: null,
                amount: 0,
                reason: '',
                status: 'draft'
            });
            dialogVisible.value = true;
        };

        const onTypeChange = () => {
            form.fromDepartmentId = null;
        };

        const saveAsDraft = async () => {
            if (!formRef.value) return;
            
            await formRef.value.validate((valid) => {
                if (valid) {
                    saving.value = true;
                    
                    const adjustments = Storage.get(Storage.KEYS.BUDGET_ADJUSTMENTS);
                    
                    if (isEdit.value) {
                        const index = adjustments.findIndex(a => a.id === form.id);
                        if (index !== -1) {
                            form.updatedAt = new Date().toISOString();
                            adjustments[index] = { ...form };
                        }
                    } else {
                        const newAdjustment = {
                            ...form,
                            id: Storage.generateId(),
                            status: 'draft',
                            createdAt: new Date().toISOString(),
                            updatedAt: new Date().toISOString()
                        };
                        adjustments.push(newAdjustment);
                    }
                    
                    Storage.set(Storage.KEYS.BUDGET_ADJUSTMENTS, adjustments);
                    
                    ElementPlus.ElMessage.success('保存草稿成功');
                    dialogVisible.value = false;
                    saving.value = false;
                    loadData();
                }
            });
        };

        const submitAdjustment = async () => {
            if (!formRef.value) return;
            
            await formRef.value.validate((valid) => {
                if (valid) {
                    if (form.type === 'decrease' || form.type === 'transfer') {
                        if (form.amount > availableBudget.value) {
                            ElementPlus.ElMessage.error('调整金额不能超过可用预算');
                            return;
                        }
                    }

                    saving.value = true;
                    
                    const adjustments = Storage.get(Storage.KEYS.BUDGET_ADJUSTMENTS);
                    
                    if (isEdit.value) {
                        const index = adjustments.findIndex(a => a.id === form.id);
                        if (index !== -1) {
                            form.status = 'pending';
                            form.updatedAt = new Date().toISOString();
                            adjustments[index] = { ...form };
                        }
                    } else {
                        const newAdjustment = {
                            ...form,
                            id: Storage.generateId(),
                            status: 'pending',
                            createdAt: new Date().toISOString(),
                            updatedAt: new Date().toISOString()
                        };
                        adjustments.push(newAdjustment);
                    }
                    
                    Storage.set(Storage.KEYS.BUDGET_ADJUSTMENTS, adjustments);
                    
                    ElementPlus.ElMessage.success('提交成功，请等待审批');
                    dialogVisible.value = false;
                    saving.value = false;
                    loadData();
                }
            });
        };

        const submitAdjustmentDirect = (row) => {
            ElementPlus.ElMessageBox.confirm('确定要提交该调整吗？', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(() => {
                const adjustments = Storage.get(Storage.KEYS.BUDGET_ADJUSTMENTS);
                const index = adjustments.findIndex(a => a.id === row.id);
                if (index !== -1) {
                    adjustments[index].status = 'pending';
                    adjustments[index].updatedAt = new Date().toISOString();
                    Storage.set(Storage.KEYS.BUDGET_ADJUSTMENTS, adjustments);
                    ElementPlus.ElMessage.success('提交成功，请等待审批');
                    loadData();
                }
            }).catch(() => {});
        };

        const viewDetail = (row) => {
            currentDetail.value = row;
            detailVisible.value = true;
        };

        const editAdjustment = (row) => {
            isEdit.value = true;
            Object.assign(form, JSON.parse(JSON.stringify(row)));
            dialogVisible.value = true;
        };

        const approveAdjustment = (row) => {
            ElementPlus.ElMessageBox.confirm('确定要审批通过该预算调整吗？通过后将自动更新预算档案。', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(() => {
                const adjustments = Storage.get(Storage.KEYS.BUDGET_ADJUSTMENTS);
                const index = adjustments.findIndex(a => a.id === row.id);
                if (index !== -1) {
                    adjustments[index].status = 'approved';
                    adjustments[index].updatedAt = new Date().toISOString();
                    Storage.set(Storage.KEYS.BUDGET_ADJUSTMENTS, adjustments);

                    const archives = Storage.get(Storage.KEYS.BUDGET_ARCHIVES);
                    let archive = archives.find(a => a.year === row.year && !a.month);
                    
                    if (!archive) {
                        archive = {
                            id: Storage.generateId(),
                            year: row.year,
                            type: 'yearly',
                            items: [],
                            createdAt: new Date().toISOString(),
                            updatedAt: new Date().toISOString()
                        };
                        archives.push(archive);
                    }

                    let targetItem = archive.items?.find(i => 
                        i.departmentId === row.departmentId && i.categoryType === row.categoryType
                    );

                    if (!targetItem) {
                        targetItem = {
                            departmentId: row.departmentId,
                            categoryType: row.categoryType,
                            budget: 0,
                            used: 0,
                            remaining: 0
                        };
                        if (!archive.items) archive.items = [];
                        archive.items.push(targetItem);
                    }

                    if (row.type === 'increase') {
                        targetItem.budget = (targetItem.budget || 0) + row.amount;
                        targetItem.remaining = (targetItem.remaining || 0) + row.amount;
                    } else if (row.type === 'decrease') {
                        targetItem.budget = (targetItem.budget || 0) - row.amount;
                        targetItem.remaining = (targetItem.remaining || 0) - row.amount;
                    } else if (row.type === 'transfer') {
                        let fromItem = archive.items?.find(i => 
                            i.departmentId === row.fromDepartmentId && i.categoryType === row.categoryType
                        );
                        if (fromItem) {
                            fromItem.budget = (fromItem.budget || 0) - row.amount;
                            fromItem.remaining = (fromItem.remaining || 0) - row.amount;
                        }
                        targetItem.budget = (targetItem.budget || 0) + row.amount;
                        targetItem.remaining = (targetItem.remaining || 0) + row.amount;
                    }

                    archive.updatedAt = new Date().toISOString();
                    Storage.set(Storage.KEYS.BUDGET_ARCHIVES, archives);
                    
                    ElementPlus.ElMessage.success('审批通过，预算档案已更新');
                    loadData();
                }
            }).catch(() => {});
        };

        const rejectAdjustment = (row) => {
            currentRejectItem.value = row;
            rejectForm.reason = '';
            rejectDialogVisible.value = true;
        };

        const confirmReject = () => {
            if (!rejectForm.reason.trim()) {
                ElementPlus.ElMessage.warning('请输入驳回原因');
                return;
            }

            const adjustments = Storage.get(Storage.KEYS.BUDGET_ADJUSTMENTS);
            const index = adjustments.findIndex(a => a.id === currentRejectItem.value.id);
            if (index !== -1) {
                adjustments[index].status = 'rejected';
                adjustments[index].rejectReason = rejectForm.reason;
                adjustments[index].updatedAt = new Date().toISOString();
                Storage.set(Storage.KEYS.BUDGET_ADJUSTMENTS, adjustments);
                ElementPlus.ElMessage.success('已驳回');
                rejectDialogVisible.value = false;
                loadData();
            }
        };

        const deleteAdjustment = (row) => {
            ElementPlus.ElMessageBox.confirm('确定要删除该调整吗？', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(() => {
                Storage.deleteItem(Storage.KEYS.BUDGET_ADJUSTMENTS, row.id);
                ElementPlus.ElMessage.success('删除成功');
                loadData();
            }).catch(() => {});
        };

        const downloadTemplate = () => {
            const template = ExcelUtils.getBudgetAdjustTemplate();
            ExcelUtils.exportToXLSX(template, `预算调整导入模板_${new Date().toISOString().split('T')[0]}.xlsx`, '预算调整');
            ElementPlus.ElMessage.success('模板下载成功');
        };

        const exportData = () => {
            const data = Storage.get(Storage.KEYS.BUDGET_ADJUSTMENTS);
            if (data.length === 0) {
                ElementPlus.ElMessage.warning('没有数据可导出');
                return;
            }

            const exportData = data.map(item => ({
                '年度': item.year,
                '调整类型': Utils.getAdjustmentTypeBadge(item.type).text,
                '源部门ID': item.fromDepartmentId || '',
                '源部门名称': item.fromDepartmentId ? Utils.getDepartmentName(item.fromDepartmentId) : '-',
                '目标部门ID': item.departmentId,
                '目标部门名称': Utils.getDepartmentName(item.departmentId),
                '费用类别类型': item.categoryType,
                '费用类别名称': Utils.getCategoryNameByType(item.categoryType),
                '调整金额': item.amount,
                '调整原因': item.reason,
                '状态': Utils.getStatusBadge(item.status).text,
                '驳回原因': item.rejectReason || '',
                '创建时间': Utils.formatDateTime(item.createdAt),
                '更新时间': Utils.formatDateTime(item.updatedAt)
            }));

            ExcelUtils.exportToXLSX(exportData, `预算调整数据_${new Date().toISOString().split('T')[0]}.xlsx`, '预算调整');
            ElementPlus.ElMessage.success('导出成功');
        };

        const handleImport = async (file) => {
            try {
                const jsonData = await ExcelUtils.readFromXLSX(file.raw);
                if (jsonData.length === 0) {
                    ElementPlus.ElMessage.warning('文件中没有数据');
                    return;
                }

                const validTypes = ['追加预算', '追减预算', '预算调拨'];
                const departmentNames = Utils.getDepartmentNames();
                const categoryNames = Utils.getCategoryNames();

                for (let i = 0; i < jsonData.length; i++) {
                    const row = jsonData[i];
                    const rowNum = i + 2;

                    if (row['调整类型'] && !validTypes.includes(row['调整类型'])) {
                        throw new Error(`第${rowNum}行错误：调整类型"${row['调整类型']}"不是有效值，只能是：${validTypes.join('、')}`);
                    }

                    if (row['调整类型'] === '预算调拨') {
                        const fromDeptName = row['源部门'] || row['源部门名称'];
                        if (fromDeptName && !departmentNames.includes(fromDeptName)) {
                            throw new Error(`第${rowNum}行错误：源部门"${fromDeptName}"不存在，有效值：${departmentNames.join('、')}`);
                        }
                    }

                    const toDeptName = row['目标部门'] || row['部门名称'];
                    if (toDeptName && !departmentNames.includes(toDeptName)) {
                        throw new Error(`第${rowNum}行错误：目标部门"${toDeptName}"不存在，有效值：${departmentNames.join('、')}`);
                    }

                    const catName = row['费用类别'] || row['费用类别名称'];
                    if (catName && !categoryNames.includes(catName)) {
                        throw new Error(`第${rowNum}行错误：费用类别"${catName}"不存在，有效值：${categoryNames.join('、')}`);
                    }

                    if (row['调整金额'] === undefined || row['调整金额'] === null || row['调整金额'] === '') {
                        throw new Error(`第${rowNum}行错误：调整金额不能为空`);
                    }
                }

                const adjustments = Storage.get(Storage.KEYS.BUDGET_ADJUSTMENTS);
                const newData = jsonData.map(row => {
                    const fromDeptName = row['源部门'] || row['源部门名称'];
                    const toDeptName = row['目标部门'] || row['部门名称'];
                    const catName = row['费用类别'] || row['费用类别名称'];

                    return {
                        id: Storage.generateId(),
                        year: row['年度'],
                        type: row['调整类型'] === '追加预算' ? 'increase' : (row['调整类型'] === '追减预算' ? 'decrease' : 'transfer'),
                        fromDepartmentId: row['源部门ID'] || Utils.getDepartmentIdByName(fromDeptName) || null,
                        departmentId: row['目标部门ID'] || Utils.getDepartmentIdByName(toDeptName),
                        categoryType: row['费用类别类型'] || Utils.getCategoryTypeByName(catName),
                        amount: parseFloat(row['调整金额']) || 0,
                        reason: row['调整原因'] || '导入数据',
                        status: 'draft',
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString()
                    };
                });

                Storage.set(Storage.KEYS.BUDGET_ADJUSTMENTS, [...adjustments, ...newData]);

                ElementPlus.ElMessage.success(`成功导入 ${newData.length} 条调整记录`);
                loadData();
            } catch (err) {
                ElementPlus.ElMessage.error('导入失败：' + err.message);
            }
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
            rejectDialogVisible,
            isEdit,
            currentPage,
            pageSize,
            total,
            tableData,
            currentDetail,
            currentRejectItem,
            searchForm,
            form,
            rejectForm,
            rules,
            formRef,
            departments,
            categories,
            availableYears,
            dialogTitle,
            currentBudget,
            availableBudget,
            loadData,
            resetSearch,
            openDialog,
            onTypeChange,
            saveAsDraft,
            submitAdjustment,
            submitAdjustmentDirect,
            viewDetail,
            editAdjustment,
            approveAdjustment,
            rejectAdjustment,
            confirmReject,
            deleteAdjustment,
            downloadTemplate,
            exportData,
            handleImport,
            Utils
        };
    }
};

app.component('BudgetAdjust', BudgetAdjust);
