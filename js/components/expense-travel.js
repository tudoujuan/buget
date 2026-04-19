const ExpenseTravel = {
    template: `
        <div>
            <el-card class="card-container">
                <template #header>
                    <div class="action-bar">
                        <span>差旅费报销</span>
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
                    <el-table-column prop="travelFrom" label="出发地" width="100" />
                    <el-table-column prop="travelTo" label="目的地" width="100" />
                    <el-table-column prop="transportation" label="交通工具" width="100">
                        <template #default="{ row }">
                            {{ getTransportationText(row.transportation) }}
                        </template>
                    </el-table-column>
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

            <el-dialog v-model="dialogVisible" :title="dialogTitle" width="700px">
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

                    <el-row :gutter="20">
                        <el-col :span="12">
                            <el-form-item label="部门" prop="departmentId">
                                <el-select v-model="form.departmentId" placeholder="请选择部门" style="width: 100%" @change="checkBudget">
                                    <el-option v-for="dept in departments" :key="dept.id" :label="dept.name" :value="dept.id" />
                                </el-select>
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-divider content-position="left">出差信息</el-divider>

                    <el-row :gutter="20">
                        <el-col :span="12">
                            <el-form-item label="出发地" prop="travelFrom">
                                <el-input v-model="form.travelFrom" placeholder="请输入出发地" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="12">
                            <el-form-item label="目的地" prop="travelTo">
                                <el-input v-model="form.travelTo" placeholder="请输入目的地" />
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-row :gutter="20">
                        <el-col :span="12">
                            <el-form-item label="开始日期" prop="travelStartDate">
                                <el-date-picker
                                    v-model="form.travelStartDate"
                                    type="date"
                                    placeholder="请选择开始日期"
                                    value-format="YYYY-MM-DD"
                                    style="width: 100%"
                                />
                            </el-form-item>
                        </el-col>
                        <el-col :span="12">
                            <el-form-item label="结束日期" prop="travelEndDate">
                                <el-date-picker
                                    v-model="form.travelEndDate"
                                    type="date"
                                    placeholder="请选择结束日期"
                                    value-format="YYYY-MM-DD"
                                    style="width: 100%"
                                />
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-form-item label="交通工具" prop="transportation">
                        <el-select v-model="form.transportation" placeholder="请选择交通工具" style="width: 100%">
                            <el-option label="飞机" value="airplane" />
                            <el-option label="高铁/动车" value="high-speed" />
                            <el-option label="火车" value="train" />
                            <el-option label="汽车" value="bus" />
                            <el-option label="自驾" value="driving" />
                            <el-option label="其他" value="other" />
                        </el-select>
                    </el-form-item>

                    <el-divider content-position="left">费用明细</el-divider>

                    <el-table :data="form.details" style="width: 100%">
                        <el-table-column prop="type" label="费用类型" width="150">
                            <template #default="{ row, $index }">
                                <el-select v-model="row.type" placeholder="请选择类型" style="width: 100%">
                                    <el-option label="交通费" value="transport" />
                                    <el-option label="住宿费" value="hotel" />
                                    <el-option label="餐饮费" value="food" />
                                    <el-option label="补贴" value="allowance" />
                                    <el-option label="其他" value="other" />
                                </el-select>
                            </template>
                        </el-table-column>
                        <el-table-column prop="description" label="说明">
                            <template #default="{ row, $index }">
                                <el-input v-model="row.description" placeholder="请输入说明" />
                            </template>
                        </el-table-column>
                        <el-table-column prop="amount" label="金额" width="150">
                            <template #default="{ row, $index }">
                                <el-input-number v-model="row.amount" :min="0" :precision="2" style="width: 100%" @change="checkBudget" />
                            </template>
                        </el-table-column>
                        <el-table-column label="操作" width="80">
                            <template #default="{ $index }">
                                <el-button type="danger" link @click="removeDetail($index)">删除</el-button>
                            </template>
                        </el-table-column>
                    </el-table>

                    <el-form-item style="margin-top: 20px;">
                        <el-button type="primary" @click="addDetail">
                            <el-icon><Plus /></el-icon>
                            添加明细
                        </el-button>
                    </el-form-item>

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

            <el-dialog v-model="detailVisible" title="报销详情" width="700px">
                <el-descriptions :column="2" border>
                    <el-descriptions-item label="报销日期">{{ Utils.formatDate(currentDetail.date) }}</el-descriptions-item>
                    <el-descriptions-item label="报销人">{{ currentDetail.employeeName }}</el-descriptions-item>
                    <el-descriptions-item label="部门">{{ Utils.getDepartmentName(currentDetail.departmentId) }}</el-descriptions-item>
                    <el-descriptions-item label="状态">
                        <el-tag :type="Utils.getStatusBadge(currentDetail.status).type">
                            {{ Utils.getStatusBadge(currentDetail.status).text }}
                        </el-tag>
                    </el-descriptions-item>
                    <el-descriptions-item label="出发地">{{ currentDetail.travelFrom }}</el-descriptions-item>
                    <el-descriptions-item label="目的地">{{ currentDetail.travelTo }}</el-descriptions-item>
                    <el-descriptions-item label="开始日期">{{ Utils.formatDate(currentDetail.travelStartDate) }}</el-descriptions-item>
                    <el-descriptions-item label="结束日期">{{ Utils.formatDate(currentDetail.travelEndDate) }}</el-descriptions-item>
                    <el-descriptions-item label="交通工具">
                        {{ getTransportationText(currentDetail.transportation) }}
                    </el-descriptions-item>
                    <el-descriptions-item label="报销金额">
                        <span style="color: #409eff; font-weight: bold;">{{ Utils.formatMoney(currentDetail.amount) }}</span>
                    </el-descriptions-item>
                </el-descriptions>

                <el-divider content-position="left">费用明细</el-divider>
                <el-table :data="currentDetail.details" style="width: 100%">
                    <el-table-column prop="type" label="费用类型" width="120">
                        <template #default="{ row }">
                            {{ getDetailTypeText(row.type) }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="description" label="说明" />
                    <el-table-column prop="amount" label="金额" width="150">
                        <template #default="{ row }">
                            {{ Utils.formatMoney(row.amount) }}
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
            travelFrom: '',
            travelTo: '',
            travelStartDate: null,
            travelEndDate: null,
            transportation: '',
            details: [{ type: '', description: '', amount: 0 }],
            amount: 0,
            remark: '',
            status: 'draft',
            budgetExceeded: false,
            categoryType: 'travel'
        });

        const rules = {
            date: [{ required: true, message: '请选择报销日期', trigger: 'change' }],
            employeeName: [{ required: true, message: '请输入报销人姓名', trigger: 'blur' }],
            departmentId: [{ required: true, message: '请选择部门', trigger: 'change' }],
            travelFrom: [{ required: true, message: '请输入出发地', trigger: 'blur' }],
            travelTo: [{ required: true, message: '请输入目的地', trigger: 'blur' }],
            travelStartDate: [{ required: true, message: '请选择开始日期', trigger: 'change' }],
            travelEndDate: [{ required: true, message: '请选择结束日期', trigger: 'change' }],
            transportation: [{ required: true, message: '请选择交通工具', trigger: 'change' }]
        };

        const formRef = ref(null);
        const departments = ref([]);

        const budgetInfoText = computed(() => {
            if (!form.departmentId) return '';
            const budget = Storage.getBudgetByDepartmentAndCategory(
                form.departmentId,
                'travel',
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
                
                data = data.filter(d => d.categoryType === 'travel');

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
                travelFrom: '',
                travelTo: '',
                travelStartDate: null,
                travelEndDate: null,
                transportation: '',
                details: [{ type: '', description: '', amount: 0 }],
                amount: 0,
                remark: '',
                status: 'draft',
                budgetExceeded: false,
                categoryType: 'travel'
            });
            budgetExceeded.value = false;
            dialogVisible.value = true;
        };

        const addDetail = () => {
            form.details.push({ type: '', description: '', amount: 0 });
        };

        const removeDetail = (index) => {
            if (form.details.length > 1) {
                form.details.splice(index, 1);
                checkBudget();
            } else {
                ElementPlus.ElMessage.warning('至少需要一条明细');
            }
        };

        const calculateTotalAmount = () => {
            return form.details.reduce((sum, d) => sum + (d.amount || 0), 0);
        };

        const checkBudget = () => {
            if (!form.departmentId) {
                budgetExceeded.value = false;
                return;
            }

            const budget = Storage.getBudgetByDepartmentAndCategory(
                form.departmentId,
                'travel',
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

        const getTransportationText = (type) => {
            const map = {
                'airplane': '飞机',
                'high-speed': '高铁/动车',
                'train': '火车',
                'bus': '汽车',
                'driving': '自驾',
                'other': '其他'
            };
            return map[type] || type;
        };

        const getDetailTypeText = (type) => {
            const map = {
                'transport': '交通费',
                'hotel': '住宿费',
                'food': '餐饮费',
                'allowance': '补贴',
                'other': '其他'
            };
            return map[type] || type;
        };

        const downloadTemplate = () => {
            const template = ExcelUtils.getTravelExpenseTemplate();
            ExcelUtils.exportToXLSX(template, `差旅费报销导入模板_${new Date().toISOString().split('T')[0]}.xlsx`, '差旅费报销');
            ElementPlus.ElMessage.success('模板下载成功');
        };

        const exportData = () => {
            let data = Storage.get(Storage.KEYS.EXPENSES);
            data = data.filter(d => d.categoryType === 'travel');
            
            if (data.length === 0) {
                ElementPlus.ElMessage.warning('没有数据可导出');
                return;
            }

            const exportData = data.map(item => ({
                '报销日期': item.date,
                '报销人': item.employeeName,
                '部门ID': item.departmentId,
                '部门名称': Utils.getDepartmentName(item.departmentId),
                '出发地': item.travelFrom,
                '目的地': item.travelTo,
                '开始日期': item.travelStartDate,
                '结束日期': item.travelEndDate,
                '交通工具': getTransportationText(item.transportation),
                '报销金额': item.amount,
                '预算检查': item.budgetExceeded ? '超预算' : '正常',
                '状态': Utils.getStatusBadge(item.status).text,
                '备注': item.remark || '',
                '创建时间': Utils.formatDateTime(item.createdAt),
                '更新时间': Utils.formatDateTime(item.updatedAt)
            }));

            ExcelUtils.exportToXLSX(exportData, `差旅费报销数据_${new Date().toISOString().split('T')[0]}.xlsx`, '差旅费报销');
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
                    const transportAmount = parseFloat(row['交通费用']) || 0;
                    const hotelAmount = parseFloat(row['住宿费用']) || 0;
                    const foodAmount = parseFloat(row['餐饮费用']) || 0;
                    const allowanceAmount = parseFloat(row['补贴']) || 0;
                    const totalAmount = transportAmount + hotelAmount + foodAmount + allowanceAmount;

                    const details = [];
                    if (transportAmount > 0) details.push({ type: 'transport', description: '交通费', amount: transportAmount });
                    if (hotelAmount > 0) details.push({ type: 'hotel', description: '住宿费', amount: hotelAmount });
                    if (foodAmount > 0) details.push({ type: 'food', description: '餐饮费', amount: foodAmount });
                    if (allowanceAmount > 0) details.push({ type: 'allowance', description: '补贴', amount: allowanceAmount });

                    return {
                        id: Storage.generateId(),
                        date: row['报销日期'] || new Date().toISOString().split('T')[0],
                        employeeName: row['报销人'] || '导入数据',
                        departmentId: row['部门ID'] || 1,
                        categoryType: 'travel',
                        travelFrom: row['出发地'] || '',
                        travelTo: row['目的地'] || '',
                        travelStartDate: row['开始日期'] || row['报销日期'],
                        travelEndDate: row['结束日期'] || row['报销日期'],
                        transportation: row['交通工具'] || 'other',
                        details: details.length > 0 ? details : [{ type: 'other', description: '导入数据', amount: totalAmount }],
                        amount: totalAmount,
                        remark: row['备注'] || '导入数据',
                        status: 'draft',
                        budgetExceeded: false,
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString()
                    };
                });

                Storage.set(Storage.KEYS.EXPENSES, [...expenses, ...newData]);

                ElementPlus.ElMessage.success(`成功导入 ${newData.length} 条差旅费报销记录`);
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
            addDetail,
            removeDetail,
            calculateTotalAmount,
            checkBudget,
            saveAsDraft,
            submitExpenseForm,
            editExpense,
            viewDetail,
            submitExpense,
            deleteExpense,
            getTransportationText,
            getDetailTypeText,
            downloadTemplate,
            exportData,
            handleImport,
            Utils
        };
    }
};

app.component('ExpenseTravel', ExpenseTravel);
